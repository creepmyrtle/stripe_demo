<?php

use App\Http\Controllers\BillingController;
use App\Http\Controllers\CheckoutController;
use App\Http\Controllers\ProfileController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

// ── Public routes ─────────────────────────────────────────────────────────────

Route::get('/', function () {
    return Inertia::render('Welcome');
})->name('home');

Route::get('/pricing', function () {
    return Inertia::render('Pricing');
})->name('pricing');

// ── Authenticated routes ──────────────────────────────────────────────────────

Route::middleware(['auth', 'verified'])->group(function () {

    Route::get('/dashboard', [BillingController::class, 'dashboard'])->name('dashboard');

    // Billing & subscription management
    Route::get('/billing', [BillingController::class, 'index'])->name('billing');
    Route::get('/billing/success', [BillingController::class, 'success'])->name('billing.success');
    Route::get('/billing/cancel', [BillingController::class, 'cancel'])->name('billing.cancel');

    // POST to Stripe Customer Portal — requires a Stripe Customer to exist
    Route::post('/billing/portal', [BillingController::class, 'portal'])->name('billing.portal');

    // Stripe Checkout — POST /checkout/pro  or  POST /checkout/enterprise
    Route::post('/checkout/{plan}', [CheckoutController::class, 'create'])->name('checkout');

    // Profile (provided by Breeze)
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

// ── Stripe Webhook ────────────────────────────────────────────────────────────
//
// This route is intentionally excluded from CSRF verification (see bootstrap/app.php).
// Instead of a CSRF token, Cashier validates the webhook signature using
// STRIPE_WEBHOOK_SECRET from your .env — this is much more secure.
//
// Cashier's WebhookController automatically handles these events:
//   - checkout.session.completed      → activates the subscription
//   - customer.subscription.updated   → updates local subscription data
//   - customer.subscription.deleted   → marks subscription as cancelled
//   - invoice.payment_succeeded       → records successful payment
//   - invoice.payment_failed          → marks subscription as past_due
//
// See: https://laravel.com/docs/cashier-stripe#handling-stripe-webhooks
//
Route::post('/stripe/webhook', [\Laravel\Cashier\Http\Controllers\WebhookController::class, 'handleWebhook'])
    ->name('cashier.webhook');

require __DIR__.'/auth.php';
