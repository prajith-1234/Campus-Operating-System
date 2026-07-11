import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const runtime = "nodejs";

export async function GET() {
  const books = await db.book.findMany({ orderBy: { title: "asc" } });
  return NextResponse.json({
    books: books.map((b) => ({
      id: b.id,
      title: b.title,
      author: b.author,
      category: b.category,
      isbn: b.isbn,
      totalCopies: b.totalCopies,
      available: b.available,
      shelf: b.shelf,
      availability: b.available > 0 ? "AVAILABLE" : b.available === 0 && b.totalCopies > 0 ? "ON_LOAN" : "UNAVAILABLE",
    })),
    total: books.length,
    available: books.filter((b) => b.available > 0).length,
  });
}
