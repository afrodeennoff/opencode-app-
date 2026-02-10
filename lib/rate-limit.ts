import { NextRequest } from 'next/server';
import { createLogger } from '@/lib/logger';
import { env } from '@/lib/env';

const logger = createLogger('RateLimit');

interface RateLimitOptions {
  maxRequests: number;
  windowMs: number;
  identifier: string;
}

const rateLimitMap = new Map<string, { count: number; resetTime: number }>();

export async function rateLimit(
  request: NextRequest,
  options: RateLimitOptions
): Promise<{ success: boolean; resetTime?: number }> {
  const { maxRequests, windowMs, identifier } = options;
  const now = Date.now();
  const record = rateLimitMap.get(identifier);

  if (!record || now > record.resetTime) {
    // Create new window
    rateLimitMap.set(identifier, {
      count: 1,
      resetTime: now + windowMs,
    });
    
    logger.debug('Rate limit window created', { identifier, maxRequests, windowMs });
    return { success: true };
  }

  if (record.count >= maxRequests) {
    logger.warn('Rate limit exceeded', { 
      identifier, 
      count: record.count,
      maxRequests 
    });
    
    return { 
      success: false, 
      resetTime: record.resetTime 
    };
  }

  // Increment counter
  record.count++;
  
  logger.debug('Rate limit incremented', { 
    identifier, 
    count: record.count,
    maxRequests 
  });
  
  return { success: true };
}

export function getRateLimitIdentifier(request: NextRequest): string {
  // Try to get user ID from auth header or session
  const authHeader = request.headers.get('authorization');
  const session = request.cookies.get('session');
  
  if (authHeader) {
    return `auth:${authHeader}`;
  }
  
  if (session) {
    return `session:${session.value}`;
  }
  
  // Fall back to IP
  const ip = request.headers.get('x-forwarded-for') || 
           request.headers.get('x-real-ip') || 
           'unknown';
  
  return `ip:${ip}`;
}

export async function checkRateLimit(
  request: NextRequest,
  endpoint: string
): Promise<{ success: boolean; resetTime?: number }> {
  const identifier = `${getRateLimitIdentifier(request)}:${endpoint}`;
  
  return rateLimit(request, {
    maxRequests: env.RATE_LIMIT_MAX,
    windowMs: env.RATE_LIMIT_WINDOW,
    identifier,
  });
}

// Clean up expired entries periodically (every minute)
if (typeof setInterval !== 'undefined') {
  setInterval(() => {
    const now = Date.now();
    for (const [key, value] of rateLimitMap.entries()) {
      if (now > value.resetTime) {
        rateLimitMap.delete(key);
      }
    }
  }, 60000);
}
