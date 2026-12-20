import { Link } from '@inertiajs/react';

type Row = { industry: string; active: number; inactive: number };

export default function CustomerIndustryChart({ rows = [] }: { rows?: Row[] }) {
    const totalActive = rows.reduce((sum, r) => sum + r.active, 0);
    const totalInactive = rows.reduce((sum, r) => sum + r.inactive, 0);
    const total = totalActive + totalInactive;

    // the industry with the most customers fills the whole bar, the others are scaled to it
    const max = Math.max(...rows.map((r) => r.active + r.inactive), 1);

    return (
        <div className="relative overflow-hidden rounded-xl border border-black/10 bg-white p-6 shadow-sm md:col-span-3 dark:border-white/10 dark:bg-black">
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-pink-500 via-fuchsia-500 to-purple-500" />

            <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                    <h2 className="text-sm font-medium tracking-wide text-black/60 uppercase dark:text-white/60">
                        Customers by industry
                    </h2>
                    <p className="mt-1 text-sm text-black/60 dark:text-white/60">
                        {total} {total === 1 ? 'customer' : 'customers'} · {totalActive} active ·{' '}
                        {totalInactive} inactive
                    </p>
                </div>

                <div className="flex items-center gap-4 text-sm">
                    <span className="flex items-center gap-2">
                        <span className="size-3 rounded-full bg-green-500" />
                        Active
                    </span>
                    <span className="flex items-center gap-2">
                        <span className="size-3 rounded-full bg-neutral-500 dark:bg-neutral-600" />
                        Inactive
                    </span>
                    <Link
                        href="/customers"
                        className="font-medium text-pink-600 hover:underline dark:text-pink-400"
                    >
                        View customers
                    </Link>
                </div>
            </div>

            {rows.length === 0 ? (
                <p className="py-12 text-center text-sm text-black/50 dark:text-white/50">
                    No customers yet. The chart appears when you add some.
                </p>
            ) : (
                <>
                    <ul className="mt-6 grid max-h-96 gap-3 overflow-y-auto pr-1">
                        {rows.map((row) => (
                            <li
                                key={row.industry}
                                className="grid grid-cols-[8rem_1fr_3rem] items-center gap-3 text-sm sm:grid-cols-[14rem_1fr_3rem]"
                            >
                                <span className="truncate font-medium" title={row.industry}>
                                    {row.industry}
                                </span>

                                <div className="flex h-7 items-center overflow-hidden rounded-full bg-black/5 dark:bg-white/10">
                                    {/* active: always on the left */}
                                    {row.active > 0 && (
                                        <div
                                            className="flex h-full min-w-7 items-center justify-center rounded-full bg-green-500 text-xs font-semibold text-white"
                                            style={{ width: `${(row.active / max) * 100}%` }}
                                            title={`Active: ${row.active}`}
                                        >
                                            {row.active}
                                        </div>
                                    )}

                                    {/* inactive: always on the right */}
                                    {row.inactive > 0 && (
                                        <div
                                            className="ml-auto flex h-full min-w-7 items-center justify-center rounded-full bg-neutral-500 text-xs font-semibold text-white dark:bg-neutral-600"
                                            style={{ width: `${(row.inactive / max) * 100}%` }}
                                            title={`Inactive: ${row.inactive}`}
                                        >
                                            {row.inactive}
                                        </div>
                                    )}
                                </div>

                                <span className="text-right font-semibold" title="Total customers">
                                    {row.active + row.inactive}
                                </span>
                            </li>
                        ))}
                    </ul>

                    <p className="mt-4 text-xs text-black/50 dark:text-white/50">
                        Green (left) shows active customers and gray (right) shows inactive customers.
                        The number at the end of each row is the total.
                    </p>
                </>
            )}
        </div>
    );
}