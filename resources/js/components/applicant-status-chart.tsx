import { Link } from '@inertiajs/react';

const slices = [
    { key: 'new', label: 'New', color: '#3b82f6' },
    { key: 'screening', label: 'Screening', color: '#f59e0b' },
    { key: 'interview', label: 'Interview', color: '#a855f7' },
    { key: 'offer', label: 'Offer', color: '#06b6d4' },
    { key: 'hired', label: 'Hired', color: '#22c55e' },
    { key: 'rejected', label: 'Rejected', color: '#ef4444' },
];

const percent = (value: number, total: number) =>
    total === 0 ? 0 : Math.round((value / total) * 1000) / 10;

export default function ApplicantStatusChart({ counts }: { counts: Record<string, number> }) {
    const total = slices.reduce((sum, s) => sum + (counts[s.key] ?? 0), 0);

    // turns the counts into pie slices: "color start% end%, ..."
    let start = 0;
    const stops = slices
        .filter((s) => (counts[s.key] ?? 0) > 0)
        .map((s) => {
            const end = start + ((counts[s.key] ?? 0) / total) * 100;
            const stop = `${s.color} ${start}% ${end}%`;
            start = end;

            return stop;
        })
        .join(', ');

    return (
        <div className="relative overflow-hidden rounded-xl border border-black/10 bg-white p-6 shadow-sm md:col-span-2 dark:border-white/10 dark:bg-black">
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-pink-500 via-fuchsia-500 to-purple-500" />

            <div className="flex items-start justify-between gap-4">
                <div>
                    <h2 className="text-sm font-medium tracking-wide text-black/60 uppercase dark:text-white/60">
                        Applicants by status
                    </h2>
                    <p className="mt-1 text-sm text-black/60 dark:text-white/60">
                        {total} {total === 1 ? 'applicant' : 'applicants'} in total
                    </p>
                </div>
                <Link
                    href="/applicants"
                    className="text-sm font-medium text-pink-600 hover:underline dark:text-pink-400"
                >
                    View applicants
                </Link>
            </div>

            {total === 0 ? (
                <p className="py-12 text-center text-sm text-black/50 dark:text-white/50">
                    No applicants yet. The chart appears when you add some.
                </p>
            ) : (
                <div className="mt-6 flex flex-wrap items-center justify-center gap-8">
                    <div
                        role="img"
                        aria-label="Pie chart of applicants by status"
                        className="size-48 shrink-0 rounded-full shadow-sm ring-4 ring-black/5 dark:ring-white/10"
                        style={{ background: `conic-gradient(${stops})` }}
                    />

                    <ul className="grid min-w-56 gap-3">
                        {slices.map((s) => {
                            const count = counts[s.key] ?? 0;

                            return (
                                <li key={s.key} className="flex items-center gap-3 text-sm">
                                    <span
                                        className="size-3 shrink-0 rounded-full"
                                        style={{ backgroundColor: s.color }}
                                    />
                                    <span className="flex-1 font-medium">{s.label}</span>
                                    <span className="text-black/60 dark:text-white/60">{count}</span>
                                    <span className="w-14 text-right font-semibold">
                                        {percent(count, total)}%
                                    </span>
                                </li>
                            );
                        })}
                    </ul>
                </div>
            )}
        </div>
    );
}