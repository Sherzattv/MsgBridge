---
description: Deploy MsgBridge to Railway
---

# Deploy MsgBridge to Railway

Follow these steps to deploy the application to Railway.

## Option 1: Using Railway CLI (Recommended)

1.  **Login to Railway**
    ```bash
    railway login
    ```

2.  **Initialize Project**
    ```bash
    railway init
    ```

3.  **Link Project (if already exists)**
    ```bash
    railway link
    ```

4.  **Set Environment Variables**
    You need to set the following variables in Railway Dashboard or via CLI:
    ```bash
    railway variables --set NODE_ENV=production
    railway variables --set PORT=3000
    railway variables --set BASE_URL=https://your-railway-app.up.railway.app
    railway variables --set SUPABASE_URL=[YOUR_SUPABASE_URL]
    railway variables --set SUPABASE_KEY=[YOUR_SUPABASE_KEY]
    railway variables --set SESSION_SECRET=[GENERATE_RANDOM_STRING]
    railway variables --set META_APP_ID=1250850293581392
    railway variables --set META_APP_SECRET=8dd5273f1dc34c0c150425353f5fcaa5
    railway variables --set META_GRAPH_API_URL=https://graph.facebook.com
    railway variables --set META_GRAPH_API_VERSION=v18.0
    railway variables --set OAUTH_REDIRECT_URI=https://your-railway-app.up.railway.app/auth/instagram/callback
    ```

5.  **Deploy**
    ```bash
    railway up
    ```

## Option 2: Connect GitHub Repo

1.  Push your code to GitHub.
2.  Go to [Railway Dashboard](https://railway.app/new).
3.  Select "Deploy from GitHub repo".
4.  Select your repository.
5.  Add the Environment Variables listed above in the "Variables" tab.

## Post-Deploy Steps

1.  **Update Facebook App Settings:**
    - Go to Meta App Dashboard > Instagram Basics.
    - Update **Valid OAuth Redirect URIs** with your new Railway URL:
      `https://your-railway-app.up.railway.app/auth/instagram/callback`
    - Update **Deauthorize Callback URL**:
      `https://your-railway-app.up.railway.app/auth/deauthorize`
    - Update **Data Deletion Request URL**:
      `https://your-railway-app.up.railway.app/auth/data-deletion`

2.  **Verify Deployment:**
    - Open your Railway app URL.
    - Check `/health` endpoint.
