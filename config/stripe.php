<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Stripe Price IDs
    |--------------------------------------------------------------------------
    |
    | Map your plan names to Stripe Price IDs. After creating products/prices
    | in your Stripe Dashboard (https://dashboard.stripe.com/products), paste
    | the Price IDs (they look like "price_1Abc123...") into your .env file.
    |
    | See STRIPE_SETUP.md for step-by-step instructions on creating these.
    |
    */
    'prices' => [
        'pro'        => env('STRIPE_PRICE_PRO_MONTHLY', 'price_pro_monthly_placeholder'),
        'enterprise' => env('STRIPE_PRICE_ENTERPRISE_MONTHLY', 'price_enterprise_monthly_placeholder'),
    ],

];
