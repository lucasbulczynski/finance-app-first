import { auth, currentUser } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const clerkUser = await currentUser();
  const email = clerkUser?.emailAddresses[0]?.emailAddress ?? "";

  const user = await db.user.upsert({
    where: { clerkId: userId },
    create: { clerkId: userId, email },
    update: {},
  });

  return NextResponse.json({
    emailAlerts: user.emailAlerts,
    pushAlerts: user.pushAlerts,
  });
}

export async function PATCH(req: Request) {
  const { userId } = await auth();
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json() as {
    emailAlerts?: boolean;
    pushAlerts?: boolean;
  };

  const user = await db.user.update({
    where: { clerkId: userId },
    data: {
      ...(body.emailAlerts !== undefined && { emailAlerts: body.emailAlerts }),
      ...(body.pushAlerts !== undefined && { pushAlerts: body.pushAlerts }),
    },
  });

  return NextResponse.json({
    emailAlerts: user.emailAlerts,
    pushAlerts: user.pushAlerts,
  });
}
