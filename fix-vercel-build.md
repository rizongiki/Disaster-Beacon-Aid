# Quick Fix for Vercel Build Error

## The Issue
Vercel says: "No Output Directory named 'public' found"

## Why This Happens
1. Vercel is looking in the wrong place
2. Next.js build output is in `.next`, not `public`
3. Root directory might not be set correctly

## Fix Steps (2 minutes)

### Step 1: Configure Vercel Root Directory

1. Go to **Vercel Dashboard** → Your project (`disaster-beacon`)
2. Click **Settings** (gear icon)
3. Click **General** tab
4. Find **Root Directory** section
5. Click **Edit**
6. Type: `frontend`
7. Click **Save**

### Step 2: Verify Build Settings

1. Still in **Settings** → **General**
2. Scroll to **Build & Development Settings**
3. Make sure:
   - **Framework Preset**: `Next.js` (should auto-detect)
   - **Build Command**: Leave empty (auto) OR `npm run build`
   - **Output Directory**: Leave empty (Next.js handles this)
   - **Install Command**: Leave empty (auto) OR `npm install`

### Step 3: Redeploy

1. Go to **Deployments** tab
2. Click **3 dots** on latest deployment
3. Click **Redeploy**
4. Wait for build to complete

## What I Already Fixed

✅ Removed `output: 'standalone'` from `next.config.js` (was causing conflicts)
✅ Updated `vercel.json` (kept only security headers)

## Alternative: If Root Directory Doesn't Work

If setting root directory doesn't work, create a new Vercel project:

1. Delete current Vercel project (optional)
2. Create new project
3. Import your GitHub repository
4. **During setup**, set:
   - **Root Directory**: `frontend`
   - **Framework**: Next.js
5. Deploy

## Expected Result

After fix:
- ✅ Build succeeds
- ✅ No "Output Directory" error
- ✅ Deployment shows "Ready"
- ✅ Your site loads at the Vercel URL

## Still Not Working?

Check build logs in Vercel for specific errors:
1. Go to deployment
2. Click **Build Logs** tab
3. Look for red error messages
4. Share the error if you need help!

---

**Most common fix**: Setting Root Directory to `frontend` solves 90% of these issues! 🎯

