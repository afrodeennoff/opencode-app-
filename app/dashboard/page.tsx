import { createClient } from "@/lib/supabase-server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();

  if (!data.user) {
    redirect("/auth/login");
  }

  const { prisma } = await import("@/lib/prisma");
  const dbUser = await prisma.user.findUnique({
    where: { auth_user_id: data.user.id },
    include: {
      trades: {
        take: 5,
        orderBy: { entryDate: "desc" }
      }
    }
  });

  const trades = dbUser?.trades || [];
  const totalTrades = trades.length;
  const totalPnL = trades.reduce((sum, t) => sum + t.pnl, 0);
  const winningTrades = trades.filter(t => t.pnl > 0).length;
  const winRate = totalTrades > 0 ? (winningTrades / totalTrades) * 100 : 0;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <header className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-8">
              <Link href="/dashboard" className="text-xl font-bold text-slate-900 dark:text-white">
                TradingJournal
              </Link>
              <nav className="hidden md:flex space-x-6">
                <Link href="/dashboard" className="text-blue-600 dark:text-blue-400 font-medium">Dashboard</Link>
                <Link href="/trades" className="text-slate-600 dark:text-slate-400">Trades</Link>
                <Link href="/analytics" className="text-slate-600 dark:text-slate-400">Analytics</Link>
                <Link href="/settings" className="text-slate-600 dark:text-slate-400">Settings</Link>
              </nav>
            </div>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-slate-600">{dbUser?.email}</span>
              <form action="/api/auth/logout" method="POST">
                <Button type="submit" size="sm" variant="outline">Sign Out</Button>
              </form>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Welcome back!</h1>
          <p className="text-slate-600">Your trading performance overview</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader><CardTitle className="text-sm">Total Trades</CardTitle></CardHeader>
            <CardContent><div className="text-3xl font-bold">{totalTrades}</div></CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-sm">Total P&L</CardTitle></CardHeader>
            <CardContent>
              <div className={`text-3xl font-bold ${totalPnL >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                ${totalPnL.toFixed(2)}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-sm">Win Rate</CardTitle></CardHeader>
            <CardContent><div className="text-3xl font-bold">{winRate.toFixed(1)}%</div></CardContent>
          </Card>
          <Card>
            <CardHeader><CardTitle className="text-sm">Quick Actions</CardTitle></CardHeader>
            <CardContent>
              <Link href="/trades/new"><Button className="w-full">Add Trade</Button></Link>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>Recent Trades</CardTitle>
              <Link href="/trades"><Button size="sm">View All</Button></Link>
            </div>
          </CardHeader>
          <CardContent>
            {trades.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-slate-600 mb-4">No trades yet</p>
                <Link href="/trades/new"><Button>Add Your First Trade</Button></Link>
              </div>
            ) : (
              <div className="space-y-4">
                {trades.map((trade) => (
                  <div key={trade.id} className="flex justify-between p-3 bg-slate-50 dark:bg-slate-800 rounded">
                    <div>
                      <div className="font-medium">{trade.instrument} <span className="text-xs px-2 py-1 rounded ml-2">{trade.side}</span></div>
                      <div className="text-sm text-slate-600">{trade.entryDate}</div>
                    </div>
                    <div className={`font-semibold ${trade.pnl >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {trade.pnl >= 0 ? '+' : ''}${trade.pnl.toFixed(2)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
