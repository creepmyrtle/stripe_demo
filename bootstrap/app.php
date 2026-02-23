<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->web(append: [
            \App\Http\Middleware\HandleInertiaRequests::class,
            \Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets::class,
        ]);

        // Exclude the Stripe webhook from CSRF verification.
        // Stripe can't send a CSRF token — instead Cashier verifies the
        // request using the webhook signature (STRIPE_WEBHOOK_SECRET).
        $middleware->validateCsrfTokens(except: [
            'stripe/webhook',
        ]);

        // Register the 'subscribed' middleware alias so routes can use:
        //   Route::middleware('subscribed')             — any paid plan
        //   Route::middleware('subscribed:pro')         — pro or higher
        //   Route::middleware('subscribed:enterprise')  — enterprise only
        $middleware->alias([
            'subscribed' => \App\Http\Middleware\RequireSubscription::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        //
    })->create();
