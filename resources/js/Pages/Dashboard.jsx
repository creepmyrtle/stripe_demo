import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, usePage } from '@inertiajs/react';

// Dummy project data — represents a project management UI
const PROJECTS = [
    { id: 1, name: 'Q1 Roadmap', tasks: 12, done: 8, color: 'bg-violet-500' },
    { id: 2, name: 'Website Redesign', tasks: 20, done: 14, color: 'bg-blue-500' },
    { id: 3, name: 'Mobile App v2', tasks: 35, done: 10, color: 'bg-emerald-500' },
];

// Plan display config — labels and styles per tier
const PLAN_CONFIG = {
    free: {
        label: 'Free',
        badge: 'bg-gray-100 text-gray-700',
        description: 'You are on the free plan.',
    },
    pro: {
        label: 'Pro',
        badge: 'bg-indigo-100 text-indigo-700',
        description: 'Pro plan — full access to all features.',
    },
    enterprise: {
        label: 'Enterprise',
        badge: 'bg-violet-100 text-violet-700',
        description: 'Enterprise plan — unlimited everything.',
    },
};

function SubscriptionCard({ currentPlan, subscription }) {
    const config = PLAN_CONFIG[currentPlan] ?? PLAN_CONFIG.free;

    return (
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
            <div className="flex items-start justify-between">
                <div>
                    <p className="text-sm font-medium text-gray-500">Current Plan</p>
                    <div className="mt-1 flex items-center gap-2">
                        <h2 className="text-2xl font-bold text-gray-900">{config.label}</h2>
                        <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${config.badge}`}>
                            {subscription?.status ?? 'active'}
                        </span>
                    </div>
                    <p className="mt-1 text-sm text-gray-500">{config.description}</p>
                </div>
                <Link
                    href={route('billing')}
                    className="rounded-lg border border-gray-200 px-3 py-1.5 text-sm font-medium text-gray-600 hover:bg-gray-50"
                >
                    Manage Billing
                </Link>
            </div>

            {subscription?.onGracePeriod && (
                <div className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-700">
                    Your subscription is cancelled and will end on{' '}
                    <strong>{subscription.endsAt}</strong>.
                </div>
            )}
        </div>
    );
}

function ProjectCard({ project }) {
    const progress = Math.round((project.done / project.tasks) * 100);

    return (
        <div className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
            <div className="flex items-center gap-3">
                <div className={`h-3 w-3 rounded-full ${project.color}`} />
                <h3 className="font-semibold text-gray-800">{project.name}</h3>
            </div>
            <div className="mt-4">
                <div className="flex items-center justify-between text-xs text-gray-500">
                    <span>{project.done} / {project.tasks} tasks</span>
                    <span>{progress}%</span>
                </div>
                <div className="mt-1.5 h-1.5 w-full rounded-full bg-gray-100">
                    <div
                        className="h-1.5 rounded-full bg-indigo-500"
                        style={{ width: `${progress}%` }}
                    />
                </div>
            </div>
        </div>
    );
}

function UpgradeBanner({ targetPlan }) {
    return (
        <div className="flex items-center justify-between rounded-xl border border-indigo-100 bg-indigo-50 p-4">
            <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-100">
                    <svg className="h-4 w-4 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                </div>
                <p className="text-sm font-medium text-indigo-800">
                    Upgrade to {targetPlan} to unlock this feature
                </p>
            </div>
            <Link
                href={route('pricing')}
                className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
            >
                Upgrade
            </Link>
        </div>
    );
}

export default function Dashboard({ currentPlan, subscription }) {
    const { auth } = usePage().props;
    const isPro = currentPlan === 'pro' || currentPlan === 'enterprise';
    const isEnterprise = currentPlan === 'enterprise';

    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold text-gray-800">Dashboard</h2>
            }
        >
            <Head title="Dashboard" />

            <div className="py-8">
                <div className="mx-auto max-w-7xl space-y-6 px-4 sm:px-6 lg:px-8">

                    {/* Welcome message */}
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900">
                            Welcome back, {auth.user.name} 👋
                        </h1>
                        <p className="mt-1 text-gray-500">Here's what's happening with your projects today.</p>
                    </div>

                    {/* Subscription status card */}
                    <SubscriptionCard currentPlan={currentPlan} subscription={subscription} />

                    {/* ── Projects section ─────────────────────────────── */}
                    <div>
                        <div className="mb-4 flex items-center justify-between">
                            <h2 className="text-lg font-semibold text-gray-900">Your Projects</h2>
                            {isPro ? (
                                <button className="rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-indigo-700">
                                    + New Project
                                </button>
                            ) : (
                                <span className="text-xs text-gray-400">3 project limit on Free plan</span>
                            )}
                        </div>
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {PROJECTS.map((project) => (
                                <ProjectCard key={project.id} project={project} />
                            ))}
                        </div>
                    </div>

                    {/* ── Team Members (Pro feature) ──────────────────── */}
                    <div>
                        <h2 className="mb-4 text-lg font-semibold text-gray-900">Team Members</h2>
                        {isPro ? (
                            <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                                <div className="flex items-center gap-3">
                                    <div className="flex -space-x-2">
                                        {['AB', 'CD', 'EF'].map((initials) => (
                                            <div
                                                key={initials}
                                                className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-white bg-indigo-100 text-xs font-bold text-indigo-600"
                                            >
                                                {initials}
                                            </div>
                                        ))}
                                    </div>
                                    <p className="text-sm text-gray-500">3 team members · 7 seats remaining</p>
                                </div>
                                <button className="mt-4 text-sm font-medium text-indigo-600 hover:text-indigo-800">
                                    + Invite a team member
                                </button>
                            </div>
                        ) : (
                            <UpgradeBanner targetPlan="Pro" />
                        )}
                    </div>

                    {/* ── Analytics (Pro feature) ─────────────────────── */}
                    <div>
                        <h2 className="mb-4 text-lg font-semibold text-gray-900">Analytics</h2>
                        {isPro ? (
                            <div className="grid gap-4 sm:grid-cols-3">
                                {[
                                    { label: 'Tasks Completed', value: '32', delta: '+4 this week' },
                                    { label: 'On-Time Delivery', value: '87%', delta: '+2% vs last month' },
                                    { label: 'Velocity', value: '24 pts', delta: 'Sprint average' },
                                ].map((stat) => (
                                    <div key={stat.label} className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm">
                                        <p className="text-sm text-gray-500">{stat.label}</p>
                                        <p className="mt-1 text-2xl font-bold text-gray-900">{stat.value}</p>
                                        <p className="mt-0.5 text-xs text-gray-400">{stat.delta}</p>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <UpgradeBanner targetPlan="Pro" />
                        )}
                    </div>

                    {/* ── Custom Integrations (Enterprise feature) ────── */}
                    <div>
                        <h2 className="mb-4 text-lg font-semibold text-gray-900">Custom Integrations</h2>
                        {isEnterprise ? (
                            <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm">
                                <p className="text-sm text-gray-500">
                                    Manage your custom webhook integrations and API connections.
                                </p>
                                <button className="mt-3 text-sm font-medium text-indigo-600 hover:text-indigo-800">
                                    Configure integrations →
                                </button>
                            </div>
                        ) : (
                            <UpgradeBanner targetPlan="Enterprise" />
                        )}
                    </div>

                </div>
            </div>
        </AuthenticatedLayout>
    );
}
