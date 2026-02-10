import { isMockAuthEnabled, requireMockAuth, type MockUser } from '@/lib/mock-auth';
import { createClient } from '@/lib/supabase-server';
import { prisma } from '@/lib/prisma';
import { createLogger } from '@/lib/logger';

const logger = createLogger('Auth');

export interface AuthUser {
  id: string;
  email: string;
  authUserId: string;
}

export async function getAuthUser(): Promise<AuthUser | null> {
  // Try mock auth first
  if (isMockAuthEnabled()) {
    const mockUser = await requireMockAuth().catch(() => null);
    if (mockUser) {
      return {
        id: mockUser.id,
        email: mockUser.email,
        authUserId: mockUser.auth_user_id,
      };
    }
  }

  // Fall back to Supabase auth
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
      return null;
    }

    const dbUser = await prisma.user.findUnique({
      where: { auth_user_id: user.id },
    });

    if (!dbUser) {
      logger.warn('Supabase user not found in database', { userId: user.id });
      return null;
    }

    return {
      id: dbUser.id,
      email: dbUser.email,
      authUserId: dbUser.auth_user_id,
    };
  } catch (error) {
    logger.error('Error getting auth user', { error });
    return null;
  }
}

export async function requireAuthUser(): Promise<AuthUser> {
  const user = await getAuthUser();
  
  if (!user) {
    throw new Error('Unauthorized');
  }
  
  return user;
}

export async function getDbUser() {
  const authUser = await getAuthUser();
  
  if (!authUser) {
    return null;
  }
  
  return await prisma.user.findUnique({
    where: { id: authUser.id },
  });
}

export async function requireDbUser() {
  const authUser = await requireAuthUser();
  
  const dbUser = await prisma.user.findUnique({
    where: { id: authUser.id },
  });
  
  if (!dbUser) {
    throw new Error('User not found in database');
  }
  
  return dbUser;
}
