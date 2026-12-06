import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { and, eq } from "drizzle-orm";
import { db, favorites, listings } from "@/db";
import { getCurrentUser } from "@/lib/auth";
import { BookCover } from "@/components/ListingCard";
import { MessageForm } from "@/components/MessageForm";
import { SubmitButton } from "@/components/SubmitButton";
import { deleteListing, toggleFavorite, toggleSold } from "@/app/actions/listings";
import { categoryLabel, conditionLabel, formatPrice, timeAgo } from "@/lib/constants";
import { parseImages } from "@/lib/storage";

export const dynamic = "force-dynamic";

async function getListing(id: string) {
  return db.query.listings.findFirst({
    where: eq(listings.id, id),
    with: { seller: { columns: { id: true, name: true, phone: true, division: true, district: true, createdAt: true } } },
  });
}

export async function generateMetadata(props: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await props.params;
  const l = await getListing(id);
  return { title: l ? l.title : "Book not found" };
}

export default async function ListingPage(props: { params: Promise<{ id: string }> }) {
  const { id } = await props.params;
  const listing = await getListing(id);
  if (!listing) notFound();

  const user = await getCurrentUser();
  const isOwner = user?.id === listing.sellerId;
  const images = parseImages(listing.images);
  const sold = listing.status === "SOLD";

  const favorited = user
    ? !!(await db.query.favorites.findFirst({
        where: and(eq(favorites.userId, user.id), eq(favorites.listingId, listing.id)),
      }))
    : false;

  const details: [string, string][] = [
    ["Author", listing.author],
    ["Category", categoryLabel(listing.category)],
    ["Language", listing.language],
    ["Condition", conditionLabel(listing.condition)],
    ...(listing.isbn ? ([["ISBN", listing.isbn]] as [string, string][]) : []),
    ["Location", `${listing.district}, ${listing.division}`],
    ["Posted", timeAgo(listing.createdAt)],
  ];

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
      <div className="space-y-6">
        <div className="card overflow-hidden">
          {images.length > 0 ? (
            <div className="space-y-2 p-2">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={images[0]} alt={listing.title} className="max-h-[480px] w-full rounded-lg object-contain bg-stone-100" />
              {images.length > 1 && (
                <div className="grid grid-cols-4 gap-2">
                  {images.slice(1).map((src) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img key={src} src={src} alt="" className="aspect-square w-full rounded-lg object-cover" />
                  ))}
                </div>
              )}
            </div>
          ) : (
            <BookCover title={listing.title} author={listing.author} className="aspect-[16/9] w-full text-2xl" />
          )}
        </div>

        <div className="card space-y-4 p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-extrabold leading-tight">{listing.title}</h1>
              <p className="text-stone-500">by {listing.author}</p>
            </div>
            {sold && (
              <span className="rounded-md bg-stone-900 px-2.5 py-1 text-xs font-semibold text-white">Sold</span>
            )}
          </div>

          <p className="text-3xl font-extrabold text-brand-700">
            {formatPrice(listing.price)}
            {listing.negotiable && (
              <span className="ml-2 align-middle text-sm font-medium text-stone-500">negotiable</span>
            )}
          </p>

          <dl className="grid grid-cols-2 gap-x-6 gap-y-3 border-t border-stone-100 pt-4 text-sm sm:grid-cols-3">
            {details.map(([k, v]) => (
              <div key={k}>
                <dt className="text-stone-400">{k}</dt>
                <dd className="font-medium">{v}</dd>
              </div>
            ))}
          </dl>

          <div className="border-t border-stone-100 pt-4">
            <h2 className="mb-1 font-bold">Description</h2>
            <p className="whitespace-pre-line text-stone-700">{listing.description}</p>
          </div>
        </div>
      </div>

      <aside className="space-y-4">
        {isOwner ? (
          <div className="card space-y-3 p-5">
            <h2 className="font-bold">This is your listing</h2>
            <Link href={`/books/${listing.id}/edit`} className="btn-secondary w-full">Edit listing</Link>
            <form action={toggleSold.bind(null, listing.id)}>
              <SubmitButton className="btn-secondary w-full">
                {sold ? "Mark as available" : "Mark as sold"}
              </SubmitButton>
            </form>
            <form action={deleteListing.bind(null, listing.id)}>
              <SubmitButton className="btn-danger w-full" confirmMessage="Delete this listing permanently?">
                Delete listing
              </SubmitButton>
            </form>
          </div>
        ) : (
          <>
            <div className="card space-y-3 p-5">
              <div>
                <p className="text-sm text-stone-400">Seller</p>
                <p className="font-bold">{listing.seller.name}</p>
                <p className="text-sm text-stone-500">
                  {listing.seller.district}, {listing.seller.division} · member since{" "}
                  {listing.seller.createdAt.getFullYear()}
                </p>
              </div>
              {user ? (
                <p className="rounded-lg bg-brand-50 px-3 py-2 text-sm">
                  📞 <span className="font-semibold">{listing.seller.phone}</span>
                </p>
              ) : (
                <p className="rounded-lg bg-stone-50 px-3 py-2 text-sm text-stone-500">
                  <Link href={`/login?next=/books/${listing.id}`} className="font-semibold text-brand-700 hover:underline">
                    Log in
                  </Link>{" "}
                  to see the seller&apos;s phone number.
                </p>
              )}
              <form action={toggleFavorite.bind(null, listing.id)}>
                <SubmitButton className="btn-secondary w-full">
                  {favorited ? "♥ Saved to wishlist" : "♡ Save to wishlist"}
                </SubmitButton>
              </form>
            </div>

            <div className="card space-y-3 p-5">
              <h2 className="font-bold">Message the seller</h2>
              {sold ? (
                <p className="text-sm text-stone-500">This book has been sold.</p>
              ) : user ? (
                <MessageForm listingId={listing.id} />
              ) : (
                <p className="text-sm text-stone-500">
                  <Link href={`/login?next=/books/${listing.id}`} className="font-semibold text-brand-700 hover:underline">
                    Log in
                  </Link>{" "}
                  or{" "}
                  <Link href={`/register?next=/books/${listing.id}`} className="font-semibold text-brand-700 hover:underline">
                    create an account
                  </Link>{" "}
                  to contact the seller.
                </p>
              )}
            </div>

            <p className="text-xs text-stone-400">
              Meet in a public place and check the book before paying.{" "}
              <Link href="/safety" className="underline">Read safety tips</Link>.
            </p>
          </>
        )}
      </aside>
    </div>
  );
}
