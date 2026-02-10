# Deployment Guide - Trading Journal SaaS

## Quick Deploy Options

### Option 1: Vercel (Recommended)

1. **Push to GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit - MVP ready for launch"
   git branch -M main
   git remote add origin <your-github-repo>
   git push -u origin main
   ```

2. **Deploy on Vercel**
   - Go to [vercel.com](https://vercel.com)
   - Click "New Project"
   - Import your GitHub repo
   - Add environment variables (see below)
   - Click "Deploy"

3. **Set Environment Variables in Vercel**
   ```
   DATABASE_URL=your-postgresql-connection-string
   NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
   SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
   NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_...
   STRIPE_SECRET_KEY=sk_live_...
   STRIPE_WEBHOOK_SECRET=whsec_...
   NEXT_PUBLIC_APP_URL=https://your-domain.com
   ```

4. **Set Up Database**
   - Use Railway, Render, or Supabase for PostgreSQL
   - Copy connection string
   - Run: `npx prisma db push`

### Option 2: Docker Deployment

1. **Build Docker Image**
   ```bash
   docker build -t trading-journal .
   ```

2. **Run Container**
   ```bash
   docker run -d \
     -p 3000:3000 \
     --env-file .env \
     --name trading-journal \
     trading-journal
   ```

3. **With Docker Compose**
   ```yaml
   version: '3.8'
   services:
     app:
       build: .
       ports:
         - "3000:3000"
       environment:
         - DATABASE_URL=${DATABASE_URL}
         - NEXT_PUBLIC_SUPABASE_URL=${NEXT_PUBLIC_SUPABASE_URL}
       depends_on:
         - db
   
     db:
       image: postgres:16
       environment:
         POSTGRES_PASSWORD: ${DB_PASSWORD}
       volumes:
         - postgres_data:/var/lib/postgresql/data
   
   volumes:
     postgres_data:
   ```

### Option 3: Railway (All-in-One)

1. Go to [railway.app](https://railway.app)
2. Click "New Project" → "Deploy from GitHub"
3. Select your repo
4. Railway automatically detects Next.js
5. Add PostgreSQL database
6. Add environment variables
7. Deploy!

## Database Setup

### Local Development
```bash
# Using Docker for PostgreSQL
docker run -d \
  --name trading-journal-db \
  -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=trading_journal \
  -p 5432:5432 \
  postgres:16

# Push schema
npx prisma db push

# (Optional) Seed with test data
npx prisma db seed
```

### Production (Railway/Render/Supabase)
1. Create PostgreSQL database
2. Get connection string
3. Add to DATABASE_URL env var
4. Run: `npx prisma db push`

## Stripe Setup

1. **Create Stripe Account**
   - Go to [dashboard.stripe.com](https://dashboard.stripe.com)
   - Get API keys from "Developers" → "API keys"

2. **Create Products**
   - Products → "Add product"
   - Create: Free, Pro, Team plans
   - Note down Product IDs

3. **Set Up Webhook**
   - Developers → "Add endpoint"
   - URL: `https://your-domain.com/api/webhooks/stripe`
   - Events: `checkout.session.completed`, `customer.subscription.updated`
   - Copy webhook secret

4. **Add to Environment Variables**
   ```
   NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_...
   STRIPE_SECRET_KEY=sk_live_...
   STRIPE_WEBHOOK_SECRET=whsec_...
   ```

## Supabase Auth Setup

1. **Create Supabase Project**
   - Go to [supabase.com](https://supabase.com)
   - "New Project"
   - Note down project URL and anon key

2. **Configure Auth**
   - Authentication → "Settings"
   - Enable email provider
   - Add redirect URLs:
     - `http://localhost:3000/auth/callback`
     - `https://your-domain.com/auth/callback`

3. **Add to Environment Variables**
   ```
   NEXT_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhb...
   SUPABASE_SERVICE_ROLE_KEY=eyJhb...
   ```

## Domain Setup

### Custom Domain (Vercel)
1. Go to Project Settings → "Domains"
2. Add custom domain
3. Update DNS records (CNAME or A record)
4. Wait for SSL certificate (automatic)

### Custom Domain (Railway)
1. Project Settings → "Domains"
2. Add domain
3. Update DNS (CNAME to railway.app)
4. SSL automatic

## Monitoring Setup

### Error Tracking (Sentry)
```bash
npm install @sentry/nextjs
npx @sentry/wizard -i nextjs
```

### Analytics (Vercel Analytics)
```bash
npm install @vercel/analytics
```

Add to `app/layout.tsx`:
```tsx
import { Analytics } from '@vercel/analytics/react';

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
```

## Post-Deployment Checklist

- [ ] Visit site and verify landing page loads
- [ ] Test auth flow (sign up/login)
- [ ] Create a test trade
- [ ] View dashboard
- [ ] Test API endpoints
- [ ] Verify database writes
- [ ] Check Stripe integration (test mode)
- [ ] Set up monitoring alerts
- [ ] Configure backup strategy
- [ ] Test webhook endpoints
- [ ] Verify email delivery
- [ ] Load test (simulate 100 users)

## Backup Strategy

### Database Backups
```bash
# Manual backup
pg_dump $DATABASE_URL > backup_$(date +%Y%m%d).sql

# Restore
psql $DATABASE_URL < backup_20260209.sql
```

### Automated (Railway/Render)
- Enable automatic backups in dashboard
- Set retention policy (7-30 days)
- Test restore procedure

## Performance Tuning

### Database Indexes
Already added in schema for:
- User queries (email, auth_user_id)
- Trade queries (accountNumber, entryDate)
- Team queries (userId, organizationId)

### Caching (Optional - Post-Launch)
```bash
npm install redis
```

Add caching layer for:
- Dashboard stats (5 min TTL)
- Trade lists (2 min TTL)
- User session data

## Security Checklist

- [ ] All env vars set
- [ ] Database not publicly accessible
- [ ] SSL enabled (HTTPS)
- [ ] CORS configured properly
- [ ] Rate limiting configured
- [ ] Webhook signature verification
- [ ] Security headers set
- [ ] Dependency vulnerabilities checked
  ```bash
  npm audit
  npm audit fix
  ```

## Scaling Up

### When to Scale
- API response time > 500ms
- Database connections > 80% capacity
- CPU usage > 70% sustained
- Memory usage > 80%

### Scaling Options
1. **Vercel**: Auto-scales (pro plan)
2. **Railway**: Add more containers
3. **Self-hosted**: Add Kubernetes/ECS
4. **Database**: Read replicas, connection pooling

## Troubleshooting

### Build Fails
```bash
# Clear cache
rm -rf .next node_modules
npm install
npm run build
```

### Database Connection Error
- Check DATABASE_URL format
- Verify database is running
- Check firewall rules
- Verify IP whitelist

### Stripe Webhook Fails
- Verify webhook secret
- Check signature verification code
- Test with Stripe CLI: `stripe trigger checkout.session.completed`

### Auth Not Working
- Check Supabase URL and keys
- Verify redirect URLs match
- Check email provider settings
- Verify RLS policies

## Support

For deployment issues:
1. Check logs: `vercel logs` or Railway logs
2. Review error tracking (Sentry)
3. Check database logs
4. Review Stripe dashboard for webhook failures
5. Check Supabase dashboard for auth issues

---

**Deployment Commands Reference**

```bash
# Development
npm run dev

# Build for production
npm run build

# Start production server
npm run start

# Database operations
npx prisma generate     # Generate client
npx prisma db push      # Push schema
npx prisma studio       # Open database UI
npx prisma migrate dev  # Create migration

# Type checking
npm run typecheck

# Linting
npm run lint
```

---

**Happy Launch! 🚀**
