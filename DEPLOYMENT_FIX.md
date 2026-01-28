# 🚀 Vercel Deployment Guide for NexGeen

## ✅ What's Been Fixed

### 1. **Created `vercel.json` Configuration**
- Optimized build settings for Next.js 15.6 canary
- Set default region to IAD (Washington, D.C.)
- Disabled telemetry for faster builds
- Set production site URL

### 2. **Environment Variables Required**

You MUST set these in your Vercel project settings (Project Settings → Environment Variables):

#### **Required Variables:**
```bash
POSTGRES_URL=postgresql://user:password@host:port/database
STRIPE_SECRET_KEY=sk_live_*** (or sk_test_*** for staging)
STRIPE_WEBHOOK_SECRET=whsec_***
BASE_URL=https://your-domain.com
AUTH_SECRET=*** (generate with: openssl rand -base64 32)
```

#### **Optional Variables:**
```bash
STRIPE_WEBHOOK_API_KEY_HASH=<hashed_api_key_here>
ALLOWED_ORIGINS=https://yourdomain.com,https://www.yourdomain.com
```

### 3. **Database Setup**

Before deployment, ensure you have a production PostgreSQL database:

**Options:**
- **Vercel Postgres** (Recommended - Free tier available)
- **Neon** (Serverless PostgreSQL)
- **Supabase** (Includes auth & storage)
- **Railway** (Postgres + other services)

#### **Setting Up Vercel Postgres:**
1. Go to your Vercel project
2. Click "Storage" → "Create Database"
3. Select "Postgres" → "Continue"
4. Copy the `POSTGRES_URL` to your environment variables
5. Run migrations after deployment

#### **Running Migrations:**
```bash
# After deployment, in your terminal:
npx drizzle-kit migrate
```

### 4. **Stripe Webhook Configuration**

After deployment, configure your Stripe webhook:

1. Go to Stripe Dashboard → Webhooks
2. Add endpoint: `https://your-domain.com/api/stripe/webhook`
3. Select events:
   - `checkout.session.completed`
   - `payment_intent.succeeded`
   - `payment_intent.payment_failed`
4. Copy the webhook secret to `STRIPE_WEBHOOK_SECRET`

### 5. **Common Deployment Issues & Fixes**

#### **Issue 1: Build Timeout**
**Solution:** Already optimized in `vercel.json` with region selection

#### **Issue 2: Database Connection Errors**
**Solution:**
- Verify `POSTGRES_URL` is correct
- Check database allows Vercel IPs (use Vercel Postgres for auto-allowlist)

#### **Issue 3: Stripe Webhook Failures**
**Solution:**
- Ensure webhook URL is HTTPS (automatic on Vercel)
- Verify webhook secret matches Stripe dashboard
- Test webhook with Stripe CLI locally first

#### **Issue 4: Environment Variables Not Loading**
**Solution:**
- Use `vercel env pull` to sync env vars locally
- Ensure all required vars are set in Vercel dashboard
- Redeploy after adding new variables

### 6. **Post-Deployment Checklist**

- [ ] Environment variables configured
- [ ] Database connection working
- [ ] Migrations run successfully
- [ ] Stripe webhooks configured
- [ ] Test user registration
- [ ] Test program enrollment
- [ ] Test Stripe payment flow
- [ ] Test admin dashboard access

### 7. **Monitoring & Logs**

**View Build Logs:**
1. Vercel Dashboard → Deployments
2. Click on latest deployment
3. View "Build Logs" for errors

**View Function Logs:**
1. Vercel Dashboard → Functions
2. See real-time logs for API routes

### 8. **Next.js 15.6 Canary Notes**

You're using a canary version (`15.6.0-canary.59`), which may have:
- ✅ Latest features and performance improvements
- ⚠️ Potential instability (rare)

**If you encounter issues:**
```bash
# Switch to stable Next.js 15:
pnpm remove next
pnpm add next@latest
```

### 9. **Performance Optimization**

**Already configured:**
- Turbopack enabled for faster builds
- Static generation where possible
- API routes for dynamic data
- Optimized images with Next.js Image component

**Additional recommendations:**
- Enable Vercel Analytics (free)
- Set up Vercel Speed Insights
- Configure cache headers for static assets

### 10. **Domain Configuration**

**Custom Domain Setup:**
1. Go to Project Settings → Domains
2. Add your domain (e.g., `nexgeen.com`)
3. Update DNS records as instructed
4. Wait for SSL certificate (automatic)

## 🎯 Quick Deployment Commands

```bash
# Deploy to Vercel (if CLI installed):
vercel --prod

# Sync environment variables:
vercel env pull .env

# View deployment logs:
vercel logs

# Run database migrations:
npx drizzle-kit migrate
```

## 📞 Need Help?

- **Vercel Docs:** https://vercel.com/docs
- **Next.js Deploy:** https://nextjs.org/docs/deployment
- **Drizzle Deploy:** https://orm.drizzle.team/docs/deploy

---

**Last Updated:** 2025-01-28
**Next.js Version:** 15.6.0-canary.59
**Node.js:** 18+ required
