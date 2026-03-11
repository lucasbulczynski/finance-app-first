import { auth } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { searchSymbol } from "@/lib/finnhub";

export async function GET(req: Request) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q");
  if (!q) return NextResponse.json({ results: [] });

  const results = await searchSymbol(q);
  return NextResponse.json({ results });
}
