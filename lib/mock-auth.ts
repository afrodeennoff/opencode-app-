import { cookies } from 'next/headers';
import { prisma } from '@/lib/prisma';
import { createLogger } from '@/lib/logger';

const logger = createLogger('MockAuth');

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-in-production';
const USE_MOCK_AUTH = process.env.USE_MOCK_AUTH === 'true';

export interface MockUser {
  id: string;
  email: string;
  auth_user_id: string;
}

export async function createMockToken(user: MockUser): Promise<string> {
  const payload = {
    sub: user.auth_user_id,
    email: user.email,
    db_id: user.id,
    exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 7, // 7 days
  };
  
  // Simple base64 encoding for mock (use JWT library for production)
  const token = Buffer.from(JSON.stringify(payload)).toString('base64');
  return `mock_${token}`;
}

export async function verifyMockToken(token: string): Promise<MockUser | null> {
  if (!token.startsWith('mock_')) {
    return null;
  }
  
  try {
    const payload = JSON.parse(Buffer.from(token.slice(5), 'base64').toString());
    
    if (payload.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }
    
    return {
      id: payload.db_id,
      email: payload.email,
      auth_user_id: payload.sub,
    };
  } catch {
    return null;
  }
}

export async function getMockUser(): Promise<MockUser | null> {
  if (!USE_MOCK_AUTH) return null;
  
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get('mock-auth-token')?.value;
    
    if (!token) return null;
    
    return await verifyMockToken(token);
  } catch {
    return null;
  }
}

export async function setMockAuthCookie(token: string) {
  const cookieStore = await cookies();
  cookieStore.set('mock-auth-token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 7, // 7 days
  });
}

export async function clearMockAuthCookie() {
  const cookieStore = await cookies();
  cookieStore.delete('mock-auth-token');
}

export async function requireMockAuth(): Promise<MockUser> {
  const user = await getMockUser();
  
  if (!user) {
    throw new Error('Unauthorized');
  }
  
  return user;
}

export function isMockAuthEnabled(): boolean {
  return USE_MOCK_AUTH;
}
