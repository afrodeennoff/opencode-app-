import { warmupPool } from './db';

async function warmup() {
  console.log('⏳ Warming up application...');
  
  try {
    await warmupPool();
    console.log('✅ Database pool warmed up');
    console.log('✅ Application ready to serve requests');
  } catch (error) {
    console.error('❌ Warmup failed:', error);
    process.exit(1);
  }
}

if (require.main === module) {
  warmup();
}

export { warmup };
