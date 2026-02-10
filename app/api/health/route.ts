import { NextRequest, NextResponse } from 'next/server';
import { createLogger } from '@/lib/logger';
import { prisma } from '@/lib/prisma';
import { env } from '@/lib/env';

const logger = createLogger('HealthCheck');

interface HealthCheckResult {
  status: 'healthy' | 'unhealthy' | 'degraded';
  timestamp: string;
  uptime: number;
  services: {
    database: 'healthy' | 'unhealthy';
    cache: 'healthy' | 'unhealthy' | 'degraded';
  };
  version: string;
  environment: string;
}

const startTime = Date.now();
const version = process.env.npm_package_version || '1.0.0';

export async function GET(request: NextRequest) {
  const healthCheck: HealthCheckResult = {
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: Date.now() - startTime,
    services: {
      database: 'healthy',
      cache: 'healthy',
    },
    version,
    environment: env.NODE_ENV,
  };

  // Check database connection
  try {
    await prisma.$queryRaw`SELECT 1`;
    healthCheck.services.database = 'healthy';
  } catch (error) {
    logger.error('Database health check failed', { error });
    healthCheck.services.database = 'unhealthy';
    healthCheck.status = 'unhealthy';
  }

  // Check memory usage
  const memoryUsage = process.memoryUsage();
  const memoryUsedMB = memoryUsage.heapUsed / 1024 / 1024;
  const memoryTotalMB = memoryUsage.heapTotal / 1024 / 1024;
  
  // Consider service degraded if memory usage > 80%
  if (memoryUsedMB / memoryTotalMB > 0.8) {
    healthCheck.status = 'degraded';
    healthCheck.services.cache = 'degraded';
    logger.warn('High memory usage', { 
      memoryUsedMB,
      memoryTotalMB,
      usagePercentage: (memoryUsedMB / memoryTotalMB) * 100
    });
  }

  // Return appropriate status code
  const statusCode = healthCheck.status === 'healthy' 
    ? 200 
    : healthCheck.status === 'degraded' 
    ? 200 
    : 503;

  logger.info('Health check', { 
    status: healthCheck.status, 
    uptime: healthCheck.uptime,
    services: healthCheck.services
  });

  return NextResponse.json(healthCheck, { status: statusCode });
}
