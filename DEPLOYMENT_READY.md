# Trading Journal - Production Deployment Guide

## ✅ Application Status

### Completed Tasks
- [x] All TypeScript errors fixed
- [x] Production build succeeds
- [x] Database schema deployed (SQLite for local, PostgreSQL compatible)
- [x] Authentication working (Mock auth for local, Supabase ready for production)
- [x] Core API routes tested (auth, trades, health)
- [x] Security headers and middleware configured
- [x] Error handling implemented

### Current Configuration
- **Framework**: Next.js 15.5
- **Database**: SQLite (local) / PostgreSQL (production compatible)
- **Auth**: Mock Auth (local) / Supabase SSR (production)
- **Runtime**: Node.js

---

## 📋 Pre-Deployment Checklist

### 1. Environment Variables

Create a `.env.production` file with:

```bash
# Database (PostgreSQL required for production)
# Options: Neon, Railway, Supabase, or your own PostgreSQL
DATABASE_URL="postgresql://user:password@host:5432/dbname?sslmode=require"

# Supabase Authentication (Required for production)
# Get from: https://supabase.com/dashboard/project/_/settings/api
NEXT_PUBLIC_SUPABASE_URL="https://your-project.supabase.co"
NEXT_PUBLIC_SUPABASE_ANON_KEY="your-anon-key"
SUPABASE_SERVICE_ROLE_KEY="your-service-role-key"

# Disable mock auth for production
USE_MOCK_AUTH="false"

# Application
NEXT_PUBLIC_APP_URL="https://yourdomain.com"

# Security
JWT_SECRET="generate-a-secure-random-string"

# Rate Limiting (Recommended)
ENABLE_RATE_LIMITING="true"
RATE_LIMIT_MAX=100
RATE_LIMIT_WINDOW=60000

# Environment
NODE_ENV="production"
LOG_LEVEL="info"

# Optional: Sentry for error tracking
# SENTRY_DSN="https://id@sentry.io/project-id"
```

### 2. Database Setup

#### Option A: Neon PostgreSQL (Recommended - Free Tier)
1. Go to https://neon.tech
2. Create a free account
3. Create a new project
4. Copy the connection string
5. Update `DATABASE_URL` in `.env.production`

#### Option B: Supabase (All-in-one)
1. Go to https://supabase.com
2. Create a new project
3. Get the database URL and auth credentials
4. Update all environment variables

#### Option C: Railway
1. Go to https://railway.app
2. Create a new PostgreSQL database
3. Copy the connection string

#### Run Database Migrations
```bash
# Update prisma/schema.prisma to use PostgreSQL:
# provider = "postgresql"

# Then push schema to production database:
DATABASE_URL="your-production-url" npx prisma db push
```

### 3. Supabase Setup (Required for Auth)

1. Create a Supabase project at https://supabase.com
2. Go to Project Settings > API
3. Copy these values:
   - Project URL → `NEXT_PUBLIC_SUPABASE_URL`
   - anon/public key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - service_role key → `SUPABASE_SERVICE_ROLE_KEY`

### 4. Build and Test

```bash
# Clean build
rm -rf .next

# Production build
npm run build

# Test production build locally
npm start
```

---

## 🚀 Deployment Options

### Option 1: Vercel (Recommended)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel
```

**Required Environment Variables in Vercel:**
- `DATABASE_URL`
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `JWT_SECRET`
- `NEXT_PUBLIC_APP_URL`
- `NODE_ENV` = `production`

### Option 2: Railway

```bash
# Install Railway CLI
npm i -g @railway/cli

# Login and deploy
railway login
railway init
railway up
```

### Option 3: Docker

```dockerfile
# Dockerfile already configured
docker build -t trading-journal .
docker run -p 3000:3000 --env-file .env.production trading-journal
```

### Option 4: Traditional VPS (DigitalOcean, AWS, etc.)

```bash
# Build on server
npm run build

# Use PM2 for process management
npm i -g pm2
pm2 start npm --name "trading-journal" -- start
pm2 save
pm2 startup
```

---

## 🔒 Security Checklist

- [ ] Strong `JWT_SECRET` (generate with: `openssl rand -base64 32`)
- [ ] HTTPS enabled (automatic on Vercel/Railway)
- [ ] Supabase RLS policies configured
- [ ] Rate limiting enabled
- [ ] CORS configured properly
- [ ] Environment variables not exposed
- [ ] `.env` files in `.gitignore`
- [ ] Database connection uses SSL (`sslmode=require`)

---

## 📊 Monitoring & Logging

### Sentry (Optional)
1. Create account at https://sentry.io
2. Create a new project
3. Add `SENTRY_DSN` to environment variables

### Health Check
Your app has a health endpoint at `/api/health` that returns:
```json
{
  "status": "healthy",
  "timestamp": "2026-02-10T...",
  "uptime": 12345,
  "services": {
    "database": "healthy",
    "cache": "healthy"
  },
  "version": "1.0.0",
  "environment": "production"
}
```

---

## 🧪 Post-Deployment Testing

1. **Health Check**: `curl https://yourdomain.com/api/health`
2. **Auth Flow**: Test signup and login
3. **Create Trade**: Verify trade creation works
4. **Fetch Data**: Ensure trades are retrieved correctly

---

## 🐛 Troubleshooting

### Database Connection Issues
```bash
# Test connection
DATABASE_URL="your-url" npx prisma db push

# Check SSL mode
# Add ?sslmode=require to DATABASE_URL
```

### Auth Issues
- Verify Supabase URL and keys are correct
- Check that `USE_MOCK_AUTH=false` in production
- Ensure `NEXT_PUBLIC_APP_URL` matches your domain

### Build Errors
```bash
# Clean and rebuild
rm -rf .next node_modules
npm install
npm run build
```

---

## 📝 Maintenance

### Regular Tasks
- Monitor database size and performance
- Review Sentry error reports (if configured)
- Update dependencies monthly: `npm update`
- Backup database regularly

### Database Backups
- Neon: Automatic backups included
- Supabase: Automatic backups included
- Custom: Set up pg_dump cron job

---

## 🆘 Support

For issues or questions:
- Check logs: `pm2 logs trading-journal` (if using PM2)
- Review health endpoint: `/api/health`
- Check Vercel/Railway deployment logs

---

## 📄 License

MIT License - Free to use and modify
