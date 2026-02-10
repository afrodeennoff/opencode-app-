import { NextRequest, NextResponse } from "next/server";
import { isMockAuthEnabled, createMockToken, setMockAuthCookie, verifyMockToken } from "@/lib/mock-auth";
import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase-server";
import { createLogger } from "@/lib/logger";

const logger = createLogger('LoginAPI');

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required" }, { status: 400 });
    }

    // Mock auth for local development
    if (isMockAuthEnabled()) {
      logger.info('Using mock auth for login', { email });
      
      // For mock auth, any non-empty password works if user exists
      // In production, use proper password hashing
      const user = await prisma.user.findUnique({
        where: { email },
      });

      if (!user) {
        return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
      }

      // Create mock token (password check skipped for local dev)
      const token = await createMockToken({
        id: user.id,
        email: user.email,
        auth_user_id: user.auth_user_id,
      });

      await setMockAuthCookie(token);

      return NextResponse.json({ 
        success: true, 
        user: { id: user.id, email: user.email },
        mock: true
      });
    }

    // Supabase auth for production
    const supabase = await createClient();
    
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      logger.error('Supabase login error', { error: error.message });
      return NextResponse.json({ error: error.message }, { status: 401 });
    }

    return NextResponse.json({ success: true, user: data.user });
  } catch (error) {
    logger.error('Login error', { error });
    return NextResponse.json(
      { error: "Failed to sign in" },
      { status: 500 }
    );
  }
}
