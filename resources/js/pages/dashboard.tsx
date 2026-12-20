import { Head } from '@inertiajs/react';
import { Users } from 'lucide-react';

import ActivityLog from '@/components/activity-log';
import type { Activity } from '@/components/activity-log';
import ApplicantStatusChart from '@/components/applicant-status-chart';
import CustomerIndustryChart from '@/components/customer-industry-chart';
import { dashboard } from '@/routes';

export default function Dashboard({
    totalUsers,
    applicantStatuses,
    customersByIndustry,
    activities,
}: {
    totalUsers: number;
    applicantStatuses: Record<string, number>;
    customersByIndustry: { industry: string; active: number; inactive: number }[];
    activities: Activity[] | null;
}) {
    return (
        <>
            <Head title="Dashboard" />
            <div className="flex h-full flex-1 flex-col gap-4 overflow-x-auto rounded-xl p-4">
                <div className="flex flex-col gap-4 xl:flex-row xl:items-start">
                    {/* charts and cards (left) */}
                    <div className="flex min-w-0 flex-1 flex-wrap gap-4">
                        {/* Registered users card */}
                        <div className="group relative flex min-w-60 flex-1 flex-col justify-between overflow-hidden rounded-xl border border-black/10 bg-white p-6 text-black shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg dark:border-white/10 dark:bg-black dark:text-white">
                            {/* decorative glow */}
                            <div className="pointer-events-none absolute -top-12 -right-12 size-40 rounded-full bg-pink-500/20 blur-2xl transition duration-300 group-hover:bg-pink-500/30" />
                            <div className="pointer-events-none absolute -bottom-16 -left-10 size-36 rounded-full bg-fuchsia-500/10 blur-2xl" />

                            {/* top accent line */}
                            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-pink-500 via-fuchsia-500 to-purple-500" />

                            <div className="relative flex items-center justify-between">
                                <span className="text-sm font-medium tracking-wide text-black/60 uppercase dark:text-white/60">
                                    Registered Users
                                </span>
                                <div className="flex size-10 items-center justify-center rounded-full bg-pink-500/10 text-pink-600 ring-1 ring-pink-500/20 dark:text-pink-400">
                                    <Users className="size-5" />
                                </div>
                            </div>

                            <div className="relative mt-8">
                                <div className="text-5xl font-bold tracking-tight">{totalUsers}</div>
                                <div className="mt-3 border-t border-black/10 pt-3 dark:border-white/10">
                                    <p className="text-sm text-black/60 dark:text-white/60">
                                        Total accounts registered
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Applicants by status */}
                        <div className="min-w-[22rem] flex-[2] [&>div]:h-full">
                            <ApplicantStatusChart counts={applicantStatuses} />
                        </div>

                        {/* Customers by industry (full row) */}
                        <div className="basis-full">
                            <CustomerIndustryChart rows={customersByIndustry} />
                        </div>
                    </div>

                    {/* Activity log (right side, admins only) */}
                    {activities && <ActivityLog activities={activities} />}
                </div>
            </div>
        </>
    );
}

Dashboard.layout = {
    breadcrumbs: [
        {
            title: 'Dashboard',
            href: dashboard(),
        },
    ],
};