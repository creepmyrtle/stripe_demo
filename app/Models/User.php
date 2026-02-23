<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Laravel\Cashier\Billable;

class User extends Authenticatable
{
    /** @use HasFactory<\Database\Factories\UserFactory> */
    use HasFactory, Notifiable, Billable;
    // ↑ The Billable trait (from Laravel Cashier) adds all subscription methods to the User:
    //   $user->subscribed('default')       — is the user on an active paid subscription?
    //   $user->subscription('default')     — get the Subscription model
    //   $user->newSubscription()->checkout() — start a Stripe Checkout session
    //   $user->billingPortalUrl()          — URL to Stripe's Customer Portal
    //   $user->createOrGetStripeCustomer() — ensure a Stripe Customer exists for this user

    protected $fillable = [
        'name',
        'email',
        'password',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    /**
     * Returns the user's current plan tier: 'free', 'pro', or 'enterprise'.
     *
     * We compare the active subscription's Stripe Price ID against the
     * configured Price IDs in config/stripe.php.
     */
    public function currentPlan(): string
    {
        if (! $this->subscribed('default')) {
            return 'free';
        }

        $priceId = $this->subscription('default')->stripe_price;

        return match (true) {
            $priceId === config('stripe.prices.enterprise') => 'enterprise',
            $priceId === config('stripe.prices.pro')        => 'pro',
            default                                          => 'free',
        };
    }
}
