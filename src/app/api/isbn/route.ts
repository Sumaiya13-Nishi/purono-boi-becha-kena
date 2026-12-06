import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";

/**
 * Looks up book metadata from Open Library so sellers can autofill a listing
 * from an ISBN. Requires a signed-in user so it can't be used as an open proxy.
 */
export async function GET(req: Request) {
  if (!(await getCurrentUser())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const isbn = new URL(req.url).searchParams.get("isbn")?.replace(/[-\s]/g, "") ?? "";
  if (!/^(\d{9}[\dXx]|\d{13})$/.test(isbn)) {
    return NextResponse.json({ error: "Enter a valid 10 or 13 digit ISBN." }, { status: 400 });
  }

  try {
    const res = await fetch(
      `https://openlibrary.org/api/books?bibkeys=ISBN:${isbn}&format=json&jscmd=data`,
      { next: { revalidate: 60 * 60 * 24 }, signal: AbortSignal.timeout(6000) },
    );
    if (!res.ok) throw new Error(`Open Library responded ${res.status}`);
    const data = (await res.json()) as Record<
      string,
      { title?: string; subtitle?: string; authors?: { name: string }[] }
    >;
    const book = data[`ISBN:${isbn}`];
    if (!book?.title) {
      return NextResponse.json({ error: "No book found for that ISBN." }, { status: 404 });
    }
    return NextResponse.json({
      title: book.subtitle ? `${book.title}: ${book.subtitle}` : book.title,
      author: book.authors?.map((a) => a.name).join(", ") ?? "",
    });
  } catch {
    return NextResponse.json({ error: "Lookup is unavailable right now. Enter the details manually." }, { status: 502 });
  }
}
