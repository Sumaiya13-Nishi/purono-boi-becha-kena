import Link from "next/link";

export default function NotFound() {
  return (
    <div className="py-20 text-center">
      <p className="text-5xl font-extrabold text-brand-600">404</p>
      <h1 className="mt-2 text-xl font-bold">We couldn&apos;t find that page</h1>
      <p className="mt-1 text-stone-500">The book may have been sold or removed.</p>
      <Link href="/books" className="btn-primary mt-6">Browse books</Link>
    </div>
  );
}
