#!/bin/bash

# NexGeen Project Initialization Script
# This script sets up the development environment for the NexGeen platform

set -e  # Exit on any error

echo "🚀 Initializing NexGeen Development Environment..."
echo ""

# Color output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check Node.js version
echo -e "${BLUE}Checking Node.js version...${NC}"
if ! command -v node &> /dev/null; then
    echo -e "${YELLOW}❌ Node.js is not installed. Please install Node.js 18+ first.${NC}"
    echo "Download from: https://nodejs.org/"
    exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo -e "${YELLOW}❌ Node.js 18+ is required. Current version: $(node -v)${NC}"
    exit 1
fi
echo -e "${GREEN}✅ Node.js version: $(node -v)${NC}"
echo ""

# Check pnpm (preferred package manager)
echo -e "${BLUE}Checking package manager...${NC}"
if command -v pnpm &> /dev/null; then
    PKG_MANAGER="pnpm"
    echo -e "${GREEN}✅ Using pnpm: $(pnpm -v)${NC}"
elif command -v yarn &> /dev/null; then
    PKG_MANAGER="yarn"
    echo -e "${GREEN}✅ Using yarn: $(yarn -v)${NC}"
else
    PKG_MANAGER="npm"
    echo -e "${GREEN}✅ Using npm: $(npm -v)${NC}"
fi
echo ""

# Check PostgreSQL
echo -e "${BLUE}Checking PostgreSQL...${NC}"
if command -v psql &> /dev/null; then
    echo -e "${GREEN}✅ PostgreSQL is installed${NC}"
else
    echo -e "${YELLOW}⚠️  PostgreSQL is not installed locally.${NC}"
    echo "You can use a cloud PostgreSQL service (Supabase, Neon, Railway)"
    echo "Or install PostgreSQL locally: https://www.postgresql.org/download/"
fi
echo ""

# Create .env file if it doesn't exist
echo -e "${BLUE}Setting up environment variables...${NC}"
if [ ! -f .env ]; then
    echo -e "${YELLOW}Creating .env file from template...${NC}"
    if [ -f .env.example ]; then
        cp .env.example .env
        echo -e "${GREEN}✅ Created .env file${NC}"
    else
        echo -e "${YELLOW}⚠️  No .env.example found. Creating basic .env...${NC}"
        cat > .env << EOF
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/nexgeen"

# JWT Authentication
JWT_SECRET="your-super-secret-jwt-key-change-this-in-production"

# Stripe (get keys from https://dashboard.stripe.com/apikeys)
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY="pk_test_your_key_here"
STRIPE_SECRET_KEY="sk_test_your_key_here"
STRIPE_WEBHOOK_SECRET="whsec_your_webhook_secret_here"

# Cal.com (employer consultations)
CALCOM_BOOKING_URL="https://cal.com/wizerflow/15min"

# File Upload
MAX_FILE_SIZE=5242880
UPLOAD_DIR="./public/uploads"

# Application
NEXT_PUBLIC_APP_URL="http://localhost:3000"
NODE_ENV="development"
EOF
        echo -e "${GREEN}✅ Created .env file${NC}"
    fi
    echo -e "${YELLOW}⚠️  Please update .env with your actual credentials!${NC}"
else
    echo -e "${GREEN}✅ .env file already exists${NC}"
fi
echo ""

# Install dependencies
echo -e "${BLUE}Installing dependencies...${NC}"
echo "This may take a few minutes..."
if [ "$PKG_MANAGER" = "pnpm" ]; then
    pnpm install
elif [ "$PKG_MANAGER" = "yarn" ]; then
    yarn install
else
    npm install
fi
echo -e "${GREEN}✅ Dependencies installed${NC}"
echo ""

# Run database migrations
echo -e "${BLUE}Setting up database...${NC}"
echo "Make sure your PostgreSQL database is running!"
echo "Database URL should be set in .env file"
echo ""
read -p "Do you want to run database migrations now? (y/n) " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    if [ "$PKG_MANAGER" = "pnpm" ]; then
        pnpm db:push
    elif [ "$PKG_MANAGER" = "yarn" ]; then
        yarn db:push
    else
        npm run db:push
    fi
    echo -e "${GREEN}✅ Database migrations completed${NC}"
else
    echo -e "${YELLOW}⚠️  Skipping migrations. Run manually when ready:${NC}"
    echo "  $PKG_MANAGER db:push"
fi
echo ""

# Create upload directories
echo -e "${BLUE}Creating upload directories...${NC}"
mkdir -p public/uploads/resumes
mkdir -p public/uploads/thumbnails
mkdir -p public/uploads/avatars
echo -e "${GREEN}✅ Upload directories created${NC}"
echo ""

# Build information
echo -e "${GREEN}╔════════════════════════════════════════════════════════╗${NC}"
echo -e "${GREEN}║  🎉 NexGeen development environment is ready!             ║${NC}"
echo -e "${GREEN}╚════════════════════════════════════════════════════════╝${NC}"
echo ""
echo -e "${BLUE}📝 Next Steps:${NC}"
echo ""
echo "1. Update your .env file with real credentials:"
echo "   - PostgreSQL database URL"
echo "   - JWT secret key"
echo "   - Stripe API keys"
echo ""
echo "2. Start the development server:"
echo -e "   ${YELLOW}$PKG_MANAGER dev${NC}"
echo ""
echo "3. Open your browser:"
echo -e "   ${YELLOW}http://localhost:3000${NC}"
echo ""
echo "4. For more commands, check package.json scripts"
echo ""
echo -e "${BLUE}📚 Useful Commands:${NC}"
echo "   $PKG_MANAGER dev          # Start development server"
echo "   $PKG_MANAGER build        # Build for production"
echo "   $PKG_MANAGER start        # Start production server"
echo "   $PKG_MANAGER db:studio    # Open Drizzle Studio"
echo "   $PKG_MANAGER db:push      # Push database schema"
echo "   $PKG_MANAGER db:generate   # Generate migrations"
echo ""
echo -e "${GREEN}Happy coding! 🚀${NC}"
echo ""
