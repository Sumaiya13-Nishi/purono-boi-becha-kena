import type { Metadata } from "next";
import Link from "next/link";
import { desc, eq } from "drizzle-orm";
import { db, favorites, listings } from "@/db";
import { requireUser } from "@/lib/auth";
import { ListingCard } from "@/components/ListingCard";
import { SubmitButton } from "@/components/SubmitButton";
import { deleteListing, toggleSold } from "@/app/actions/listings";
import { formatPrice } from "@/lib/constants";

export const metadata: Metadata = { title: "My dashboard" };
export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await requireUser("/dashboard");

  const [mine, saved] = await Promise.all([
    db.select().from(listings).where(eq(listings.sellerId, user.id)).orderBy(desc(listings.createdAt)),
    db.query.favorites.findMany({
      where: eq(favorites.userId, user.id),
      with: { listing: true },
      orderBy: desc(favorites.createdAt),
    }),
  ]);

  const active = mine.filter((l) => l.status === "ACTIVE").length;
  const sold = mine.length - active;

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold">Hello, {user.name.split(" ")[0]}</h1>
          <p className="text-stone-500">
            {active} active · {sold} sold · {user.district}, {user.division}
          </p>
        </div>
        <Link href="/sell" className="btn-primary">+ Sell a book</Link>
      </div>

      <section>
        <h2 className="mb-3 text-lg font-bold">My listings</h2>
        {mine.length === 0 ? (
          <div className="card p-8 text-center text-stone-500">
            You haven&apos;t listed anything yet.{" "}
            <Link href="/sell" className="font-semibold text-brand-700 hover:underline">List your first book</Link>
          </div>
        ) : (
          <ul className="card divide-y divide-stone-100">
            {mine.map((l) => (
              <li key={l.id} className="flex flex-wrap items-center gap-3 p-4">
                <div className="min-w-0 flex-1">
                  <Link href={`/books/${l.id}`} className="line-clamp-1 font-semibold hover:text-brand-700">
                    {l.title}
                  </Link>
                  <p className="text-sm text-stone-500">
                    {formatPrice(l.price)} ·{" "}
                    <span className={l.status === "SOLD" ? "text-stone-400" : "text-brand-700"}>
                      {l.status === "SOLD" ? "Sold" : "Active"}
                    </span>
                  </p>
                </div>
                <Link href={`/books/${l.id}/edit`} className="btn-secondary">Edit</Link>
                <form action={toggleSold.bind(null, l.id)}>
                  <SubmitButton className="btn-secondary">
                    {l.status === "SOLD" ? "Relist" : "Mark sold"}
                  </SubmitButton>
                </form>
                <form action={deleteListing.bind(null, l.id)}>
                  <SubmitButton className="btn-danger" confirmMessage="Delete this listing permanently?">
                    Delete
                  </SubmitButton>
                </form>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="mb-3 text-lg font-bold">Wishlist</h2>
        {saved.length === 0 ? (
          <p className="text-stone-500">
            Nothing saved yet. Tap “Save to wishlist” on any book to keep track of it.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {saved.map((f) => (
              <ListingCard key={f.listingId} listing={f.listing} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
