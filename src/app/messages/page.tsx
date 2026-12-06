import type { Metadata } from "next";
import Link from "next/link";
import { desc, eq, or } from "drizzle-orm";
import { db, messages } from "@/db";
import { requireUser } from "@/lib/auth";
import { timeAgo } from "@/lib/constants";

export const metadata: Metadata = { title: "Messages" };
export const dynamic = "force-dynamic";

export default async function MessagesPage() {
  const user = await requireUser("/messages");

  const all = await db.query.messages.findMany({
    where: or(eq(messages.senderId, user.id), eq(messages.receiverId, user.id)),
    with: {
      listing: { columns: { id: true, title: true, sellerId: true } },
      sender: { columns: { id: true, name: true } },
      receiver: { columns: { id: true, name: true } },
    },
    orderBy: desc(messages.createdAt),
  });

  // One conversation per (listing, buyer). Messages are newest-first, so the
  // first one we see for a thread is its latest.
  const threads = new Map<string, { latest: (typeof all)[number]; unread: number; buyerId: string }>();
  for (const m of all) {
    const buyerId = m.senderId === m.listing.sellerId ? m.receiverId : m.senderId;
    const key = `${m.listingId}:${buyerId}`;
    const t = threads.get(key) ?? { latest: m, unread: 0, buyerId };
    if (m.receiverId === user.id && !m.read) t.unread += 1;
    threads.set(key, t);
  }

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-4 text-2xl font-extrabold">Messages</h1>
      {threads.size === 0 ? (
        <div className="card p-8 text-center text-stone-500">
          No conversations yet. Message a seller from any{" "}
          <Link href="/books" className="font-semibold text-brand-700 hover:underline">book page</Link>.
        </div>
      ) : (
        <ul className="card divide-y divide-stone-100">
          {[...threads.values()].map(({ latest, unread, buyerId }) => {
            const other = latest.senderId === user.id ? latest.receiver : latest.sender;
            return (
              <li key={`${latest.listingId}:${buyerId}`}>
                <Link
                  href={`/messages/${latest.listingId}/${buyerId}`}
                  className="flex items-start gap-3 p-4 hover:bg-stone-50"
                >
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-2 font-semibold">
                      {other.name}
                      {unread > 0 && (
                        <span className="rounded-full bg-brand-600 px-1.5 py-0.5 text-xs text-white">{unread}</span>
                      )}
                    </p>
                    <p className="line-clamp-1 text-sm text-stone-500">Re: {latest.listing.title}</p>
                    <p className="line-clamp-1 text-sm text-stone-700">
                      {latest.senderId === user.id && <span className="text-stone-400">You: </span>}
                      {latest.body}
                    </p>
                  </div>
                  <span className="shrink-0 text-xs text-stone-400">{timeAgo(latest.createdAt)}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
