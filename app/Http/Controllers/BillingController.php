<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;

class BillingController extends Controller
{
    /**
     * Dashboard page — shows plan-gated content and subscription status.
     */
    public function dashboard(Request $request)
    {
        $user = $request->user();

        return Inertia::render('Dashboard', [
            'currentPlan'  => $user->currentPlan(),
            'subscription' => $this->subscriptionData($user),
        ]);
    }

    /**
     * Billing management page — lets users see their subscription details
     * and access the Stripe Customer Portal.
     */
    public function index(Request $request)
    {
        $user = $request->user();

        return Inertia::render('Billing/Index', [
            'currentPlan'  => $user->currentPlan(),
            'subscription' => $this->subscriptionData($user),
        ]);
    }

    /**
     * Redirect the user to the Stripe Customer Portal.
     *
     * The portal (hosted by Stripe) lets users:
     *   - View and download invoices
     *   - Update their payment method
     *   - Cancel or change their subscription
     *
     * We pass a return URL so Stripe knows where to send them afterward.
     */
    public function portal(Request $request)
    {
        return $request->user()->redirectToBillingPortal(route('billing'));
    }

    /**
     * Stripe redirects here after a successful checkout.
     *
     * Note: At this exact moment the subscription may not yet be "active" in
     * our database — the webhook (checkout.session.completed) hasn't fired yet.
     * That's normal. The success page just thanks the user; the webhook will
     * update the subscription status asynchronously.
     */
    public function success(Request $request)
    {
        return Inertia::render('Billing/Success', [
            'currentPlan' => $request->user()->currentPlan(),
        ]);
    }

    /**
     * Stripe redirects here if the user closes the checkout without paying.
     */
    public function cancel()
    {
        return Inertia::render('Billing/Cancel');
    }

    /**
     * Build the subscription data array from local Cashier data (no API call).
     * Cashier syncs subscription status via webhooks, so this data is always fresh.
     */
    private function subscriptionData($user): ?array
    {
        $subscription = $user->subscription('default');

        if (! $subscription) {
            return null;
        }

        return [
            // stripe_status is synced locally by Cashier webhooks:
            // 'active', 'trialing', 'past_due', 'canceled', 'incomplete', etc.
            'status'   => $subscription->stripe_status,
            // ends_at is set when a subscription is cancelled but still within
            // its paid period (i.e. it will remain active until this date).
            'endsAt'   => $subscription->ends_at?->toDateString(),
            'canceled' => $subscription->canceled(),
            'onGracePeriod' => $subscription->onGracePeriod(),
        ];
    }
}
