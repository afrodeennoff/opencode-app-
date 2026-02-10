import { NextRequest, NextResponse } from 'next/server';
import { createLogger } from '@/lib/logger';
import { env } from '@/lib/env';

const logger = createLogger('SecurityMiddleware');

// Security headers
const SECURITY_HEADERS = {
  'X-DNS-Prefetch-Control': 'force-hostname',
  'X-Frame-Options': 'SAMEORIGIN',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
};

export function addSecurityHeaders(response: NextResponse) {
  Object.entries(SECURITY_HEADERS).forEach(([key, value]) => {
    response.headers.set(key, value);
  });
  
  // Add HSTS in production
  if (process.env.NODE_ENV === 'production') {
    response.headers.set(
      'Strict-Transport-Security',
      'max-age=31536000; includeSubDomains'
    );
  }
  
  return response;
}

// Input sanitization
export function sanitizeInput(input: string): string {
  return input
    .trim()
    .replace(/[<>]/g, '') // Remove potential HTML tags
    .slice(0, 10000); // Limit length
}

// SQL injection prevention (already handled by Prisma, but documented)
export function validateSqlInput(input: any): boolean {
  // Prisma ORM handles SQL injection prevention
  // This is just documentation of the security measure
  return true;
}

// XSS prevention (already handled by React, but documented)
export function validateXssInput(input: string): string {
  // React automatically escapes JSX content
  // For dynamic HTML, use DOMPurify
  return input;
}

// Request validation
export function validateRequest(request: NextRequest) {
  const origin = request.headers.get('origin');
  const referer = request.headers.get('referer');
  
  // Check for proper referrer in production
  if (process.env.NODE_ENV === 'production') {
    const appUrl = new URL(env.NEXT_PUBLIC_APP_URL);
    
    if (origin && !origin.includes(appUrl.hostname)) {
      logger.warn('Suspicious origin', { origin, referer });
      return false;
    }
  }
  
  return true;
}

// Content Security Policy (basic implementation)
export function getCSPHeaders() {
  const csp = [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: https:",
    "font-src 'self'",
    "connect-src 'self'",
    "frame-ancestors 'self'",
  ].join('; ');
  
  return {
    'Content-Security-Policy': csp,
  };
}
