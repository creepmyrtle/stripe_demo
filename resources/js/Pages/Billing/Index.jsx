import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router } from '@inertiajs/react';

const PLAN_LABELS = {
    free: 'Free',
    pro: 'Pro — $12/mo',
    enterprise: 'Enterprise — $49/mo',
};

const STATUS_STYLES = {
    active: 'bg-green-100 text-green-700',
    trialing: 'bg-blue-100 text-blue-700',
    past_due: 'bg-red-100 text-red-700',
    canceled: 'bg-gray-100 text-gray-500',
    incomplete: 'bg-yellow-100 text-yellow-700',
};

export default function BillingIndex({ currentPlan, subscription }) {
    const isFree = currentPlan === 'free';

    function handlePortal(e) {
        e.preventDefault();
        // We use router.post so Inertia handles the CSRF token automatically.
        // The server returns a redirect to the Stripe Customer Portal URL.
        router.post(route('billing.portal'));
    }

    return (
        <AuthenticatedLayout
            header={<h2 className="text-xl font-semibold text-gray-800">Billing & Subscription</h2>}
        >
            <Head title="Billing — FlowBoard" />

            <div className="py-8">
                <div className="mx-auto max-w-3xl space-y-6 px-4 sm:px-6 lg:px-8">

                    {/* ── Current Plan Card ─────────────────────────────── */}
                    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                        <h3 className="text-base font-semibold text-gray-900">Current Plan</h3>

                        <div className="mt-4 flex items-center justify-between">
                            <div>
                                <p className="text-2xl font-bold text-gray-900">
                                    {PLAN_LABELS[currentPlan] ?? currentPlan}
                                </p>
                                {subscription && (
                                    <div className="mt-1 flex items-center gap-2">
                                        <span
                                            className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ${
                                                STATUS_STYLES[subscription.status] ?? 'bg-gray-100 text-gray-600'
                                            }`}
                                        >
                                            {subscription.status}
                                        </span>
                                        {subscription.onGracePeriod && (
                                            <span className="text-xs text-amber-600">
                                                Cancels on {subscription.endsAt}
                                            </span>
                                        )}
                                    </div>
                                )}
                            </div>

                            {!isFree && (
                                // "Manage Billing" opens Stripe's Customer Portal.
                                // The portal is hosted by Stripe and lets users view invoices,
                                // update payment method, or cancel their subscription.
                                <form onSubmit={handlePortal}>
                                    <button
                                        type="submit"
                                        className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                                    >
                                        Manage Billing
                                    </button>
                                </form>
                            )}
                        </div>

                        {isFree && (
                            <div className="mt-4 rounded-lg bg-indigo-50 p-4">
                                <p className="text-sm text-indigo-800">
                                    You're on the <strong>Free plan</strong>. Upgrade to Pro or Enterprise
                                    for unlimited projects and more.
                                </p>
                                <a
                                    href={route('pricing')}
                                    className="mt-2 inline-block text-sm font-medium text-indigo-600 hover:text-indigo-800"
                                >
                                    View upgrade options →
                                </a>
                            </div>
                        )}
                    </div>

                    {/* ── What's included card ──────────────────────────── */}
                    <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                        <h3 className="text-base font-semibold text-gray-900">What's included</h3>
                        <ul className="mt-4 space-y-2 text-sm text-gray-600">
                            {currentPlan === 'free' && (
                                <>
                                    <li className="flex items-center gap-2">✅ Up to 3 projects</li>
                                    <li className="flex items-center gap-2">✅ 1 team member</li>
                                    <li className="flex items-center gap-2">✅ Basic templates</li>
                                    <li className="flex items-center gap-2 text-gray-400">✗ Advanced features (Pro)</li>
                                </>
                            )}
                            {currentPlan === 'pro' && (
                                <>
                                    <li className="flex items-center gap-2">✅ Unlimited projects</li>
                                    <li className="flex items-center gap-2">✅ Up to 10 team members</li>
                                    <li className="flex items-center gap-2">✅ Advanced templates</li>
                                    <li className="flex items-center gap-2">✅ Priority support</li>
                                    <li className="flex items-center gap-2 text-gray-400">✗ Custom integrations (Enterprise)</li>
                                </>
                            )}
                            {currentPlan === 'enterprise' && (
                                <>
                                    <li className="flex items-center gap-2">✅ Everything in Pro</li>
                                    <li className="flex items-center gap-2">✅ Unlimited team members</li>
                                    <li className="flex items-center gap-2">✅ Custom integrations</li>
                                    <li className="flex items-center gap-2">✅ Dedicated account manager</li>
                                </>
                            )}
                        </ul>
                    </div>

                    {/* ── Invoices / Portal info ────────────────────────── */}
                    {!isFree && (
                        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                            <h3 className="text-base font-semibold text-gray-900">Invoices & Payment</h3>
                            <p className="mt-2 text-sm text-gray-500">
                                Your invoices and payment method are managed securely through the
                                Stripe Customer Portal.
                            </p>
                            <form onSubmit={handlePortal} className="mt-4">
                                <button
                                    type="submit"
                                    className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50"
                                >
                                    Open Billing Portal →
                                </button>
                            </form>
                        </div>
                    )}

                </div>
            </div>
        </AuthenticatedLayout>
    );
}
