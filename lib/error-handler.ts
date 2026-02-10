import { NextResponse } from 'next/server';
import { createLogger } from '@/lib/logger';

const logger = createLogger('ErrorHandler');

export class AppError extends Error {
  constructor(
    public message: string,
    public statusCode: number = 500,
    public code?: string,
    public details?: any
  ) {
    super(message);
    this.name = 'AppError';
  }
}

export function handleApiError(error: unknown) {
  logger.error('API Error:', { error });

  if (error instanceof AppError) {
    return NextResponse.json(
      {
        error: error.message,
        code: error.code || 'API_ERROR',
        ...(error.details && { details: error.details }),
      },
      { status: error.statusCode }
    );
  }

  if (error instanceof Error) {
    return NextResponse.json(
      {
        error: process.env.NODE_ENV === 'production' 
          ? 'Internal server error' 
          : error.message,
        code: 'INTERNAL_ERROR',
      },
      { status: 500 }
    );
  }

  return NextResponse.json(
    { error: 'An unknown error occurred', code: 'UNKNOWN_ERROR' },
    { status: 500 }
  );
}

export function withErrorHandler<T>(
  handler: () => Promise<T>
): Promise<T> {
  return handler().catch((error) => {
    throw handleApiError(error);
  });
}
