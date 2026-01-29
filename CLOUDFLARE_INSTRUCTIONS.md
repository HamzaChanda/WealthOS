# Cloudflare Pages Configuration

After pushing your code, you need to update your Project Settings in the Cloudflare Dashboard:

1.  Go to **Pages** > **Your Project** > **Settings** > **Builds & deployments**.
2.  **Build system version**: Select `Version 2`.
3.  **Build command**: Change to `npm run pages:build` (or `npx @cloudflare/next-on-pages`).
4.  **Build output directory**: Change to `.vercel/output/static`.
5.  **Environment Variables**:
    -   Add `NODE_VERSION` = `20` (or `22`, ensuring it matches your local).
    -   Ensure `DATABASE_URL` is set (even for build, although our fix avoids using it, it's good practice for runtime).

> **Note**: If you see a warning about compatible Node.js versions, ensure you are using a compatible version (e.g., Node 20 or later).
