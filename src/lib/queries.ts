import { and, asc, count, desc, eq, gte, lte, or, sql, type SQL } from "drizzle-orm";
import { db, listings } from "@/db";

export const PAGE_SIZE = 12;

export type SearchParams = {
  q?: string;
  category?: string;
  condition?: string;
  language?: string;
  division?: string;
  district?: string;
  min?: string;
  max?: string;
  sort?: string;
  page?: string;
  includeSold?: string;
};

const escapeLike = (s: string) => s.replace(/[\\%_]/g, (m) => `\\${m}`);

export async function searchListings(p: SearchParams) {
  const conditions: (SQL | undefined)[] = [];

  if (p.includeSold !== "1") conditions.push(eq(listings.status, "ACTIVE"));

  const q = p.q?.trim();
  if (q) {
    const pattern = `%${escapeLike(q)}%`;
    // SQLite LIKE is case-insensitive for ASCII; "\" is the escape character.
    conditions.push(
      or(
        sql`${listings.title} LIKE ${pattern} ESCAPE '\\'`,
        sql`${listings.author} LIKE ${pattern} ESCAPE '\\'`,
        sql`${listings.isbn} LIKE ${pattern} ESCAPE '\\'`,
      ),
    );
  }
  if (p.category) conditions.push(eq(listings.category, p.category));
  if (p.condition) conditions.push(eq(listings.condition, p.condition));
  if (p.language) conditions.push(eq(listings.language, p.language));
  if (p.division) conditions.push(eq(listings.division, p.division));
  if (p.district) conditions.push(eq(listings.district, p.district));

  const min = Number.parseInt(p.min ?? "", 10);
  const max = Number.parseInt(p.max ?? "", 10);
  if (Number.isFinite(min)) conditions.push(gte(listings.price, min));
  if (Number.isFinite(max)) conditions.push(lte(listings.price, max));

  const where = and(...conditions);
  const order =
    p.sort === "price_asc"
      ? asc(listings.price)
      : p.sort === "price_desc"
        ? desc(listings.price)
        : desc(listings.createdAt);

  const page = Math.max(1, Number.parseInt(p.page ?? "1", 10) || 1);

  const [items, [{ total }]] = await Promise.all([
    db
      .select()
      .from(listings)
      .where(where)
      .orderBy(order)
      .limit(PAGE_SIZE)
      .offset((page - 1) * PAGE_SIZE),
    db.select({ total: count() }).from(listings).where(where),
  ]);

  return { items, total, page, pages: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}
