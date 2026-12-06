"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db, favorites, listings } from "@/db";
import { requireUser } from "@/lib/auth";
import { CATEGORIES, CONDITIONS, LANGUAGES, LOCATIONS } from "@/lib/constants";
import { MAX_IMAGES, deleteImage, parseImages, saveImages } from "@/lib/storage";
import { echoValues } from "@/lib/form";
import type { FormState } from "./auth";

const fail = (formData: FormData, error: string): FormState => ({
  error,
  values: echoValues(formData),
});

const listingSchema = z
  .object({
    title: z.string().trim().min(3, "Title is too short").max(150),
    author: z.string().trim().min(2, "Author is required").max(120),
    isbn: z
      .string()
      .trim()
      .regex(/^[0-9Xx-]{10,17}$/, "ISBN should be 10 or 13 digits")
      .optional()
      .or(z.literal("").transform(() => undefined)),
    description: z.string().trim().min(10, "Add a short description (10+ characters)").max(2000),
    category: z.enum(CATEGORIES.map((c) => c.value) as [string, ...string[]]),
    language: z.enum(LANGUAGES),
    condition: z.enum(CONDITIONS.map((c) => c.value) as [string, ...string[]]),
    price: z.coerce.number().int("Price must be a whole number").min(0).max(1_000_000),
    negotiable: z.preprocess((v) => v === "on", z.boolean()),
    division: z.string(),
    district: z.string(),
  })
  .refine((v) => LOCATIONS[v.division]?.includes(v.district), {
    message: "Choose a valid division and district",
    path: ["district"],
  });

function readImageFiles(formData: FormData) {
  return formData.getAll("images").filter((f): f is File => f instanceof File);
}

export async function createListing(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser("/sell");
  const parsed = listingSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fail(formData, parsed.error.issues[0].message);

  const { urls, error } = await saveImages(readImageFiles(formData));
  if (error) return fail(formData, error);

  const [row] = await db
    .insert(listings)
    .values({ ...parsed.data, images: urls.join(","), sellerId: user.id })
    .returning({ id: listings.id });

  revalidatePath("/");
  redirect(`/books/${row.id}`);
}

export async function updateListing(
  id: string,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await requireUser();
  const existing = await db.query.listings.findFirst({ where: eq(listings.id, id) });
  if (!existing || existing.sellerId !== user.id) return fail(formData, "Listing not found.");

  const parsed = listingSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return fail(formData, parsed.error.issues[0].message);

  const current = parseImages(existing.images);
  // Existing photos the seller chose to keep (anything else is removed).
  const keep = formData.getAll("keepImages").map(String).filter((u) => current.includes(u));
  const removed = current.filter((u) => !keep.includes(u));

  const newFiles = readImageFiles(formData).filter((f) => f.size > 0);
  if (keep.length + newFiles.length > MAX_IMAGES) {
    return fail(formData, `A listing can have at most ${MAX_IMAGES} photos.`);
  }
  const { urls, error } = await saveImages(newFiles);
  if (error) return fail(formData, error);

  await db
    .update(listings)
    .set({ ...parsed.data, images: [...keep, ...urls].join(",") })
    .where(eq(listings.id, id));
  await Promise.all(removed.map(deleteImage));

  revalidatePath("/");
  revalidatePath(`/books/${id}`);
  redirect(`/books/${id}`);
}

async function ownListing(id: string) {
  const user = await requireUser();
  const listing = await db.query.listings.findFirst({ where: eq(listings.id, id) });
  if (!listing || listing.sellerId !== user.id) return null;
  return listing;
}

export async function deleteListing(id: string) {
  const listing = await ownListing(id);
  if (!listing) return;
  await db.delete(listings).where(eq(listings.id, id));
  await Promise.all(parseImages(listing.images).map(deleteImage));
  revalidatePath("/");
  redirect("/dashboard");
}

export async function toggleSold(id: string) {
  const listing = await ownListing(id);
  if (!listing) return;
  await db
    .update(listings)
    .set({ status: listing.status === "SOLD" ? "ACTIVE" : "SOLD" })
    .where(eq(listings.id, id));
  revalidatePath("/");
  revalidatePath(`/books/${id}`);
  revalidatePath("/dashboard");
}

export async function toggleFavorite(listingId: string) {
  const user = await requireUser(`/books/${listingId}`);
  const where = and(eq(favorites.userId, user.id), eq(favorites.listingId, listingId));
  const existing = await db.query.favorites.findFirst({ where });
  if (existing) {
    await db.delete(favorites).where(where);
  } else {
    const listing = await db.query.listings.findFirst({ where: eq(listings.id, listingId) });
    if (!listing) return;
    await db.insert(favorites).values({ userId: user.id, listingId });
  }
  revalidatePath(`/books/${listingId}`);
  revalidatePath("/dashboard");
}
