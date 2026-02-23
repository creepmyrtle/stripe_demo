# Stripe Setup Guide — FlowBoard

This guide walks you through connecting FlowBoard to Stripe so real payments work.
Follow the steps in order.

---

## Prerequisites

- A **Stripe account** — sign up free at https://stripe.com
- The **Stripe CLI** (for local webhook testing) — install from https://stripe.com/docs/stripe-cli
- PHP 8.3+ and Composer installed
- Node.js + npm installed

---

## Step 1 — Get your Stripe API keys

1. Log in to the [Stripe Dashboard](https://dashboard.stripe.com)
2. Click **Developers** → **API keys** in the left sidebar
3. You'll see two keys for test mode:
   - **Publishable key** — starts with `pk_test_...` (safe to expose in frontend code)
   - **Secret key** — starts with `sk_test_...` (**never** expose this; server-side only)
4. Copy both keys into your `.env` file:

```env
STRIPE_KEY=pk_test_...         # Your publishable key
STRIPE_SECRET=sk_test_...      # Your secret key
```

> **Test vs Live mode**: The Stripe Dashboard has a toggle in the top-left.
> Use **test mode** during development (keys start with `pk_test_` / `sk_test_`).
> Switch to **live mode** when going to production (keys start with `pk_live_` / `sk_live_`).

---

## Step 2 — Create Products and Prices in Stripe

Stripe's model: a **Product** represents what you're selling (e.g. "Pro Plan").
A **Price** represents how it's billed (e.g. "$12/month recurring").

### Create the Pro plan

1. Go to **Products** in the Stripe Dashboard
2. Click **+ Add product**
3. Fill in:
   - **Name**: `FlowBoard Pro`
   - **Description**: `Unlimited projects, 10 team members, priority support`
4. Under **Pricing**, select:
   - **Recurring** (not one-time)
   - **Price**: `12.00`
   - **Currency**: `USD`
   - **Billing period**: `Monthly`
5. Click **Save product**
6. You'll be taken to the product page. Under **Pricing**, copy the **Price ID** — it looks like `price_1Abc123XYZ...`
7. Add it to your `.env`:
   ```env
   STRIPE_PRICE_PRO_MONTHLY=price_1Abc123XYZ...
   ```

### Create the Enterprise plan

Repeat the same steps for Enterprise:
- **Name**: `FlowBoard Enterprise`
- **Price**: `$49.00 / month`
- Copy its Price ID to `.env`:
  ```env
  STRIPE_PRICE_ENTERPRISE_MONTHLY=price_1Def456XYZ...
  ```

---

## Step 3 — Run the migrations

Cashier adds Stripe-specific columns to the `users` table and creates `subscriptions`
and `subscription_items` tables. Run:

```bash
php artisan migrate
```

These tables store subscription state locally so you don't need to call the Stripe API
on every page load. The webhook (Step 4) keeps them in sync.

---

## Step 4 — Set up the Stripe webhook (local development)

Webhooks are HTTP callbacks that Stripe sends to your server when events happen
(e.g. payment succeeded, subscription cancelled). Without them, your database won't
know when a user has actually paid.

### For local development with the Stripe CLI:

1. Install the Stripe CLI: https://stripe.com/docs/stripe-cli#install
2. Log in: `stripe login`
3. Start forwarding webhooks to your local server:
   ```bash
   stripe listen --forward-to http://localhost:8000/stripe/webhook
   ```
4. The CLI will print a webhook signing secret starting with `whsec_`. Copy it to `.env`:
   ```env
   STRIPE_WEBHOOK_SECRET=whsec_...
   ```
5. Leave this terminal running while you test — it proxies Stripe's events to your local app.

### Minimum events to subscribe to

When you set up webhooks in the Stripe Dashboard (for production), subscribe to at least:

| Event | Purpose |
|---|---|
| `checkout.session.completed` | Activates the subscription after payment |
| `customer.subscription.updated` | Syncs plan changes (upgrades/downgrades) |
| `customer.subscription.deleted` | Marks subscription as cancelled |
| `invoice.payment_succeeded` | Records successful renewal payments |
| `invoice.payment_failed` | Marks subscription as `past_due` |

Cashier handles all of these automatically once they arrive.

### For production webhooks:

1. Go to **Developers** → **Webhooks** in the Stripe Dashboard
2. Click **+ Add endpoint**
3. Set the URL to: `https://yourdomain.com/stripe/webhook`
4. Select the events listed above
5. Copy the **Signing secret** (starts with `whsec_`) into your production `.env`

---

## Step 5 — Enable Stripe Customer Portal (for billing management)

The "Manage Billing" button redirects users to a Stripe-hosted page where they can
update their payment method, view invoices, or cancel.

1. Go to **Settings** → **Customer Portal** in the Stripe Dashboard
2. Click **Activate** (or customise it to your liking)
3. No code changes needed — Cashier's `redirectToBillingPortal()` method handles it.

---

## Architecture Overview

```
Browser                Laravel App              Stripe
  |                        |                       |
  |  POST /checkout/pro    |                       |
  |----------------------->|                       |
  |                        |  Create Checkout      |
  |                        |  Session via API      |
  |                        |---------------------->|
  |                        |<----------------------|
  |  Redirect to           |  Session URL          |
  |  Stripe-hosted page    |                       |
  |<-----------------------|                       |
  |                                                |
  |  User fills in card details on Stripe's page  |
  |                                                |
  |  On success, Stripe redirects to /billing/success
  |  AND fires checkout.session.completed webhook  |
  |                        |<------ webhook -------|
  |                        |  Cashier activates    |
  |                        |  subscription in DB   |
```

**Key point**: The `/billing/success` redirect and the webhook are independent.
The redirect happens immediately after the user pays. The webhook arrives seconds later
and actually activates the subscription in your database. This is why the success page
says "it may take a moment" — this is normal Stripe behaviour.

---

## Testing the full flow

Use Stripe's test card numbers — they never charge a real card:

| Card number | Scenario |
|---|---|
| `4242 4242 4242 4242` | Successful payment |
| `4000 0000 0000 9995` | Card declined (insufficient funds) |
| `4000 0025 0000 3155` | Requires 3D Secure authentication |

- Use any future expiry date (e.g. `12/34`) and any 3-digit CVC.

### Recommended test sequence:

1. Register a new account → should land on dashboard as Free user
2. Click **Upgrade** → redirected to Pricing page
3. Click **Start Pro** → redirected to Stripe Checkout (test mode)
4. Fill in `4242 4242 4242 4242`, any expiry/CVC, any email
5. Complete checkout → redirected to `/billing/success`
6. Dashboard should show **Pro** plan (may take a few seconds for the webhook)
7. Go to **Billing** → click **Manage Billing** → Stripe Customer Portal opens
8. Cancel subscription → status changes to `canceled` (or `on grace period`)
9. Check that the webhook events arrived in the Stripe CLI terminal

---

## Common Issues & Troubleshooting

### "No application encryption key has been specified"
Run: `php artisan key:generate`

### Checkout redirects to an error page
- Double-check your `STRIPE_KEY` and `STRIPE_SECRET` in `.env`
- Make sure the Price IDs in `.env` match real prices in your Stripe Dashboard
- Ensure you're using **test mode** keys with **test mode** Price IDs (they must match)

### Webhook signature verification fails (500 error)
- Make sure `STRIPE_WEBHOOK_SECRET` in `.env` matches what the Stripe CLI printed
- The `/stripe/webhook` route must be excluded from CSRF — check `bootstrap/app.php`
- Don't modify the raw request body before it reaches Cashier's controller

### Dashboard still shows "Free" after successful payment
- The webhook hasn't been processed yet — wait a few seconds and refresh
- Check that `stripe listen --forward-to` is running and forwarding to the right URL
- Check Laravel logs: `tail -f storage/logs/laravel.log`

### "No such customer" error from Stripe
- The user doesn't have a Stripe Customer record yet
- This is created automatically on the first checkout — it shouldn't happen in normal flow
- If testing, try: `$user->createAsStripeCustomer()` in Tinker

---

## Going to Production Checklist

- [ ] Switch `.env` to live Stripe keys (`pk_live_...` / `sk_live_...`)
- [ ] Create real Products and Prices in Stripe **live mode** (not test mode)
- [ ] Update `STRIPE_PRICE_PRO_MONTHLY` and `STRIPE_PRICE_ENTERPRISE_MONTHLY` with live Price IDs
- [ ] Set up a webhook endpoint in Stripe Dashboard pointing to your live domain
- [ ] Set `STRIPE_WEBHOOK_SECRET` to the live webhook signing secret
- [ ] Set `APP_ENV=production` and `APP_DEBUG=false`
- [ ] Set `APP_URL` to your real domain
- [ ] Enable HTTPS (required for live Stripe webhooks)
- [ ] Enable the Stripe Customer Portal in live mode (separate from test mode settings)
- [ ] Test the full checkout flow with a real card for $0.50 (then refund it)
