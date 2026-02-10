import { z } from 'zod';

const envSchema = z.object({
  // Database
  DATABASE_URL: z.string().url(),
  
  // Supabase
  NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
  
  // App
  NEXT_PUBLIC_APP_URL: z.string().url(),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  
  // Optional: Monitoring
  SENTRY_DSN: z.string().url().optional(),
  SENTRY_ENVIRONMENT: z.string().optional(),
  
  // Optional: Features
  ENABLE_RATE_LIMITING: z.string().optional(),
  RATE_LIMIT_MAX: z.coerce.number().optional().default(100),
  RATE_LIMIT_WINDOW: z.coerce.number().optional().default(60000),
});

export type Env = z.infer<typeof envSchema>;

function validateEnv() {
  const result = envSchema.safeParse(process.env);

  if (!result.success) {
    const errors = result.error.issues;
    const missingVars = errors.map(e => e.path.join('.')).join(', ');
    
    throw new Error(
      `❌ Invalid or missing environment variables:\n${missingVars}\n\n` +
      `Please check your .env file and ensure all required variables are set.\n\n` +
      `Required variables:\n` +
      `- DATABASE_URL\n` +
      `- NEXT_PUBLIC_SUPABASE_URL\n` +
      `- NEXT_PUBLIC_SUPABASE_ANON_KEY\n` +
      `- SUPABASE_SERVICE_ROLE_KEY\n` +
      `- NEXT_PUBLIC_APP_URL\n`
    );
  }

  return result.data;
}

// Validate at import time
let _env: Env | null = null;

export function getEnv(): Env {
  if (!_env) {
    _env = validateEnv();
  }
  return _env;
}

// Export singleton
export const env = getEnv();
