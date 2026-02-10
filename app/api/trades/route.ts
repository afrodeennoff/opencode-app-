import { NextRequest, NextResponse } from "next/server";
import { requireDbUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createLogger } from "@/lib/logger";

const logger = createLogger('TradesAPI');

// Helper to get or create default account for user
async function getOrCreateDefaultAccount(userId: string) {
  let account = await prisma.account.findFirst({
    where: {
      userId,
      number: 'DEFAULT',
    },
  });

  if (!account) {
    account = await prisma.account.create({
      data: {
        userId,
        number: 'DEFAULT',
        propfirm: '',
        startingBalance: 0,
      },
    });
  }

  return account;
}

export async function GET(request: NextRequest) {
  try {
    const user = await requireDbUser();

    const trades = await prisma.trade.findMany({
      where: { userId: user.id },
      orderBy: { entryDate: "desc" },
      take: 100,
    });

    return NextResponse.json({ trades });
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    console.error("Error fetching trades:", error);
    return NextResponse.json(
      { error: "Failed to fetch trades" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await requireDbUser();

    const body = await request.json();
    
    // Get or create default account
    const account = await getOrCreateDefaultAccount(user.id);
    
    const trade = await prisma.trade.create({
      data: {
        instrument: body.instrument,
        side: body.side || "LONG",
        quantity: body.quantity || 0,
        entryPrice: body.entryPrice || 0,
        closePrice: body.closePrice || 0,
        pnl: body.pnl || 0,
        commission: body.commission || 0,
        entryDate: body.entryDate || new Date().toISOString().split('T')[0],
        closeDate: body.closeDate || new Date().toISOString().split('T')[0],
        entryId: body.entryId || "",
        closeId: body.closeId || "",
        comment: body.comment,
        tags: body.tags || "[]",
        groupId: body.groupId,
        userId: user.id,
        accountId: account.id,
        accountNumber: account.number,
      },
    });

    console.log('Trade created', { tradeId: trade.id, userId: user.id });

    return NextResponse.json({ trade }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    if (error instanceof Error && error.message === 'User not found in database') {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }
    console.error("Error creating trade:", error);
    return NextResponse.json(
      { error: "Failed to create trade" },
      { status: 500 }
    );
  }
}
