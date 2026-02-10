import { createClient } from "@/lib/supabase-server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const dynamic = 'force-dynamic';

export default async function AnalyticsPage() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();

  if (!data.user) {
    redirect("/auth/login");
  }

  const { prisma } = await import("@/lib/prisma");
  const dbUser = await prisma.user.findUnique({
    where: { auth_user_id: data.user.id },
    include: {
      trades: { orderBy: { entryDate: "desc" } }
    }
  });

  const trades = dbUser?.trades || [];
  const totalTrades = trades.length;
  const winningTrades = trades.filter(t => t.pnl > 0);
  const losingTrades = trades.filter(t => t.pnl < 0);
  const winRate = totalTrades > 0 ? (winningTrades.length / totalTrades) * 100 : 0;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <header className="border-b bg-white dark:bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <nav className="flex space-x-6">
              <Link href="/dashboard" className="text-slate-600">Dashboard</Link>
              <Link href="/trades" className="text-slate-600">Trades</Link>
              <Link href="/analytics" className="text-blue-600 font-medium">Analytics</Link>
              <Link href="/settings" className="text-slate-600">Settings</Link>
            </nav>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">Analytics</h1>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card><CardContent className="pt-6"><div className="text-2xl font-bold">{winRate.toFixed(1)}%</div><div className="text-sm text-slate-600">Win Rate</div></CardContent></Card>
          <Card><CardContent className="pt-6"><div className="text-2xl font-bold">{winningTrades.length}</div><div className="text-sm text-slate-600">Winning Trades</div></CardContent></Card>
          <Card><CardContent className="pt-6"><div className="text-2xl font-bold">{losingTrades.length}</div><div className="text-sm text-slate-600">Losing Trades</div></CardContent></Card>
          <Card><CardContent className="pt-6"><div className="text-2xl font-bold">{totalTrades}</div><div className="text-sm text-slate-600">Total Trades</div></CardContent></Card>
        </div>
      </main>
    </div>
  );
}
