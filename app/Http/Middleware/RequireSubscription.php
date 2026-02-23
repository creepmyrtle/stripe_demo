<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class RequireSubscription
{
    /**
     * Gate a route behind a required subscription plan.
     *
     * Usage examples:
     *
     *   // Require any active paid subscription:
     *   Route::middleware('subscribed')->group(function () { ... });
     *
     *   // Require specifically the 'pro' or 'enterprise' plan:
     *   Route::middleware('subscribed:pro,enterprise')->group(function () { ... });
     *
     *   // In a controller constructor:
     *   $this->middleware('subscribed:enterprise');
     *
     * @param string ...$plans  Optional list of allowed plan names ('pro', 'enterprise').
     *                          If empty, any active subscription is accepted.
     */
    public function handle(Request $request, Closure $next, string ...$plans): Response
    {
        $user = $request->user();

        if (empty($plans)) {
            // No specific plan required — just check for any active subscription
            if (! $user?->subscribed('default')) {
                return redirect()->route('pricing')
                    ->with('message', 'A paid subscription is required to access this feature.');
            }
        } else {
            // Check whether the user is on one of the required plans
            if (! in_array($user?->currentPlan(), $plans, strict: true)) {
                return redirect()->route('billing')
                    ->with('message', 'Please upgrade your plan to access this feature.');
            }
        }

        return $next($request);
    }
}
