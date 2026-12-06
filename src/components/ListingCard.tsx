import Link from "next/link";
import type { Listing } from "@/db";
import { conditionLabel, formatPrice, timeAgo } from "@/lib/constants";
import { parseImages } from "@/lib/storage";

const COVER_COLORS = [
  "from-emerald-700 to-emerald-900",
  "from-amber-600 to-orange-800",
  "from-sky-700 to-indigo-900",
  "from-rose-700 to-red-900",
  "from-teal-600 to-cyan-900",
  "from-violet-700 to-purple-900",
];

function hash(s: string) {
  let h = 0;
  for (const ch of s) h = (h * 31 + ch.codePointAt(0)!) >>> 0;
  return h;
}

/** Generated cover used when a seller has not uploaded a photo. */
export function BookCover({ title, author, className = "" }: { title: string; author: string; className?: string }) {
  const color = COVER_COLORS[hash(title) % COVER_COLORS.length];
  return (
    <div
      className={`flex flex-col justify-between bg-gradient-to-br ${color} p-4 text-white ${className}`}
      aria-hidden
    >
      <p className="line-clamp-4 text-base font-bold leading-snug">{title}</p>
      <p className="line-clamp-2 text-xs opacity-80">{author}</p>
    </div>
  );
}

export function ListingCard({ listing }: { listing: Listing }) {
  const [cover] = parseImages(listing.images);
  const sold = listing.status === "SOLD";

  return (
    <Link
      href={`/books/${listing.id}`}
      className="card group flex flex-col overflow-hidden transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-stone-100">
        {cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={cover} alt={listing.title} className="h-full w-full object-cover" loading="lazy" />
        ) : (
          <BookCover title={listing.title} author={listing.author} className="h-full w-full" />
        )}
        {sold && (
          <span className="absolute left-2 top-2 rounded-md bg-stone-900/80 px-2 py-0.5 text-xs font-semibold text-white">
            Sold
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1 p-3">
        <h3 className="line-clamp-2 text-sm font-semibold leading-snug group-hover:text-brand-700">
          {listing.title}
        </h3>
        <p className="line-clamp-1 text-xs text-stone-500">{listing.author}</p>
        <div className="mt-auto flex items-end justify-between pt-2">
          <span className="text-base font-bold text-brand-700">{formatPrice(listing.price)}</span>
          <span className="rounded-full bg-stone-100 px-2 py-0.5 text-xs text-stone-600">
            {conditionLabel(listing.condition)}
          </span>
        </div>
        <p className="text-xs text-stone-400">
          {listing.district} · {timeAgo(listing.createdAt)}
        </p>
      </div>
    </Link>
  );
}
