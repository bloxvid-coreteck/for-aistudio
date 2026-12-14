# HaxScripts Production Deployment Guide (Cloudflare Pages + Supabase + GitHub CDN)

This guide walks through deploying HaxScripts to **`www.haxscripts.com`** using:
- **Cloudflare Pages** (React SPA + serverless `/api/executors` and `/api/upload-image` functions)
- **Supabase** (PostgreSQL database, RLS policies, atomic RPC counters, and Auth)
- **GitHub + jsDelivr** (Zero-cost public image CDN for script thumbnails, banners, and avatars)

> **Local / AI Studio Preview Mode:** Whenever `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are blank or omitted, the app runs seamlessly with full local mock data.

---

## Step 1: Supabase Database & Auth Setup

1. Create a new project in [Supabase](https://supabase.com/).
2. Open **SQL Editor** in the Supabase dashboard, paste the entire contents of `/supabase_schema.sql`, and click **Run**.
   - This provisions the `profiles`, `scripts`, `script_daily_stats`, `creator_analytics_logs`, `withdrawals`, and `site_settings` tables, `public_creators` view, security triggers, Row Level Security (RLS) policies, and all atomic RPC functions (`increment_script_view`, `increment_script_click`, `record_script_install`, `cast_script_vote`, `request_creator_withdrawal`, `process_withdrawal_admin`, `log_creator_analytics_day`).
   - Default site settings seed `"Get Premium"` and official Discord links to `https://discord.com/invite/DKRzMkHTkq` (you can change them anytime in `/admin → Settings`).
3. Go to **Authentication → URL Configuration**:
   - **Site URL:** `https://www.haxscripts.com`
   - **Redirect URLs:** Add `https://www.haxscripts.com/**` and `http://localhost:3000/**` (if testing locally).
4. Create your first Admin account:
   - Sign up in **Authentication → Users** (or via `/studio`), then run in **SQL Editor**:
     ```sql
     UPDATE public.profiles
     SET role = 'admin', badge_label = 'ADMIN', status = 'approved'
     WHERE email = 'your-admin-email@example.com';
     ```
5. Copy your **Project URL** (`VITE_SUPABASE_URL`) and **anon public key** (`VITE_SUPABASE_ANON_KEY`) from **Project Settings → API**.

---

## Step 2: GitHub CDN Media Repository Setup

Uploaded thumbnails, creator avatars, and profile banners are committed to a public GitHub repository via Cloudflare Pages Functions (`/api/upload-image`) and served globally through jsDelivr (`https://cdn.jsdelivr.net/gh/<owner>/<repo>@main/...`).

1. Create a **public** GitHub repository (e.g. `haxscripts-cdn`).
2. Create a **Fine-Grained Personal Access Token (PAT)** on GitHub:
   - **Repository access:** Only select repositories → `haxscripts-cdn`
   - **Permissions → Repository permissions:** **Contents: Read and write**
3. Keep note of:
   - `GITHUB_TOKEN`: the fine-grained PAT
   - `GITHUB_OWNER`: your GitHub username or org
   - `GITHUB_REPO`: `haxscripts-cdn`

---

## Step 3: Adsterra, Promo & Locker Configuration

1. Open `src/config/promoConfig.ts`:
   - Fill in your Adsterra banner keys (`banner728.adsterraKey`, `banner468.adsterraKey`, `banner320.adsterraKey`, `skyscraper600.adsterraKey`, `skyscraper300.adsterraKey`).
   - Fill in `socialBarSrc` and `popunderSrc` with your verified HTTPS Adsterra script URLs.
   - Set `SHOW_AD_PLACEHOLDERS = false` once live keys are verified so placeholder boxes are hidden when keys are empty.
2. In Cloudflare Pages environment variables, toggle live execution when ready:
   - `VITE_ENABLE_LIVE_PROMO=true` (activates Adsterra slots + frequency-capped popunder/social bar on `/discover`, `/script/:slug`, and `/executor`)
   - `VITE_ENABLE_LIVE_LOCKER=true` (activates the real Offer Locker DOM bridge inside the `UnlockScriptModal` `"Monetization"` step)
3. Sign into `/admin → Settings` to configure at runtime (stored in `site_settings`):
   - **Default Site Locker Script URL** (fallback when a Partner creator has not set a custom locker URL)
   - **"Get Premium" Discord Redirect URL** (defaults to `https://discord.com/invite/DKRzMkHTkq`)
   - **Official Discord Invite** & **Official YouTube URL**

---

## Step 4: Cloudflare Pages Deployment

1. Connect your repository in **Cloudflare Dashboard → Workers & Pages → Create → Pages**.
2. Configure build settings:
   - **Framework preset:** `Vite`
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
3. Add **Environment variables (Production & Preview)**:

   **Public Client Variables:**
   - `VITE_SUPABASE_URL` = your Supabase URL
   - `VITE_SUPABASE_ANON_KEY` = your Supabase anon key
   - `VITE_DISCORD_URL` = `https://discord.com/invite/DKRzMkHTkq`
   - `VITE_ENABLE_LIVE_PROMO` = `false` (flip to `true` after adding keys)
   - `VITE_ENABLE_LIVE_LOCKER` = `false` (flip to `true` after testing locker URL)

   **Server-Side Secrets (Cloudflare Pages Secrets — NEVER prefix with `VITE_`):**
   - `GITHUB_TOKEN` = your fine-grained GitHub PAT
   - `GITHUB_OWNER` = GitHub user/org
   - `GITHUB_REPO` = GitHub media repo name
   - `SUPABASE_URL` = your Supabase URL
   - `SUPABASE_ANON_KEY` = your Supabase anon key

4. Deploy! Cloudflare Pages automatically serves:
   - `dist/` static SPA with native SPA fallback (no `404.html` or catch-all redirect needed)
   - `public/_redirects` for legacy Blogger `/p/*.html` 301 redirects
   - `functions/api/executors.ts` at `/api/executors` (WEAO live Roblox version & executor cache)
   - `functions/api/upload-image.ts` at `/api/upload-image` (authenticated creator/admin CDN uploads)

---

## Step 5: Custom Domain (`www.haxscripts.com`) & DNS

1. In Cloudflare Pages → **Custom domains**, click **Set up a custom domain**.
2. Enter `www.haxscripts.com` (and optionally `haxscripts.com` with a Cloudflare Page Rule / Redirect Rule 301 → `https://www.haxscripts.com`).
3. If your DNS is hosted on Cloudflare, Cloudflare automatically creates the proxied `CNAME` record pointing `www` → `<your-project>.pages.dev`.
4. Ensure **SSL/TLS encryption mode** is set to **Full (strict)** and **Always Use HTTPS** is enabled.
