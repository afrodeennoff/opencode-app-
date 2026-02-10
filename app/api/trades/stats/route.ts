import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase-server";
import { prisma } from "@/lib/prisma";

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const dbUser = await prisma.user.findUnique({
      where: { auth_user_id: user.id },
    });

    if (!dbUser) {
      return NextResponse.json({
        totalTrades: 0,
        totalPnL: 0,
        winRate: 0,
        winningTrades: 0,
        losingTrades: 0,
      });
    }

    const trades = await prisma.trade.findMany({
      where: { userId: dbUser.id },
      select: {
        pnl: true,
      },
    });

    const totalTrades = trades.length;
    const totalPnL = trades.reduce((sum, trade) => sum + trade.pnl, 0);
    const winningTrades = trades.filter((t) => t.pnl > 0).length;
    const winRate = totalTrades > 0 ? (winningTrades / totalTrades) * 100 : 0;

    return NextResponse.json({
      totalTrades,
      totalPnL,
      winRate: winRate.toFixed(2),
      winningTrades,
      losingTrades: totalTrades - winningTrades,
    });
  } catch (error) {
    console.error("Error calculating stats:", error);
    return NextResponse.json(
      { error: "Failed to calculate stats" },
      { status: 500 }
    );
  }
}
