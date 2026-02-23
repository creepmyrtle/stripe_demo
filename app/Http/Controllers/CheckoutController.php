<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

class CheckoutController extends Controller
{
    /**
     * Create a Stripe Checkout Session and redirect the user to it.
     *
     * How Stripe Checkout works:
     * 1. We call newSubscription()->checkout() — Cashier asks Stripe to create
     *    a "Checkout Session" (a secure, time-limited hosted payment page).
     * 2. Cashier returns a redirect response pointing to Stripe's hosted page.
     * 3. The user fills in their card details on Stripe's page (we never see them).
     * 4. On success, Stripe redirects back to our success_url.
     * 5. Stripe also fires a webhook (checkout.session.completed) to confirm payment.
     *    Cashier listens for this and activates the subscription in our database.
     *
     * @param string $plan  'pro' or 'enterprise'
     */
    public function create(Request $request, string $plan)
    {
        // Reject any plan name we don't recognise — prevents probing for price IDs
        abort_unless(in_array($plan, ['pro', 'enterprise']), 404);

        // Look up the Stripe Price ID from config/stripe.php
        // Price IDs come from your Stripe Dashboard and look like: price_1Abc123...
        $priceId = config("stripe.prices.{$plan}");

        // 'default' is the subscription name — a single user can have multiple
        // named subscriptions (e.g. 'default', 'addon'), but we only use one here.
        return $request->user()
            ->newSubscription('default', $priceId)
            ->checkout([
                'success_url' => route('billing.success'),
                'cancel_url'  => route('billing.cancel'),
            ]);
    }
}
