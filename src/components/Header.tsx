import Link from "next/link";
import { and, count, eq } from "drizzle-orm";
import { db, messages } from "@/db";
import { getCurrentUser } from "@/lib/auth";
import { logout } from "@/app/actions/auth";

export async function Header() {
  const user = await getCurrentUser();
  let unread = 0;
  if (user) {
    const [row] = await db
      .select({ n: count() })
      .from(messages)
      .where(and(eq(messages.receiverId, user.id), eq(messages.read, false)));
    unread = row?.n ?? 0;
  }

  return (
    <header className="z-20 sm:sticky sm:top-0 border-b border-stone-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-3 gap-y-1 px-4 py-2 sm:py-3">
        <Link href="/" className="flex min-w-0 items-baseline gap-2">
          <span className="text-lg font-extrabold leading-tight tracking-tight text-brand-700 sm:text-xl">Purono Boi Becha-Kena</span>
          <span className="hidden text-sm font-medium text-stone-500 sm:inline">পুরনো বই বেচা-কেনা</span>
        </Link>

        <nav className="flex w-full flex-wrap items-center justify-between gap-0 whitespace-nowrap text-sm sm:ml-auto sm:w-auto sm:justify-end sm:gap-2">
          <Link href="/books" className="rounded-lg px-1.5 py-2 font-medium hover:bg-stone-100 sm:px-3">
            Browse
          </Link>
          {user ? (
            <>
              <Link
                href="/messages"
                className="relative rounded-lg px-1.5 py-2 font-medium hover:bg-stone-100 sm:px-3"
              >
                Messages
                {unread > 0 && (
                  <span className="ml-1 rounded-full bg-brand-600 px-1.5 py-0.5 text-xs text-white">
                    {unread}
                  </span>
                )}
              </Link>
              <Link
                href="/dashboard"
                className="rounded-lg px-1.5 py-2 font-medium hover:bg-stone-100 sm:px-3"
              >
                {user.name.split(" ")[0]}
              </Link>
              <Link href="/sell" className="btn-primary px-2.5 sm:px-4">Sell<span className="hidden sm:inline"> a book</span></Link>
              <form action={logout}>
                <button className="rounded-lg px-1.5 py-2 text-stone-500 hover:bg-stone-100 sm:px-3">
                  Log out
                </button>
              </form>
            </>
          ) : (
            <>
              <Link href="/login" className="rounded-lg px-1.5 py-2 font-medium hover:bg-stone-100 sm:px-3">
                Log in
              </Link>
              <Link href="/sell" className="btn-primary px-2.5 sm:px-4">Sell<span className="hidden sm:inline"> a book</span></Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
