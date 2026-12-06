import type { Metadata } from "next";
import Link from "next/link";
import { ListingCard } from "@/components/ListingCard";
import { LocationSelect } from "@/components/LocationSelect";
import { CATEGORIES, CONDITIONS, LANGUAGES } from "@/lib/constants";
import { searchListings, type SearchParams } from "@/lib/queries";

export const metadata: Metadata = { title: "Browse books" };
export const dynamic = "force-dynamic";

export default async function BrowsePage(props: { searchParams: Promise<SearchParams> }) {
  const searchParams = await props.searchParams;
  const { items, total, page, pages } = await searchListings(searchParams);

  const pageHref = (n: number) => {
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries(searchParams)) if (v && k !== "page") sp.set(k, v);
    sp.set("page", String(n));
    return `/books?${sp.toString()}`;
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
      <form method="get" className="card h-fit space-y-4 p-4">
        <div>
          <label className="label" htmlFor="q">Search</label>
          <input id="q" name="q" defaultValue={searchParams.q} placeholder="Title, author, ISBN" className="input" />
        </div>
        <div>
          <label className="label" htmlFor="category">Category</label>
          <select id="category" name="category" defaultValue={searchParams.category ?? ""} className="input">
            <option value="">All categories</option>
            {CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="condition">Condition</label>
          <select id="condition" name="condition" defaultValue={searchParams.condition ?? ""} className="input">
            <option value="">Any condition</option>
            {CONDITIONS.map((c) => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="language">Language</label>
          <select id="language" name="language" defaultValue={searchParams.language ?? ""} className="input">
            <option value="">Any language</option>
            {LANGUAGES.map((l) => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>
        </div>
        <LocationSelect
          allowAny
          defaultDivision={searchParams.division}
          defaultDistrict={searchParams.district}
        />
        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="label" htmlFor="min">Min ৳</label>
            <input id="min" name="min" type="number" min={0} defaultValue={searchParams.min} className="input" />
          </div>
          <div>
            <label className="label" htmlFor="max">Max ৳</label>
            <input id="max" name="max" type="number" min={0} defaultValue={searchParams.max} className="input" />
          </div>
        </div>
        <div>
          <label className="label" htmlFor="sort">Sort by</label>
          <select id="sort" name="sort" defaultValue={searchParams.sort ?? ""} className="input">
            <option value="">Newest first</option>
            <option value="price_asc">Price: low to high</option>
            <option value="price_desc">Price: high to low</option>
          </select>
        </div>
        <div className="flex gap-2">
          <button className="btn-primary flex-1">Apply</button>
          <Link href="/books" className="btn-secondary">Reset</Link>
        </div>
      </form>

      <section>
        <p className="mb-3 text-sm text-stone-500">
          {total} {total === 1 ? "book" : "books"} found
        </p>
        {items.length === 0 ? (
          <div className="card p-10 text-center text-stone-500">
            No books match your filters. Try widening your search.
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
            {items.map((l) => (
              <ListingCard key={l.id} listing={l} />
            ))}
          </div>
        )}

        {pages > 1 && (
          <nav className="mt-6 flex items-center justify-center gap-3 text-sm" aria-label="Pagination">
            {page > 1 && (
              <Link href={pageHref(page - 1)} className="btn-secondary">← Previous</Link>
            )}
            <span className="text-stone-500">
              Page {page} of {pages}
            </span>
            {page < pages && (
              <Link href={pageHref(page + 1)} className="btn-secondary">Next →</Link>
            )}
          </nav>
        )}
      </section>
    </div>
  );
}
