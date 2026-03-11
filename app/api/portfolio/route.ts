import { auth, currentUser } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";

// GET /api/portfolio — fetch user's holdings
export async function GET() {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const user = await db.user.findUnique({
    where: { clerkId: userId },
    include: { holdings: { orderBy: { createdAt: "asc" } } },
  });

  if (!user) return NextResponse.json({ holdings: [] });
  return NextResponse.json({ holdings: user.holdings });
}

// POST /api/portfolio — add a holding
export async function POST(req: Request) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const clerkUser = await currentUser();
  const email = clerkUser?.emailAddresses[0]?.emailAddress ?? "";

  const body = await req.json();
  const { symbol, shares, costBasis } = body as {
    symbol: string;
    shares: number;
    costBasis: number;
  };

  if (!symbol || !shares || !costBasis) {
    return NextResponse.json({ error: "Missing fields" }, { status: 400 });
  }

  // Upsert user
  const user = await db.user.upsert({
    where: { clerkId: userId },
    create: { clerkId: userId, email },
    update: {},
  });

  const holding = await db.holding.upsert({
    where: { userId_symbol: { userId: user.id, symbol: symbol.toUpperCase() } },
    create: {
      userId: user.id,
      symbol: symbol.toUpperCase(),
      shares,
      costBasis,
    },
    update: { shares, costBasis },
  });

  return NextResponse.json({ holding });
}
