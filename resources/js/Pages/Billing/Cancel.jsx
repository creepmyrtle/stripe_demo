import { Head, Link } from '@inertiajs/react';

export default function BillingCancel() {
    return (
        <div className="flex min-h-screen items-center justify-center bg-gray-50 px-4">
            <Head title="Checkout Cancelled — FlowBoard" />

            <div className="w-full max-w-md rounded-2xl bg-white p-10 text-center shadow-lg ring-1 ring-gray-100">
                {/* Info icon */}
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-gray-100">
                    <svg className="h-8 w-8 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                </div>

                <h1 className="mt-6 text-2xl font-extrabold text-gray-900">
                    Checkout cancelled
                </h1>
                <p className="mt-3 text-gray-500">
                    No worries — you haven't been charged. Your account is unchanged.
                </p>
                <p className="mt-2 text-sm text-gray-400">
                    If you had trouble with checkout or have questions, feel free to try again
                    or reach out to support.
                </p>

                <div className="mt-8 flex flex-col gap-3">
                    <Link
                        href={route('pricing')}
                        className="rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
                    >
                        View Plans &amp; Try Again
                    </Link>
                    <Link
                        href={route('dashboard')}
                        className="text-sm text-gray-400 hover:text-gray-600"
                    >
                        Back to Dashboard
                    </Link>
                </div>
            </div>
        </div>
    );
}
