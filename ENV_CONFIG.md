# Environment Configuration Guide

This guide explains how to configure environment variables for different environments.

## Quick Reference

| Environment | Use Case | Command | Env File |
|-------------|----------|---------|----------|
| Development | Local dev | `npm run dev` | `.env` or `.env.development` |
| Production | Deployment | `npm run build && npm start` | `.env.production` or platform vars |
| Testing | CI/CD tests | `npm test` | `.env.test` |

## Environment Files

### Next.js Environment File Loading

Next.js automatically loads environment files in this order (highest priority first):

1. `.env.$(NODE_ENV).local` (e.g., `.env.production.local`)
2. `.env.local` (not loaded when NODE_ENV is `test`)
3. `.env.$(NODE_ENV)` (e.g., `.env.production`)
4. `.env`

### Which Files to Use

- **`.env`**: Shared defaults for all environments (can be committed if no secrets)
- **`.env.local`**: Local development overrides (never commit)
- **`.env.development`**: Development-only config (never commit)
- **`.env.production`**: Production-only config (never commit)
- **`.env.example`**: Template for `.env` (commit to git)
- **`.env.production.example`**: Template for `.env.production` (commit to git)

## Setup Instructions

### Local Development

```bash
# 1. Copy the development template
cp .env.example .env

# 2. Edit with your local credentials
nano .env

# 3. Run development server
npm run dev
```

### Production Setup

#### Method 1: .env.production File (Recommended for VPS/VM)

```bash
# 1. Copy the production template
cp .env.production.example .env.production

# 2. Edit with production credentials
nano .env.production

# 3. Secure the file
chmod 600 .env.production

# 4. Build and start
npm run build
npm start
```

#### Method 2: Platform Environment Variables (Recommended for Cloud)

**Railway:**
```bash
# Via CLI
railway variables set DATABASE_URL="postgresql://..."
railway variables set SMTP_HOST="smtp.gmail.com"

# Or use Railway dashboard: Project → Variables
```

**Render:**
1. Go to Dashboard → Your Service
2. Navigate to Environment tab
3. Add each variable from `.env.production.example`

**Fly.io:**
```bash
# Set secrets via CLI
fly secrets set DATABASE_URL="postgresql://..."
fly secrets set SMTP_HOST="smtp.gmail.com"
fly secrets set SMTP_PORT="587"
# ... add all other variables

# List secrets
fly secrets list
```

**Docker Compose:**
```yaml
# docker-compose.yml
version: '3.8'
services:
  app:
    build: .
    ports:
      - "3000:3000"
    env_file:
      - .env.production
    # Or specify directly:
    environment:
      - NODE_ENV=production
      - DATABASE_URL=${DATABASE_URL}
      - SMTP_HOST=${SMTP_HOST}
```

**PM2:**
```javascript
// ecosystem.config.js
module.exports = {
  apps: [{
    name: 'event-management',
    script: 'node_modules/.bin/next',
    args: 'start',
    env_production: {
      NODE_ENV: 'production',
      DATABASE_URL: process.env.DATABASE_URL,
      NEXTAUTH_SECRET: process.env.NEXTAUTH_SECRET,
      SMTP_HOST: process.env.SMTP_HOST,
      // ... other variables
    }
  }]
};
```

#### Method 3: CI/CD Pipeline (GitHub Actions)

```yaml
# .github/workflows/deploy.yml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3

      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: '18'

      - name: Install dependencies
        run: npm ci

      - name: Create .env.production
        run: |
          cat <<EOF > .env.production
          DATABASE_URL=${{ secrets.DATABASE_URL }}
          NEXTAUTH_SECRET=${{ secrets.NEXTAUTH_SECRET }}
          NEXTAUTH_URL=${{ secrets.NEXTAUTH_URL }}
          GOOGLE_CLIENT_ID=${{ secrets.GOOGLE_CLIENT_ID }}
          GOOGLE_CLIENT_SECRET=${{ secrets.GOOGLE_CLIENT_SECRET }}
          JWT_SECRET=${{ secrets.JWT_SECRET }}
          SMTP_HOST=${{ secrets.SMTP_HOST }}
          SMTP_PORT=${{ secrets.SMTP_PORT }}
          SMTP_USER=${{ secrets.SMTP_USER }}
          SMTP_PASSWORD=${{ secrets.SMTP_PASSWORD }}
          SMTP_FROM=${{ secrets.SMTP_FROM }}
          NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=${{ secrets.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY }}
          EOF

      - name: Build
        run: npm run build

      - name: Deploy
        run: |
          # Your deployment commands here
          # e.g., rsync to server, docker push, etc.
```

Store secrets in GitHub:
1. Go to repository Settings → Secrets and variables → Actions
2. Add each secret from `.env.production.example`

## Required Environment Variables

See `.env.production.example` for the complete list. Key variables:

### Database
- `DATABASE_URL`: PostgreSQL connection string

### Authentication
- `NEXTAUTH_SECRET`: Random 32-byte string (generate with `openssl rand -base64 32`)
- `NEXTAUTH_URL`: Your production URL (e.g., `https://yourdomain.com`)
- `JWT_SECRET`: Random 32-byte string for mobile API tokens
- `GOOGLE_CLIENT_ID`: Google OAuth client ID
- `GOOGLE_CLIENT_SECRET`: Google OAuth client secret

### Email (SMTP)
- `SMTP_HOST`: SMTP server hostname
- `SMTP_PORT`: SMTP port (587 for TLS, 465 for SSL)
- `SMTP_USER`: SMTP username/email
- `SMTP_PASSWORD`: SMTP password/API key
- `SMTP_FROM`: Sender email address

### Optional
- `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY`: Google Maps API key (falls back to OpenStreetMap)

## SMTP Provider Examples

### Gmail
```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-16-char-app-password
SMTP_FROM=Event Management <your-email@gmail.com>
```
Note: Enable 2FA and create an App Password at https://myaccount.google.com/apppasswords

### SendGrid
```env
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_USER=apikey
SMTP_PASSWORD=SG.xxxxxxxxxxxxxxxxxxxxx
SMTP_FROM=Event Management <noreply@yourdomain.com>
```

### Mailgun
```env
SMTP_HOST=smtp.mailgun.org
SMTP_PORT=587
SMTP_USER=postmaster@your-domain.mailgun.org
SMTP_PASSWORD=your-mailgun-smtp-password
SMTP_FROM=Event Management <noreply@yourdomain.com>
```

### AWS SES
```env
SMTP_HOST=email-smtp.us-east-1.amazonaws.com
SMTP_PORT=587
SMTP_USER=your-iam-smtp-username
SMTP_PASSWORD=your-iam-smtp-password
SMTP_FROM=Event Management <noreply@yourdomain.com>
```

## Verifying Configuration

```bash
# Check which env file is loaded
npm run build  # Should load .env.production

# Test email in production mode
NODE_ENV=production node -e "require('./lib/email').sendOTPEmail({email: 'test@example.com', otp: '123456'})"
```

## Best Practices

1. **Never commit files with secrets**: `.env`, `.env.production`, `.env.local`
2. **Always commit templates**: `.env.example`, `.env.production.example`
3. **Use strong secrets**: Generate with `openssl rand -base64 32`
4. **Different secrets per environment**: Don't reuse production secrets in development
5. **Restrict file permissions**: `chmod 600 .env.production` on servers
6. **Use App Passwords**: For Gmail, create dedicated App Passwords instead of main password
7. **Rotate secrets regularly**: Especially after team member changes

## Troubleshooting

### Environment variables not loading
- Check `NODE_ENV` is set correctly
- Verify file naming (must be exact: `.env.production` not `env.production`)
- Restart the server after changing env files
- Check file is in project root directory

### SMTP errors
- Verify SMTP credentials are correct
- Check if 2FA requires App Password (Gmail, Outlook)
- Ensure firewall allows outbound connections on SMTP port
- Some ISPs block port 25, use 587 or 465 instead

### Build-time vs Runtime variables
- Variables prefixed with `NEXT_PUBLIC_` are embedded at build time
- Other variables are available only at runtime on the server
- Rebuild after changing `NEXT_PUBLIC_*` variables
