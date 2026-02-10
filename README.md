# Trading Journal SaaS

Professional trading journal application with advanced analytics, AI-powered insights, and team collaboration.

## Features

- ✅ **Trade Management**: Log and track all your trades with detailed entries
- ✅ **Advanced Analytics**: PnL analysis, win rates, risk-reward ratios
- ✅ **Real-time Dashboard**: Track performance metrics at a glance
- ✅ **Team Collaboration**: Share insights and collaborate with other traders
- ✅ **AI Insights**: Intelligent trade analysis and recommendations (coming soon)
- ✅ **Multi-broker Support**: Import from Tradovate, Rithmic, and more (coming soon)

## Tech Stack

- **Frontend**: Next.js 15, React 19, TypeScript, Tailwind CSS
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: Supabase Auth
- **Payments**: Stripe (with Whop support architecture)
- **Deployment**: Vercel, Docker ready

## Getting Started

### Prerequisites

- Node.js 18+ 
- PostgreSQL database
- Supabase account (for auth)
- Stripe account (for payments)

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd trading-journal
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

Edit `.env` and add your credentials:
```env
DATABASE_URL="postgresql://user:password@localhost:5432/trading_journal"

NEXT_PUBLIC_SUPABASE_URL="your-supabase-url"
NEXT_PUBLIC_SUPABASE_ANON_KEY="your-supabase-anon-key"
SUPABASE_SERVICE_ROLE_KEY="your-supabase-service-role-key"

NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="your-stripe-publishable-key"
STRIPE_SECRET_KEY="your-stripe-secret-key"
STRIPE_WEBHOOK_SECRET="your-stripe-webhook-secret"

NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

4. Initialize the database:
```bash
npx prisma generate
npx prisma db push
```

5. Run the development server:
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
trading-journal/
├── app/                    # Next.js App Router pages
│   ├── api/               # API routes
│   ├── dashboard/         # Dashboard pages
│   └── styles/            # Global styles
├── components/            # React components
│   ├── ui/               # Base UI components
│   └── shared/           # Shared components
├── lib/                   # Utility libraries
│   ├── prisma.ts         # Prisma client
│   ├── supabase.ts       # Supabase client
│   └── utils.ts          # Helper functions
├── prisma/               # Database schema and migrations
└── public/               # Static assets
```

## API Routes

### Trades
- `GET /api/trades` - List all trades
- `POST /api/trades` - Create a new trade
- `GET /api/trades/[id]` - Get a specific trade
- `PATCH /api/trades/[id]` - Update a trade
- `DELETE /api/trades/[id]` - Delete a trade
- `GET /api/trades/stats` - Get trading statistics

### Database Schema

The application uses the following main models:
- **User**: User accounts and authentication
- **Account**: Trading accounts with firm details
- **Trade**: Individual trades with full details
- **Group**: Trade grouping and organization
- **Team**: Team collaboration features
- **Subscription**: User subscriptions and billing

## Deployment

### Vercel

1. Push your code to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy

### Docker

```bash
docker build -t trading-journal .
docker run -p 3000:3000 --env-file .env trading-journal
```

## License

MIT License - see LICENSE file for details.

## Support

For support, email support@tradingjournal.com or open an issue on GitHub.
