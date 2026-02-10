import { createClient } from "@/lib/supabase-server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export const dynamic = 'force-dynamic';

export default async function SettingsPage() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();

  if (!data.user) {
    redirect("/auth/login");
  }

  const { prisma } = await import("@/lib/prisma");
  const dbUser = await prisma.user.findUnique({
    where: { auth_user_id: data.user.id }
  });

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <header className="border-b bg-white dark:bg-slate-900">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <nav className="flex space-x-6">
            <Link href="/dashboard" className="text-slate-600">Dashboard</Link>
            <Link href="/trades" className="text-slate-600">Trades</Link>
            <Link href="/analytics" className="text-slate-600">Analytics</Link>
            <Link href="/settings" className="text-blue-600 font-medium">Settings</Link>
          </nav>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-8">Settings</h1>

        <Card>
          <CardHeader><CardTitle>Account</CardTitle></CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium">Email</label>
                <div className="mt-1">{dbUser?.email}</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
