# Fix Vercel Build Error: "No Output Directory named 'public'"

## The Problem

Vercel is looking for a `public` directory, but Next.js 14 builds to `.next` directory by default.

## The Fix

### Option 1: Configure Vercel Project Settings (Recommended)

1. Go to Vercel Dashboard → Your Project
2. Click **Settings** → **General**
3. Find **Root Directory** section
4. Set it to: `frontend`
5. Scroll down to **Build & Development Settings**
6. Set:
   - **Framework Preset**: Next.js
   - **Build Command**: `npm run build` (or leave empty - auto-detected)
   - **Output Directory**: Leave empty (Next.js auto-handles this)
   - **Install Command**: `npm install`
7. Save changes
8. Redeploy

### Option 2: Update vercel.json (If Option 1 doesn't work)

I've already updated `next.config.js` to remove the `standalone` output mode (which was causing issues).

Now make sure `vercel.json` doesn't specify an output directory:

```json
{
  "buildCommand": "cd frontend && npm run build",
  "devCommand": "cd frontend && npm run dev",
  "installCommand": "cd frontend && npm install",
  "framework": "nextjs"
}
```

Actually, better yet - **delete vercel.json** if it exists in the root, or move it to frontend folder only.

## Quick Steps

1. ✅ I've already removed `output: 'standalone'` from `next.config.js`
2. Go to Vercel Dashboard → Settings → General
3. Set **Root Directory** to: `frontend`
4. Verify **Framework Preset** is set to: `Next.js`
5. Click **Save**
6. Go to **Deployments** → Click **Redeploy**

## If You Deployed from Root Directory

If you connected the entire repo (not just frontend folder), you need to:

1. In Vercel → Settings → General
2. Set **Root Directory**: `frontend`
3. Save and redeploy

OR

1. Deploy from `frontend` folder only:
   - Delete current Vercel project
   - Create new project
   - Connect repository
   - Set Root Directory to `frontend` during setup

## Verify Build Works

After redeploying, check:
- ✅ Build logs show Next.js building successfully
- ✅ No "Output Directory" errors
- ✅ Deployment status is "Ready" (not "Error")

## Common Issues

**"Build Command failed"**
- Check that `frontend/package.json` has `build` script
- Check Node.js version in Vercel (should be 18+)

**"Module not found"**
- Ensure `frontend/package.json` has all dependencies
- Check if you need to install dependencies in `frontend` folder

**"TypeScript errors"**
- Fix TypeScript errors in code
- Check `frontend/tsconfig.json` is correct

## Summary

The main fix is:
1. Set **Root Directory** to `frontend` in Vercel settings
2. Removed `output: 'standalone'` from next.config.js (already done)
3. Redeploy

This should resolve the build error! 🚀

