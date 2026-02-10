import { NextRequest, NextResponse } from 'next/server';
import { validateRequest } from '@/lib/security';
import { createLogger } from '@/lib/logger';

const logger = createLogger('ApiMiddleware');

// Simple in-memory rate limiting for production MVP
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();

export async function middleware(request: NextRequest) {
  // Add security headers to all responses
  const response = NextResponse.next();
  
  // Add CORS headers
  response.headers.set('Access-Control-Allow-Origin', '*');
  response.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  
  // Add security headers
  response.headers.set('X-Frame-Options', 'SAMEORIGIN');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  
  // Handle OPTIONS request for CORS
  if (request.method === 'OPTIONS') {
    return response;
  }
  
  // Skip rate limiting for static files and non-API routes
  if (!request.nextUrl.pathname.startsWith('/api')) {
    return response;
  }
  
  // Validate request
  if (!validateRequest(request)) {
    logger.warn('Invalid request', { 
      path: request.nextUrl.pathname,
      origin: request.headers.get('origin'),
      referer: request.headers.get('referer')
    });
    
    return NextResponse.json(
      { error: 'Invalid request' },
      { status: 403 }
    );
  }
  
  // Simple rate limiting
  const ip = request.headers.get('x-forwarded-for') || 
           request.headers.get('x-real-ip') || 
           'unknown';
  
  const key = `${ip}:${request.nextUrl.pathname}`;
  const now = Date.now();
  const windowMs = 60000; // 1 minute
  const maxRequests = 100;
  
  const record = rateLimitMap.get(key);
  
  if (!record || now > record.resetTime) {
    rateLimitMap.set(key, {
      count: 1,
      resetTime: now + windowMs,
    });
  } else if (record.count >= maxRequests) {
    logger.warn('Rate limit exceeded', { 
      ip, 
      path: request.nextUrl.pathname,
      count: record.count 
    });
    
    return NextResponse.json(
      { 
        error: 'Too many requests',
        code: 'RATE_LIMIT_EXCEEDED',
        retryAfter: Math.ceil((record.resetTime - now) / 1000)
      },
      { 
        status: 429,
        headers: { 'Retry-After': Math.ceil((record.resetTime - now) / 1000).toString() }
      }
    );
  } else {
    record.count++;
  }
  
  return response;
}

export const config = {
  matcher: '/api/:path*',
};
