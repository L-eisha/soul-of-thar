# The Soul of Thar: website + booking backend

Next.js 14 app. The 3D landing page (`public/home.html`) is served at `/`.
Backend: booking engine, Razorpay payments, email, admin dashboard, photo uploads.

## Run on your computer (no accounts needed)
    npm install
    npm run dev          # http://localhost:3000
- Uses a built-in local database in `.data/`, and **demo payments** (no real money).
- Admin: http://localhost:3000/admin , password `admin123` (dev only).
- Pages: `/book` (booking portal), `/booking/REF`, `/pay` (make a payment), `/admin`.

## Go live (Vercel)
1. Push this folder to GitHub, then import it in Vercel.
2. **Database:** in Vercel > Storage, add **Neon Postgres** (free). It sets `DATABASE_URL`. Tables are created automatically.
3. **Environment variables** (Vercel > Settings > Environment Variables), see `.env.example`:
   `ADMIN_PASSWORD`, `AUTH_SECRET` (long random text), `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`,
   `RAZORPAY_WEBHOOK_SECRET`, `RESEND_API_KEY`, `MAIL_FROM`, `ADMIN_EMAIL`, optional `TAX_PERCENT`.
4. **Razorpay:** start with **Test mode** keys. Dashboard > Webhooks > add
   `https://YOUR-DOMAIN/api/payments/webhook`, events `payment.captured` and `order.paid`, and paste the same secret as `RAZORPAY_WEBHOOK_SECRET`.
   Switch to Live keys after your KYC is approved.
5. **Email:** create a Resend account, verify your domain, set `MAIL_FROM` to an address on it.
6. Deploy, then Settings > Domains to attach your domain.
7. Open `/admin`, sign in, set the real **suite count and rates** (the 6 and 4 suites and the rates of 12,000 and 18,000 are placeholders).

## How booking works
- Guest picks dates and suite. The price is calculated on the server, never trusted from the browser.
- Booking holds the suite for `HOLD_MINUTES` (15) while the guest pays. Double-booking is prevented in the database.
- Payment is verified by signature, and also by webhook if the guest closes the browser.
- If a payment arrives after the hold expired: dates are re-taken if free, otherwise the booking is flagged **needs refund**, and you are emailed.
- Refunds are done in the Razorpay dashboard, then click **Mark refunded** in admin.
- Cancelling in admin frees the dates immediately.

## Photos
Admin > Gallery > upload (JPG/PNG/WebP, up to 4 MB). Download your Google Drive folder, unzip, select the photos.
Photos are served from `/api/images/ID`. (Showing them on the landing page/gallery is the next step.)

## Tests
    npm run build
    DEMO_PAYMENTS=true ALLOW_LOCAL_DB=1 HOLD_MINUTES=0.05 INSECURE_COOKIE=1 ADMIN_PASSWORD=admin123 AUTH_SECRET=x RAZORPAY_WEBHOOK_SECRET=whsec npx next start -p 3100
    BASE=http://localhost:3100 npm test      # 42 checks incl. a 5-way double-booking race

## Not included yet
Rate limiting on public forms (add Vercel Firewall or Upstash), per-date pricing/seasons, guest self-cancellation, GST invoices, careers form, Terms/Privacy pages.
