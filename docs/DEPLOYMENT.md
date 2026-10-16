# TravelTales — Deployment & Production Guide

This guide explains how TravelTales is configured for production, how single-page app (SPA) client-side routing is handled, and how to deploy the project to **Vercel** step-by-step.

---

## 1. Production Architecture Overview

TravelTales is built as a static Single Page Application (SPA) using React and Vite. When built via `npm run build`, Vite produces static assets (`HTML`, `CSS`, and bundled `JavaScript`) in the `dist/` directory.

### Client-Side Routing Rewrite (`vercel.json`)
Because TravelTales uses `react-router-dom` with deep browser history routes (e.g. `/planner`, `/destinations`, `/map`, `/saved`, `/booking`), refreshing the page on a sub-route on a static web server would normally trigger a `404 Not Found` error.

To solve this, the root `vercel.json` configures a server-side rewrite that redirects all inbound paths back to `index.html`:

```json
{
  "rewrites": [
    {
      "source": "/(.*)",
      "destination": "/index.html"
    }
  ]
}
```

---

## 2. Environment Variables & Security Rules

### Rules for Frontend Environment Variables
1. **Public by Design:** Any environment variable prefixed with `VITE_` (e.g. `VITE_PUBLIC_API_URL`) is embedded directly into the browser bundle during build time. Anyone who opens developer tools can read it.
2. **Never Put Secrets in Frontend Code:** Never store database passwords, payment gateway private secrets (such as Razorpay Key Secret), or private API tokens in `.env` files or frontend code.
3. **Current Prototype Needs Zero Secrets:** The TravelTales frontend prototype operates entirely with client-side state (`localStorage`) and public OpenStreetMap tiles. It requires no secret environment keys to run.

---

## 3. Backend Deployment Requirements (For Future Commercial Expansion)

As documented in [`docs/PAYMENTS.md`](file:///c:/Users/desde/Desktop/TravelTales/docs/PAYMENTS.md) and [`docs/LIMITATIONS.md`](file:///c:/Users/desde/Desktop/TravelTales/docs/LIMITATIONS.md), transforming TravelTales into a commercial travel booking engine requires:
- **Serverless API Routes:** (e.g., Vercel `/api/create-order` and `/api/verify-payment`) running in Node.js.
- **Server-Side Environment Variables:** Securely storing `RAZORPAY_KEY_SECRET` in the Vercel Project Settings > Environment Variables dashboard (without the `VITE_` prefix).
- **Relational Database:** To persist verified reservations, user profiles, and audit trails.

---

## 4. Step-by-Step Vercel Deployment Instructions

Follow either of the two standard deployment paths:

### Method A: Connect via GitHub (Recommended for Beginners)

1. **Initialize Git Repository (if not already done):**
   ```bash
   git init
   git add .
   git commit -m "feat: complete TravelTales Hackathon Problem A9 prototype"
   ```
2. **Push to your GitHub account:**
   - Create a new public or private repository on [GitHub](https://github.com).
   - Link and push your local branch:
     ```bash
     git remote add origin https://github.com/<your-username>/TravelTales.git
     git branch -M main
     git push -u origin main
     ```
3. **Import to Vercel:**
   - Navigate to [https://vercel.com](https://vercel.com) and log in.
   - Click **"Add New..."** > **"Project"**.
   - Select your `TravelTales` GitHub repository and click **"Import"**.
   - Vercel automatically detects the Vite framework:
     - **Framework Preset:** `Vite`
     - **Build Command:** `npm run build`
     - **Output Directory:** `dist`
     - **Install Command:** `npm install`
   - Click **"Deploy"**.
4. **Live Verification:** Once the build completes (~45 seconds), Vercel will provide your live URL (e.g. `https://traveltales-xxxx.vercel.app`).

---

### Method B: Deploy Using the Vercel CLI

1. **Install Vercel CLI globally:**
   ```bash
   npm install -g vercel
   ```
2. **Authenticate with Vercel:**
   ```bash
   vercel login
   ```
   *(Follow the terminal instructions to verify your email or GitHub authentication).*
3. **Deploy Preview:**
   ```bash
   vercel
   ```
   *(Accept the default settings by pressing Enter).*
4. **Deploy Production:**
   ```bash
   vercel --prod
   ```
   *(The production URL will be output directly to the terminal).*

---

## 5. Post-Deployment Verification Checklist

Once deployed to a live URL, verify the following:
- [ ] Landing page loads with all images, logo, and typography.
- [ ] Direct deep link refresh test: open `https://<your-app>.vercel.app/planner` and press browser refresh (verify it does not 404).
- [ ] OpenStreetMap renders pins correctly and tiles load without CORS errors.
- [ ] Add an item to the itinerary and refresh (verify localStorage preserves data).
- [ ] Trigger export (Markdown and Print to PDF) on the live site.
- [ ] Test mobile responsiveness in DevTools device mode.
