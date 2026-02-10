import { PrismaClient } from '@prisma/client';
import { createLogger } from '@/lib/logger';

const logger = createLogger('Database');

// Global PrismaClient instance with connection pooling
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' 
      ? ['query', 'error', 'warn'] 
      : ['error'],
  });

// Log connection in development
if (process.env.NODE_ENV === 'development') {
  logger.info('Database client initialized');
}

// Graceful shutdown
if (process.env.NODE_ENV === 'production') {
  process.on('beforeExit', async () => {
    await globalForPrisma.prisma?.$disconnect();
    logger.info('Database disconnected gracefully');
  });
}

// Keep reference in development for HMR
if (process.env.NODE_ENV !== 'production') {
  (globalThis as any).prisma = prisma;
}

// Database health check
export async function checkDatabaseHealth(): Promise<boolean> {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return true;
  } catch (error) {
    logger.error('Database health check failed', { error });
    return false;
  }
}

// Warm up connection pool
export async function warmupPool() {
  try {
    await prisma.user.count();
    logger.info('Database pool warmed up');
  } catch (error) {
    logger.error('Failed to warm up database pool', { error });
  }
}

export default prisma;