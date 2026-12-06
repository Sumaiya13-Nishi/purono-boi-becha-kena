"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db, listings, messages } from "@/db";
import { requireUser } from "@/lib/auth";
import { echoValues } from "@/lib/form";
import { rateLimit } from "@/lib/rate-limit";
import type { FormState } from "./auth";

const schema = z.object({
  listingId: z.string().min(1),
  toUserId: z.string().optional(),
  body: z.string().trim().min(1, "Write a message first").max(1000, "Message is too long"),
});

export type MessageState =
  | { error?: string; ok?: boolean; values?: Record<string, string> }
  | undefined;

const fail = (formData: FormData, error: string): MessageState => ({
  error,
  values: echoValues(formData),
});

export async function sendMessage(_prev: MessageState, formData: FormData): Promise<MessageState> {
  const parsed = schema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fail(formData, parsed.error.issues[0].message);
  const { listingId, toUserId, body } = parsed.data;

  const user = await requireUser(`/books/${listingId}`);
  if (!rateLimit(`msg:${user.id}`, 20, 10 * 60 * 1000)) {
    return fail(formData, "You're sending messages too quickly. Please slow down.");
  }

  const listing = await db.query.listings.findFirst({ where: eq(listings.id, listingId) });
  if (!listing) return fail(formData, "This listing no longer exists.");

  let receiverId: string;
  if (user.id === listing.sellerId) {
    // Sellers can only reply to someone who already wrote to them about this listing.
    if (!toUserId) return fail(formData, "Choose who to reply to.");
    const thread = await db.query.messages.findFirst({
      where: and(
        eq(messages.listingId, listingId),
        eq(messages.senderId, toUserId),
        eq(messages.receiverId, user.id),
      ),
    });
    if (!thread) return fail(formData, "You can only reply to buyers who contacted you.");
    receiverId = toUserId;
  } else {
    receiverId = listing.sellerId;
  }

  await db.insert(messages).values({ listingId, senderId: user.id, receiverId, body });

  revalidatePath("/messages");
  revalidatePath(`/messages/${listingId}/${user.id === listing.sellerId ? receiverId : user.id}`);
  return { ok: true };
}

export type { FormState };
