import { Head, usePage } from '@inertiajs/react';
import { PricingCard, PLANS } from './Welcome';
import { Link } from '@inertiajs/react';

export default function Pricing() {
    const { auth } = usePage().props;

    return (
        <div className="min-h-screen bg-white">
            <Head title="Pricing — FlowBoard" />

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
                        <Link href="/pricing" className="text-sm font-medium text-indigo-600">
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

            {/* ── Page header ────────────────────────────────────────────── */}
            <section className="bg-gray-50 py-16 text-center">
                <h1 className="text-4xl font-extrabold text-gray-900">Choose your plan</h1>
                <p className="mx-auto mt-4 max-w-xl text-lg text-gray-500">
                    Start for free, no credit card required. Upgrade anytime as your team grows.
                </p>
            </section>

            {/* ── Pricing cards ───────────────────────────────────────────── */}
            <section className="py-16">
                <div className="mx-auto max-w-7xl px-6">
                    <div className="mx-auto grid max-w-5xl items-end gap-8 lg:grid-cols-3">
                        {PLANS.map((plan) => (
                            <PricingCard key={plan.name} plan={plan} auth={auth} />
                        ))}
                    </div>
                </div>
            </section>

            {/* ── FAQ strip ──────────────────────────────────────────────── */}
            <section className="border-t border-gray-100 bg-gray-50 py-16">
                <div className="mx-auto max-w-3xl px-6">
                    <h2 className="mb-8 text-center text-2xl font-bold text-gray-900">
                        Frequently asked questions
                    </h2>
                    <dl className="space-y-6">
                        {[
                            {
                                q: 'Can I cancel anytime?',
                                a: 'Yes. You can cancel your subscription at any time from the billing portal. You will keep access until the end of your billing period.',
                            },
                            {
                                q: 'What payment methods do you accept?',
                                a: 'We accept all major credit and debit cards via Stripe. No bank transfers or invoicing for self-serve plans.',
                            },
                            {
                                q: 'Is there a free trial?',
                                a: 'The Free plan is free forever. Paid plans do not include a trial period, but you can start on Free and upgrade when you\'re ready.',
                            },
                            {
                                q: 'What happens to my data if I downgrade?',
                                a: 'Your data is safe. If you exceed the Free plan limits (e.g. more than 3 projects), you will be asked to upgrade before creating new ones — existing projects stay intact.',
                            },
                        ].map(({ q, a }) => (
                            <div key={q} className="rounded-xl bg-white p-6 shadow-sm ring-1 ring-gray-100">
                                <dt className="font-semibold text-gray-900">{q}</dt>
                                <dd className="mt-2 text-sm text-gray-500">{a}</dd>
                            </div>
                        ))}
                    </dl>
                </div>
            </section>

            {/* ── Footer ─────────────────────────────────────────────────── */}
            <footer className="border-t border-gray-100">
                <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-8">
                    <p className="text-xs text-gray-400">© 2025 FlowBoard. A demo SaaS application.</p>
                    <nav className="flex gap-6 text-xs text-gray-400">
                        <Link href="/" className="hover:text-gray-600">Home</Link>
                        <Link href={route('login')} className="hover:text-gray-600">Log in</Link>
                        <Link href={route('register')} className="hover:text-gray-600">Register</Link>
                    </nav>
                </div>
            </footer>
        </div>
    );
}
