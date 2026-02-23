import { Link, usePage } from '@inertiajs/react';

// Shared pricing tier data — also used on the /pricing page
export const PLANS = [
    {
        name: 'Free',
        price: '$0',
        period: '/mo',
        description: 'Perfect for getting started.',
        features: ['3 projects', '1 team member', 'Basic templates', 'Community support'],
        cta: 'Get Started Free',
        plan: null,         // null = no Stripe checkout needed
        highlighted: false,
    },
    {
        name: 'Pro',
        price: '$12',
        period: '/mo',
        description: 'For growing teams that need more.',
        features: [
            'Unlimited projects',
            '10 team members',
            'Advanced templates',
            'Priority support',
        ],
        cta: 'Start Pro',
        plan: 'pro',
        highlighted: true,  // visually emphasised as "most popular"
    },
    {
        name: 'Enterprise',
        price: '$49',
        period: '/mo',
        description: 'For organisations that need it all.',
        features: [
            'Everything in Pro',
            'Unlimited team members',
            'Custom integrations',
            'Dedicated account manager',
        ],
        cta: 'Start Enterprise',
        plan: 'enterprise',
        highlighted: false,
    },
];

const FEATURES = [
    {
        icon: '📋',
        title: 'Visual Project Boards',
        description: 'Drag-and-drop kanban boards that keep your whole team in sync.',
    },
    {
        icon: '⚡',
        title: 'Real-Time Collaboration',
        description: 'See updates from teammates instantly — no refreshing required.',
    },
    {
        icon: '📊',
        title: 'Progress Analytics',
        description: 'Built-in reports and dashboards to track velocity and spot bottlenecks.',
    },
    {
        icon: '🔗',
        title: 'Integrations',
        description: 'Connect with Slack, GitHub, Figma, and 50+ other tools you already use.',
    },
];

/**
 * A reusable pricing card used on both the landing page and /pricing.
 * When the user is logged in, paid-plan buttons POST to the checkout route.
 * When logged out, they link to /register.
 */
export function PricingCard({ plan, auth }) {
    return (
        <div
            className={`relative flex flex-col rounded-2xl p-8 ${
                plan.highlighted
                    ? 'bg-indigo-600 text-white shadow-xl ring-2 ring-indigo-600 scale-105'
                    : 'bg-white text-gray-900 shadow ring-1 ring-gray-200'
            }`}
        >
            {plan.highlighted && (
                <span className="absolute -top-4 left-1/2 -translate-x-1/2 rounded-full bg-amber-400 px-4 py-1 text-xs font-bold text-amber-900 uppercase tracking-wide">
                    Most Popular
                </span>
            )}
            <h3 className={`text-lg font-semibold ${plan.highlighted ? 'text-white' : 'text-gray-900'}`}>
                {plan.name}
            </h3>
            <p className={`mt-1 text-sm ${plan.highlighted ? 'text-indigo-200' : 'text-gray-500'}`}>
                {plan.description}
            </p>
            <div className="mt-4 flex items-end gap-1">
                <span className="text-4xl font-bold">{plan.price}</span>
                <span className={`pb-1 text-sm ${plan.highlighted ? 'text-indigo-200' : 'text-gray-500'}`}>
                    {plan.period}
                </span>
            </div>

            <ul className="mt-6 flex-1 space-y-3">
                {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm">
                        <svg
                            className={`h-4 w-4 shrink-0 ${plan.highlighted ? 'text-indigo-200' : 'text-indigo-500'}`}
                            fill="currentColor"
                            viewBox="0 0 20 20"
                        >
                            <path
                                fillRule="evenodd"
                                d="M16.707 5.293a1 1 0 010 1.414L8.414 15l-4.121-4.121a1 1 0 011.414-1.414L8.414 12.172l6.879-6.879a1 1 0 011.414 0z"
                                clipRule="evenodd"
                            />
                        </svg>
                        {f}
                    </li>
                ))}
            </ul>

            {/* CTA button */}
            {plan.plan === null ? (
                // Free plan — links to dashboard (if logged in) or register
                <Link
                    href={auth?.user ? route('dashboard') : route('register')}
                    className={`mt-8 block rounded-lg px-4 py-3 text-center text-sm font-semibold transition ${
                        plan.highlighted
                            ? 'bg-white text-indigo-600 hover:bg-indigo-50'
                            : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100'
                    }`}
                >
                    {auth?.user ? 'Go to Dashboard' : plan.cta}
                </Link>
            ) : auth?.user ? (
                // Paid plan, logged in — POST to Stripe Checkout
                // We use a plain HTML form because Inertia forms use XHR, but
                // Cashier's checkout() returns a redirect response to stripe.com,
                // which only works as a real browser navigation.
                <form action={route('checkout', { plan: plan.plan })} method="POST">
                    <input
                        type="hidden"
                        name="_token"
                        value={document.querySelector('meta[name="csrf-token"]')?.content}
                    />
                    <button
                        type="submit"
                        className={`mt-8 w-full rounded-lg px-4 py-3 text-sm font-semibold transition cursor-pointer ${
                            plan.highlighted
                                ? 'bg-white text-indigo-600 hover:bg-indigo-50'
                                : 'bg-indigo-600 text-white hover:bg-indigo-700'
                        }`}
                    >
                        {plan.cta}
                    </button>
                </form>
            ) : (
                // Paid plan, not logged in — link to register first
                <Link
                    href={route('register')}
                    className={`mt-8 block rounded-lg px-4 py-3 text-center text-sm font-semibold transition ${
                        plan.highlighted
                            ? 'bg-white text-indigo-600 hover:bg-indigo-50'
                            : 'bg-indigo-600 text-white hover:bg-indigo-700'
                    }`}
                >
                    {plan.cta}
                </Link>
            )}
        </div>
    );
}

export default function Welcome() {
    const { auth } = usePage().props;

    return (
        <div className="min-h-screen bg-white">
            {/* ── Navigation ─────────────────────────────────────────────── */}
            <nav className="sticky top-0 z-10 border-b border-gray-100 bg-white/80 backdrop-blur">
                <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
                    <Link href="/" className="flex items-center gap-2">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600">
                            <span className="text-sm font-bold text-white">F</span>
                        </div>
                        <span className="text-lg font-bold text-gray-900">FlowBoard</span>
                    </Link>
                    <div className="flex items-center gap-6">
                        <Link href="/pricing" className="text-sm text-gray-600 hover:text-gray-900">
                            Pricing
                        </Link>
                        {auth?.user ? (
                            <Link
                                href={route('dashboard')}
                                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                            >
                                Dashboard
                            </Link>
                        ) : (
                            <>
                                <Link href={route('login')} className="text-sm text-gray-600 hover:text-gray-900">
                                    Log in
                                </Link>
                                <Link
                                    href={route('register')}
                                    className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                                >
                                    Get Started Free
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            </nav>

            {/* ── Hero ───────────────────────────────────────────────────── */}
            <section className="mx-auto max-w-7xl px-6 pb-24 pt-20 text-center">
                <span className="inline-block rounded-full bg-indigo-50 px-4 py-1.5 text-xs font-semibold uppercase tracking-wide text-indigo-700">
                    Project Management Reimagined
                </span>
                <h1 className="mt-6 text-5xl font-extrabold tracking-tight text-gray-900 sm:text-6xl">
                    Ship projects faster,
                    <br />
                    <span className="text-indigo-600">together</span>
                </h1>
                <p className="mx-auto mt-6 max-w-2xl text-lg text-gray-600">
                    FlowBoard gives your team a single place to plan, track, and deliver work —
                    without the chaos of spreadsheets and status meetings.
                </p>
                <div className="mt-10 flex items-center justify-center gap-4">
                    <Link
                        href={auth?.user ? route('dashboard') : route('register')}
                        className="rounded-xl bg-indigo-600 px-8 py-3.5 text-base font-semibold text-white shadow-lg hover:bg-indigo-700"
                    >
                        {auth?.user ? 'Go to Dashboard' : 'Get Started Free'}
                    </Link>
                    <Link
                        href="/pricing"
                        className="rounded-xl border border-gray-300 px-8 py-3.5 text-base font-semibold text-gray-700 hover:bg-gray-50"
                    >
                        See Pricing
                    </Link>
                </div>
                <p className="mt-4 text-sm text-gray-400">No credit card required · Free plan available</p>
            </section>

            {/* ── Features ───────────────────────────────────────────────── */}
            <section className="bg-gray-50 py-24">
                <div className="mx-auto max-w-7xl px-6">
                    <div className="text-center">
                        <h2 className="text-3xl font-bold text-gray-900">Everything your team needs</h2>
                        <p className="mt-3 text-gray-500">Powerful features, zero learning curve.</p>
                    </div>
                    <div className="mt-16 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
                        {FEATURES.map((f) => (
                            <div key={f.title} className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-gray-100">
                                <div className="text-3xl">{f.icon}</div>
                                <h3 className="mt-4 font-semibold text-gray-900">{f.title}</h3>
                                <p className="mt-2 text-sm text-gray-500">{f.description}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* ── Pricing preview ────────────────────────────────────────── */}
            <section className="py-24">
                <div className="mx-auto max-w-7xl px-6">
                    <div className="text-center">
                        <h2 className="text-3xl font-bold text-gray-900">Simple, transparent pricing</h2>
                        <p className="mt-3 text-gray-500">Start free. Upgrade when you're ready.</p>
                    </div>
                    <div className="mx-auto mt-16 grid max-w-5xl items-end gap-8 lg:grid-cols-3">
                        {PLANS.map((plan) => (
                            <PricingCard key={plan.name} plan={plan} auth={auth} />
                        ))}
                    </div>
                </div>
            </section>

            {/* ── Footer ─────────────────────────────────────────────────── */}
            <footer className="border-t border-gray-100 bg-gray-50">
                <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-8">
                    <div className="flex items-center gap-2">
                        <div className="flex h-6 w-6 items-center justify-center rounded bg-indigo-600">
                            <span className="text-xs font-bold text-white">F</span>
                        </div>
                        <span className="text-sm font-semibold text-gray-700">FlowBoard</span>
                    </div>
                    <p className="text-xs text-gray-400">© 2025 FlowBoard. A demo SaaS application.</p>
                    <nav className="flex gap-6 text-xs text-gray-400">
                        <Link href="/pricing" className="hover:text-gray-600">Pricing</Link>
                        <Link href={route('login')} className="hover:text-gray-600">Log in</Link>
                        <Link href={route('register')} className="hover:text-gray-600">Register</Link>
                    </nav>
                </div>
            </footer>
        </div>
    );
}
