import { Head, Link } from '@inertiajs/react';

const PLAN_DETAILS = {
    pro: {
        label: 'Pro',
        color: 'text-indigo-600',
        icon: '⚡',
        perks: ['Unlimited projects', '10 team members', 'Advanced templates', 'Priority support'],
    },
    enterprise: {
        label: 'Enterprise',
        color: 'text-violet-600',
        icon: '🚀',
        perks: ['Everything in Pro', 'Unlimited team members', 'Custom integrations', 'Dedicated account manager'],
    },
};

export default function BillingSuccess({ currentPlan }) {
    // currentPlan may still be 'free' here if the webhook hasn't fired yet — that's normal.
    // We show a success message regardless; the dashboard will update once Stripe confirms.
    const plan = PLAN_DETAILS[currentPlan];

    return (
        <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
            <Head title="Subscription Activated — FlowBoard" />

            <div className="w-full max-w-md rounded-2xl bg-white p-10 text-center shadow-lg ring-1 ring-gray-100">
                {/* Success icon */}
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
                    <svg className="h-8 w-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                </div>

                <h1 className="mt-6 text-2xl font-extrabold text-gray-900">
                    You're all set!
                </h1>

                {plan ? (
                    <p className="mt-2 text-gray-500">
                        Your{' '}
                        <span className={`font-semibold ${plan.color}`}>
                            {plan.icon} {plan.label} plan
                        </span>{' '}
                        is now active.
                    </p>
                ) : (
                    <p className="mt-2 text-gray-500">
                        Your subscription is being activated. It may take a moment to reflect.
                    </p>
                )}

                {/*
                 * A note on timing: Stripe sends a webhook after the user pays.
                 * Cashier processes that webhook and activates the subscription in our DB.
                 * This can take a few seconds. The success page is shown immediately by Stripe's
                 * redirect — before the webhook arrives. So the dashboard may briefly still show
                 * "Free" until the webhook is processed. This is expected behaviour.
                 */}
                <p className="mt-4 text-xs text-gray-400">
                    Note: It may take a few moments for your plan to fully activate in the dashboard.
                </p>

                {plan && (
                    <ul className="mx-auto mt-6 max-w-xs space-y-2 text-left text-sm text-gray-600">
                        {plan.perks.map((perk) => (
                            <li key={perk} className="flex items-center gap-2">
                                <svg className="h-4 w-4 shrink-0 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414L8.414 15l-4.121-4.121a1 1 0 011.414-1.414L8.414 12.172l6.879-6.879a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                                {perk}
                            </li>
                        ))}
                    </ul>
                )}

                <div className="mt-8 flex flex-col gap-3">
                    <Link
                        href={route('dashboard')}
                        className="rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
                    >
                        Go to Dashboard
                    </Link>
                    <Link
                        href={route('billing')}
                        className="text-sm text-gray-400 hover:text-gray-600"
                    >
                        Manage billing
                    </Link>
                </div>
            </div>
        </div>
    );
}
