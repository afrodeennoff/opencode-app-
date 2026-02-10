#!/bin/bash

# Trading Journal - Quick Deploy Script
# This script helps you deploy to production in minutes

set -e

echo "🚀 Trading Journal - Quick Deploy"
echo "=================================="
echo ""

# Color codes
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check if .env exists
if [ ! -f .env ]; then
    echo -e "${YELLOW}⚠️  .env file not found${NC}"
    echo "Creating from template..."
    cp .env.example .env
    echo -e "${GREEN}✅ .env file created${NC}"
    echo ""
    echo "❗ IMPORTANT: Edit .env file with your credentials before deploying:"
    echo "   1. DATABASE_URL - Get from Neon, Supabase, or Railway"
    echo "   2. Supabase credentials - Get from https://supabase.com"
    echo "   3. NEXT_PUBLIC_APP_URL - Set to your domain"
    echo ""
    read -p "Press Enter after editing .env file..."
fi

# Source environment variables
set -a
source .env
set +a

# Validate required variables
echo -e "${YELLOW}🔍 Validating environment variables...${NC}"

if [[ $DATABASE_URL == *"your-database"* ]] || [[ -z $DATABASE_URL ]]; then
    echo -e "${RED}❌ DATABASE_URL not configured${NC}"
    echo ""
    echo "Get FREE PostgreSQL from:"
    echo "  • Neon: https://neon.tech (recommended)"
    echo "  • Supabase: https://supabase.com"
    echo "  • Railway: https://railway.app"
    echo ""
    read -p "Enter your DATABASE_URL: " db_url
    sed -i.bak "s|DATABASE_URL=.*|DATABASE_URL=\"$db_url\"|" .env
    export DATABASE_URL="$db_url"
fi

if [[ $NEXT_PUBLIC_SUPABASE_URL == *"your-project"* ]] || [[ -z $NEXT_PUBLIC_SUPABASE_URL ]]; then
    echo -e "${YELLOW}⚠️  Supabase not configured (optional for testing)${NC}"
    echo "Get Supabase Auth: https://supabase.com"
    echo ""
    read -p "Press Enter to skip or configure Supabase now..."
fi

echo -e "${GREEN}✅ Environment variables validated${NC}"
echo ""

# Install dependencies
echo -e "${YELLOW}📦 Installing dependencies...${NC}"
npm install
echo -e "${GREEN}✅ Dependencies installed${NC}"
echo ""

# Setup database
echo -e "${YELLOW}💾 Setting up database...${NC}"
npx prisma generate
npx prisma db push
echo -e "${GREEN}✅ Database ready${NC}"
echo ""

# Run tests (optional)
read -p "Run tests? (y/N): " run_tests
if [[ $run_tests == "y" || $run_tests == "Y" ]]; then
    echo -e "${YELLOW}🧪 Running tests...${NC}"
    npm run test || echo "Some tests failed, but continuing..."
    echo ""
fi

# Build for production
echo -e "${YELLOW}🏗️  Building for production...${NC}"
npm run build
echo -e "${GREEN}✅ Build successful${NC}"
echo ""

# Choose deployment platform
echo "Choose deployment platform:"
echo "  1) Vercel (Recommended - Free tier)"
echo "  2) Railway (All-in-one - Free trial)"
echo "  3) Docker (Self-hosted)"
echo "  4) Exit (manual deployment)"
echo ""
read -p "Enter choice (1-4): " choice

case $choice in
    1)
        echo -e "${YELLOW}🚀 Deploying to Vercel...${NC}"
        if ! command -v vercel &> /dev/null; then
            echo "Installing Vercel CLI..."
            npm i -g vercel
        fi
        vercel
        echo -e "${GREEN}✅ Deployed to Vercel${NC}"
        echo ""
        echo "To deploy to production:"
        echo "  vercel --prod"
        ;;
    2)
        echo -e "${YELLOW}🚀 Deploying to Railway...${NC}"
        if ! command -v railway &> /dev/null; then
            echo "Installing Railway CLI..."
            npm i -g @railway/cli
        fi
        railway login
        railway init
        railway add postgresql
        railway up
        echo -e "${GREEN}✅ Deployed to Railway${NC}"
        ;;
    3)
        echo -e "${YELLOW}🐳 Building Docker image...${NC}"
        docker build -t trading-journal .
        echo -e "${GREEN}✅ Docker image built${NC}"
        echo ""
        echo "To run container:"
        echo "  docker run -d -p 3000:3000 --env-file .env trading-journal"
        ;;
    4)
        echo -e "${GREEN}✅ Build ready for manual deployment${NC}"
        echo ""
        echo "Build output: .next/"
        echo "Environment variables: .env"
        ;;
    *)
        echo "Exiting..."
        exit 0
        ;;
esac

echo ""
echo -e "${GREEN}🎉 Deployment complete!${NC}"
echo ""
echo "📖 Next steps:"
echo "  1. Test your deployed application"
echo "  2. Configure custom domain (if applicable)"
echo "  3. Set up monitoring (Sentry, etc.)"
echo "  4. Review security checklist in PRODUCTION_STATUS_REPORT.md"
echo ""
echo "📚 Documentation:"
echo "  • PRODUCTION_STATUS_REPORT.md - Full status report"
echo "  • DEPLOYMENT_READY.md - Deployment guide"
echo "  • START_HERE.md - Quick start guide"
echo ""
