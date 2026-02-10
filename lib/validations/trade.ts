import { z } from 'zod';

// Trade validation schemas
export const createTradeSchema = z.object({
  accountNumber: z.string().min(1).max(50),
  instrument: z.string().min(1).max(20).regex(/^[A-Z0-9]+$/),
  side: z.enum(['LONG', 'SHORT']),
  quantity: z.number().int().positive().max(1000000),
  entryPrice: z.number().positive(),
  closePrice: z.number().positive(),
  entryDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  closeDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  comment: z.string().max(5000).optional(),
  tags: z.array(z.string().max(50)).optional().default([]),
  groupId: z.string().uuid().optional(),
});

export const updateTradeSchema = createTradeSchema.partial();

export const tradeQuerySchema = z.object({
  limit: z.coerce.number().int().positive().max(1000).optional().default(50),
  offset: z.coerce.number().int().nonnegative().optional().default(0),
  sortBy: z.enum(['entryDate', 'closeDate', 'pnl', 'instrument']).optional().default('entryDate'),
  order: z.enum(['asc', 'desc']).optional().default('desc'),
  instrument: z.string().optional(),
  side: z.enum(['LONG', 'SHORT']).optional(),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
});

// Account validation schemas
export const createAccountSchema = z.object({
  number: z.string().min(1).max(50),
  propfirm: z.string().max(100).optional().default(''),
  accountSize: z.string().max(50).optional(),
  startingBalance: z.number().nonnegative(),
  drawdownThreshold: z.number().nonnegative().optional().default(0),
  profitTarget: z.number().nonnegative().optional().default(0),
  isPerformance: z.boolean().optional().default(false),
  groupId: z.string().uuid().optional(),
});

export const updateAccountSchema = createAccountSchema.partial();

// User validation schemas
export const updateProfileSchema = z.object({
  language: z.enum(['en', 'fr']).optional(),
  isFirstConnection: z.boolean().optional(),
});

// Analytics query schemas
export const analyticsQuerySchema = z.object({
  period: z.enum(['day', 'week', 'month', 'quarter', 'year', 'all']).optional().default('all'),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  groupBy: z.enum(['instrument', 'day', 'week', 'month']).optional(),
});

export type CreateTradeInput = z.infer<typeof createTradeSchema>;
export type UpdateTradeInput = z.infer<typeof updateTradeSchema>;
export type TradeQueryInput = z.infer<typeof tradeQuerySchema>;
export type CreateAccountInput = z.infer<typeof createAccountSchema>;
export type AnalyticsQueryInput = z.infer<typeof analyticsQuerySchema>;
