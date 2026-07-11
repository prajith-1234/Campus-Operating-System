import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const runtime = "nodejs";

export async function GET() {
  const companies = await db.company.findMany({
    orderBy: { package: "desc" },
  });
  return NextResponse.json({
    companies: companies.map((c) => ({
      id: c.id,
      name: c.name,
      industry: c.industry,
      package: c.package,
      location: c.location,
      eligibility: c.eligibility,
    })),
  });
}
