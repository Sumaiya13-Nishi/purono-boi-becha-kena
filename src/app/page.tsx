import Link from "next/link";
import { ListingCard } from "@/components/ListingCard";
import { CATEGORIES } from "@/lib/constants";
import { searchListings } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const { items } = await searchListings({});

  return (
    <div className="space-y-10">
      <section className="overflow-hidden rounded-2xl bg-gradient-to-br from-brand-700 to-emerald-900 px-6 py-10 text-white sm:px-10 sm:py-14">
        <p className="mb-2 text-sm font-medium text-emerald-200">বই কিনুন, বই বেচুন · Bangladesh-wide</p>
        <h1 className="max-w-2xl text-3xl font-extrabold leading-tight text-white sm:text-4xl">
          Give your old books a second life.
        </h1>
        <p className="mt-3 max-w-xl text-emerald-100">
          Buy second-hand textbooks, Bangla classics and exam-prep guides from readers near you, or
          sell the ones gathering dust on your shelf.
        </p>

        <form action="/books" className="mt-6 flex max-w-xl gap-2">
          <input
            name="q"
            placeholder="Search by title, author or ISBN"
            className="w-full rounded-lg border-0 px-4 py-3 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-300"
          />
          <button className="rounded-lg bg-amber-400 px-5 py-3 text-sm font-bold text-stone-900 hover:bg-amber-300">
            Search
          </button>
        </form>
      </section>

      <section>
        <h2 className="mb-3 text-lg font-bold">Browse by category</h2>
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((c) => (
            <Link
              key={c.value}
              href={`/books?category=${c.value}`}
              className="rounded-full border border-stone-200 bg-white px-4 py-2 text-sm font-medium hover:border-brand-500 hover:text-brand-700"
            >
              {c.label}
            </Link>
          ))}
        </div>
      </section>

      <section>
        <div className="mb-3 flex items-end justify-between">
          <h2 className="text-lg font-bold">Latest listings</h2>
          <Link href="/books" className="text-sm font-medium text-brand-700 hover:underline">
            See all →
          </Link>
        </div>
        {items.length === 0 ? (
          <div className="card p-10 text-center text-stone-500">
            No books yet.{" "}
            <Link href="/sell" className="font-semibold text-brand-700 hover:underline">
              Be the first to list one.
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {items.map((l) => (
              <ListingCard key={l.id} listing={l} />
            ))}
          </div>
        )}
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        {[
          ["1. List it", "Add a title, price and a couple of photos. It takes about two minutes."],
          ["2. Chat", "Buyers message you on the site. Your phone number is only shown to signed-in users."],
          ["3. Hand it over", "Meet in a public place or send by courier. Mark it sold when done."],
        ].map(([t, d]) => (
          <div key={t} className="card p-5">
            <h3 className="font-bold">{t}</h3>
            <p className="mt-1 text-sm text-stone-600">{d}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
