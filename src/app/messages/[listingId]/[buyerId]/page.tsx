import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { and, asc, eq, or } from "drizzle-orm";
import { db, listings, messages, users } from "@/db";
import { requireUser } from "@/lib/auth";
import { MessageForm } from "@/components/MessageForm";
import { formatPrice, timeAgo } from "@/lib/constants";

export const metadata: Metadata = { title: "Conversation" };
export const dynamic = "force-dynamic";

export default async function ThreadPage(props: {
  params: Promise<{ listingId: string; buyerId: string }>;
}) {
  const params = await props.params;
  const path = `/messages/${params.listingId}/${params.buyerId}`;
  const user = await requireUser(path);

  const listing = await db.query.listings.findFirst({ where: eq(listings.id, params.listingId) });
  if (!listing) notFound();

  // Only the seller and that one buyer may open this conversation.
  const isSeller = user.id === listing.sellerId;
  if (!isSeller && user.id !== params.buyerId) notFound();

  const otherId = isSeller ? params.buyerId : listing.sellerId;
  const other = await db.query.users.findFirst({
    where: eq(users.id, otherId),
    columns: { id: true, name: true },
  });
  if (!other) notFound();

  const thread = await db.query.messages.findMany({
    where: and(
      eq(messages.listingId, listing.id),
      or(
        and(eq(messages.senderId, user.id), eq(messages.receiverId, otherId)),
        and(eq(messages.senderId, otherId), eq(messages.receiverId, user.id)),
      ),
    ),
    orderBy: asc(messages.createdAt),
  });

  // Mark what we've just displayed as read.
  await db
    .update(messages)
    .set({ read: true })
    .where(
      and(
        eq(messages.listingId, listing.id),
        eq(messages.senderId, otherId),
        eq(messages.receiverId, user.id),
        eq(messages.read, false),
      ),
    );

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <Link href="/messages" className="text-sm text-stone-500 hover:text-stone-800">← All messages</Link>

      <div className="card flex items-center justify-between gap-3 p-4">
        <div className="min-w-0">
          <p className="text-sm text-stone-400">Conversation with</p>
          <p className="font-bold">{other.name}</p>
        </div>
        <Link href={`/books/${listing.id}`} className="min-w-0 text-right text-sm hover:text-brand-700">
          <span className="line-clamp-1 font-semibold">{listing.title}</span>
          <span className="text-stone-500">{formatPrice(listing.price)}</span>
        </Link>
      </div>

      <ul className="space-y-2">
        {thread.map((m) => {
          const mine = m.senderId === user.id;
          return (
            <li key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm ${
                  mine ? "bg-brand-600 text-white" : "border border-stone-200 bg-white"
                }`}
              >
                <p className="whitespace-pre-line break-words">{m.body}</p>
                <p className={`mt-1 text-[11px] ${mine ? "text-emerald-100" : "text-stone-400"}`}>
                  {timeAgo(m.createdAt)}
                </p>
              </div>
            </li>
          );
        })}
      </ul>

      <div className="card p-4">
        <MessageForm
          listingId={listing.id}
          toUserId={isSeller ? otherId : undefined}
          placeholder="Write a reply…"
          rows={2}
        />
      </div>
    </div>
  );
}
