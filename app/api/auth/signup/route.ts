import { NextRequest, NextResponse } from "next/server";
import { isMockAuthEnabled, createMockToken, setMockAuthCookie } from "@/lib/mock-auth";
import { prisma } from "@/lib/prisma";
import { createClient } from "@/lib/supabase-server";
import { createLogger } from "@/lib/logger";

const logger = createLogger('SignupAPI');

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email, password, name } = body;

    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required" }, { status: 400 });
    }

    // Mock auth for local development
    if (isMockAuthEnabled()) {
      logger.info('Using mock auth for signup', { email });
      
      // Check if user already exists
      const existingUser = await prisma.user.findUnique({
        where: { email },
      });

      if (existingUser) {
        return NextResponse.json({ error: "User already exists" }, { status: 400 });
      }

      // Create user in database
      const newUser = await prisma.user.create({
        data: {
          email,
          auth_user_id: `mock_${Date.now()}_${Math.random().toString(36).substring(7)}`,
          language: "en",
        },
      });

      const token = await createMockToken({
        id: newUser.id,
        email: newUser.email,
        auth_user_id: newUser.auth_user_id,
      });

      await setMockAuthCookie(token);

      return NextResponse.json({ 
        success: true, 
        user: { id: newUser.id, email: newUser.email },
        mock: true
      });
    }

    // Supabase auth for production
    const supabase = await createClient();
    
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    });

    if (error) {
      logger.error('Supabase signup error', { error: error.message });
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    // Create user in database
    if (data.user) {
      await prisma.user.create({
        data: {
          email: data.user.email!,
          auth_user_id: data.user.id,
          language: "en",
        },
      });
    }

    return NextResponse.json({ success: true, user: data.user });
  } catch (error) {
    logger.error('Signup error', { error });
    return NextResponse.json(
      { error: "Failed to create account" },
      { status: 500 }
    );
  }
}
