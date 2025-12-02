# Vercel Deployment Guide

## Current Issue: 404 Error

The 404 error you're seeing is likely due to:
1. Missing environment variables in Vercel
2. Backend not deployed yet (frontend needs backend API URL)
3. Routing configuration

## Step-by-Step Fix

### 1. Set Environment Variables in Vercel

1. Go to your Vercel dashboard
2. Select your project (`disaster-beacon`)
3. Go to **Settings** → **Environment Variables**
4. Add the following variable:

   ```
   Name: NEXT_PUBLIC_API_URL
   Value: [Your backend API URL - see step 2]
   Environment: Production, Preview, Development (select all)
   ```

### 2. Deploy Your Backend First

Your frontend needs a backend API to connect to. You have two options:

#### Option A: Deploy Backend to Railway (Recommended)

1. Go to [Railway.app](https://railway.app)
2. Create a new project
3. Connect your GitHub repository
4. Select the `backend` folder
5. Add environment variables:
   ```
   DATABASE_URL=your-postgres-connection-string
   JWT_SECRET=your-secret-key
   AWS_REGION=us-east-1
   AWS_ACCESS_KEY_ID=your-key
   AWS_SECRET_ACCESS_KEY=your-secret
   S3_BUCKET_NAME=your-bucket
   FRONTEND_URL=https://disaster-beacon-aid.vercel.app
   PORT=3001
   NODE_ENV=production
   ```
6. Railway will auto-deploy and give you a URL like: `https://your-app.railway.app`
7. Copy this URL and add `/api` at the end: `https://your-app.railway.app/api`

#### Option B: Deploy Backend to Render

1. Go to [Render.com](https://render.com)
2. Create a new **Web Service**
3. Connect your GitHub repository
4. Configure:
   - **Build Command**: `cd backend && npm install && npm run build`
   - **Start Command**: `cd backend && npm start`
   - **Environment**: Node
5. Add all environment variables (same as above)
6. Get your backend URL: `https://your-app.onrender.com/api`

### 3. Update Vercel Environment Variable

Once your backend is deployed:

1. Go back to Vercel → Settings → Environment Variables
2. Update `NEXT_PUBLIC_API_URL`:
   ```
   https://your-backend-url.railway.app/api
   ```
   OR
   ```
   https://your-backend-url.onrender.com/api
   ```

### 4. Redeploy Frontend

After setting environment variables:

1. Go to Vercel dashboard
2. Click on your deployment
3. Click **Redeploy** (or push a new commit)
4. Wait for deployment to complete

### 5. Verify It Works

1. Visit: `https://disaster-beacon-aid.vercel.app`
2. You should see the home page (not 404)
3. Try registering a user
4. Check browser console for any API errors

## Quick Checklist

- [ ] Backend deployed to Railway/Render
- [ ] Backend URL obtained (with `/api` at end)
- [ ] `NEXT_PUBLIC_API_URL` set in Vercel environment variables
- [ ] Frontend redeployed after setting env vars
- [ ] Database connection working
- [ ] S3 credentials configured

## Alternative: Use Vercel Serverless Functions

If you want everything on Vercel, you can convert the backend to serverless functions. This requires more setup but keeps everything in one place.

## Troubleshooting

### Still seeing 404?
- Check Vercel deployment logs for errors
- Verify environment variables are set correctly
- Make sure backend is accessible (test the URL in browser)
- Check browser console for CORS errors

### API calls failing?
- Verify `NEXT_PUBLIC_API_URL` is correct
- Check backend CORS settings (should allow your Vercel domain)
- Check backend logs for errors
- Ensure database is accessible from backend hosting

### Build errors?
- Check Vercel build logs
- Make sure all dependencies are in `package.json`
- Verify TypeScript compilation is successful

## Backend CORS Configuration

Make sure your backend's `FRONTEND_URL` includes your Vercel domain:

```
FRONTEND_URL=https://disaster-beacon-aid.vercel.app
```

This allows the frontend to make API calls to the backend.

## Need Help?

1. Check deployment logs in Vercel dashboard
2. Check backend logs in Railway/Render dashboard
3. Test backend API directly: `curl https://your-backend-url/api/health`
4. Check browser console for detailed error messages


