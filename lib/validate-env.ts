import { getEnv } from './env';

try {
  getEnv();
  console.log('✅ All environment variables are valid');
  process.exit(0);
} catch (error) {
  console.error((error as Error).message);
  process.exit(1);
}
