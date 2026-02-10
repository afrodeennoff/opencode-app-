import { NextRequest, NextResponse } from "next/server";
import { isMockAuthEnabled, clearMockAuthCookie } from "@/lib/mock-auth";
import { createClient } from "@/lib/supabase-server";
import { createLogger } from "@/lib/logger";

const logger = createLogger('LogoutAPI');

export async function POST(request: NextRequest) {
  try {
    // Mock auth for local development
    if (isMockAuthEnabled()) {
      await clearMockAuthCookie();
      return NextResponse.json({ success: true, mock: true });
    }

    // Supabase auth for production
    const supabase = await createClient();
    
    const { error } = await supabase.auth.signOut();

    if (error) {
      logger.error('Supabase logout error', { error: error.message });
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    logger.error('Logout error', { error });
    return NextResponse.json(
      { error: "Failed to sign out" },
      { status: 500 }
    );
  }
}
