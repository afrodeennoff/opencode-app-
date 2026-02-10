#!/usr/bin/env node

/**
 * Production Setup Script
 * This script sets up the trading-journal for production deployment
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const log = (message, type = 'info') => {
  const colors = {
    info: '\x1b[36m',    // cyan
    success: '\x1b[32m', // green
    error: '\x1b[31m',   // red
    warning: '\x1b[33m', // yellow
    reset: '\x1b[0m'
  };
  const color = colors[type] || colors.info;
  console.log(`${color}${message}${colors.reset}`);
};

const runCommand = (command, description) => {
  log(`\n⏳ ${description}...`, 'info');
  try {
    execSync(command, { stdio: 'inherit', cwd: __dirname });
    log(`✅ ${description} completed`, 'success');
    return true;
  } catch (error) {
    log(`❌ ${description} failed`, 'error');
    return false;
  }
};

async function main() {
  log('🚀 Trading Journal - Production Setup', 'info');
  log('=====================================', 'info');

  // Step 1: Environment Setup
  log('\n📋 Step 1: Environment Setup', 'info');
  log('Please choose your database setup:', 'info');
  log('1. PostgreSQL (Production - Recommended)', 'info');
  log('2. SQLite (Development - Quick Start)', 'info');

  // For automation, default to PostgreSQL setup
  const usePostgreSQL = process.env.DB_TYPE !== 'sqlite';

  if (usePostgreSQL) {
    log('\n📌 PostgreSQL Setup Required', 'warning');
    log('To set up your free PostgreSQL database:', 'warning');
    log('1. Go to https://neon.tech (free, no credit card)', 'info');
    log('2. Create a new project', 'info');
    log('3. Copy the connection string', 'info');
    log('4. Update DATABASE_URL in your .env file', 'info');
    log('\nAlternative: https://supabase.com (includes Auth)', 'info');
    log('Alternative: https://railway.app (all-in-one)', 'info');

    const envPath = path.join(__dirname, '.env');
    if (!fs.existsSync(envPath)) {
      log('\n⚠️  .env file not found. Creating from template...', 'warning');
      if (fs.existsSync('.env.example')) {
        fs.copyFileSync('.env.example', '.env');
        log('✅ .env file created. Please edit it with your credentials.', 'success');
      }
    }
  } else {
    log('\n📌 Using SQLite for local development', 'info');
    log('Note: For production, you must use PostgreSQL', 'warning');
  }

  // Step 2: Dependencies
  log('\n📦 Step 2: Installing Dependencies', 'info');
  runCommand('npm install', 'Installing dependencies');

  // Step 3: Type Check
  log('\n🔍 Step 3: Type Validation', 'info');
  const typeCheckPassed = runCommand('npm run typecheck', 'TypeScript type check');
  if (!typeCheckPassed) {
    log('\n❌ Type check failed. Please fix the errors before proceeding.', 'error');
    process.exit(1);
  }

  // Step 4: Linting
  log('\n🧹 Step 4: Code Quality Check', 'info');
  runCommand('npm run lint', 'ESLint check');

  // Step 5: Prisma Setup
  log('\n💾 Step 5: Database Setup', 'info');
  runCommand('npx prisma generate', 'Generating Prisma client');

  // Only push schema if database is configured
  if (usePostgreSQL && process.env.DATABASE_URL && !process.env.DATABASE_URL.includes('your-database')) {
    log('\n⚠️  Make sure your DATABASE_URL is correctly set in .env', 'warning');
    log('Run: npx prisma db push', 'info');
  }

  // Step 6: Production Build
  log('\n🏗️  Step 6: Production Build', 'info');
  const buildPassed = runCommand('npm run build', 'Building for production');
  if (!buildPassed) {
    log('\n❌ Build failed. Please fix the errors.', 'error');
    process.exit(1);
  }

  // Step 7: Security Check
  log('\n🔒 Step 7: Security Audit', 'info');
  log('Running security audit...', 'info');
  try {
    execSync('npm audit --production', { stdio: 'inherit', cwd: __dirname });
    log('✅ No production vulnerabilities found', 'success');
  } catch (error) {
    log('⚠️  Some vulnerabilities found. Run: npm audit fix', 'warning');
  }

  // Summary
  log('\n=====================================', 'info');
  log('✅ Setup Complete!', 'success');
  log('\n📝 Next Steps:', 'info');
  log('1. Configure your database in .env', 'info');
  log('2. Run: npx prisma db push', 'info');
  log('3. Test locally: npm run dev', 'info');
  log('4. Deploy to Vercel: vercel --prod', 'info');

  log('\n📖 For deployment instructions, see:', 'info');
  log('   - DEPLOYMENT.md', 'info');
  log('   - PRODUCTION_READY.md', 'info');
}

main().catch(error => {
  log(`\n❌ Setup failed: ${error.message}`, 'error');
  process.exit(1);
});
