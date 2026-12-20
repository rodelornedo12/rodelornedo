import { router } from '@inertiajs/react';
import { Pencil, Plus, RefreshCw, ShieldCheck, Trash2 } from 'lucide-react';

export type Activity = {
    id: number;
    user_name: string;
    action: 'created' | 'updated' | 'deleted';
    subject_type: string;
    subject_name: string;
    details: string | null;
    created_at: string;
};

const actions = {
    created: {
        verb: 'added',
        icon: Plus,
        style: 'bg-green-500/10 text-green-600 dark:text-green-400',
    },
    updated: {
        verb: 'updated',
        icon: Pencil,
        style: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
    },
    deleted: {
        verb: 'deleted',
        icon: Trash2,
        style: 'bg-red-500/10 text-red-600 dark:text-red-400',
    },
};

const timeAgo = (iso: string) => {
    const seconds = Math.round((new Date(iso).getTime() - Date.now()) / 1000);
    const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });

    const units: [Intl.RelativeTimeFormatUnit, number][] = [
        ['year', 31536000],
        ['month', 2592000],
        ['day', 86400],
        ['hour', 3600],
        ['minute', 60],
    ];

    for (const [unit, size] of units) {
        if (Math.abs(seconds) >= size) return rtf.format(Math.round(seconds / size), unit);
    }

    return 'just now';
};

const fullDate = (iso: string) =>
    new Date(iso).toLocaleString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });

export default function ActivityLog({ activities }: { activities: Activity[] }) {
    return (
        <div className="relative w-full overflow-hidden rounded-xl border border-black/10 bg-white p-6 shadow-sm xl:w-80 xl:shrink-0 dark:border-white/10 dark:bg-black">
            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-pink-500 via-fuchsia-500 to-purple-500" />

            <div className="flex items-start justify-between gap-3">
                <div>
                    <h2 className="text-sm font-medium tracking-wide text-black/60 uppercase dark:text-white/60">
                        Activity log
                    </h2>
                    <p className="mt-1 flex items-center gap-1 text-xs text-pink-600 dark:text-pink-400">
                        <ShieldCheck className="size-3.5" />
                        Visible to admins only
                    </p>
                </div>

                <button
                    type="button"
                    aria-label="Refresh activity log"
                    title="Refresh"
                    onClick={() => router.reload({ only: ['activities'] })}
                    className="rounded-md p-2 text-black/60 hover:bg-black/5 dark:text-white/60 dark:hover:bg-white/10"
                >
                    <RefreshCw className="size-4" />
                </button>
            </div>

            {activities.length === 0 ? (
                <p className="py-10 text-center text-sm text-black/50 dark:text-white/50">
                    No activity yet. New actions will appear here.
                </p>
            ) : (
                <ul className="mt-5 grid max-h-[32rem] gap-4 overflow-y-auto pr-1">
                    {activities.map((a) => {
                        const meta = actions[a.action];
                        const Icon = meta.icon;

                        return (
                            <li key={a.id} className="flex gap-3">
                                <div
                                    className={`mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full ${meta.style}`}
                                >
                                    <Icon className="size-4" />
                                </div>

                                <div className="min-w-0 text-sm">
                                    <p className="break-words">
                                        <span className="font-semibold">{a.user_name}</span> {meta.verb}{' '}
                                        {a.subject_type}{' '}
                                        <span className="font-semibold">{a.subject_name}</span>
                                    </p>

                                    {a.details && (
                                        <p className="text-xs text-black/50 dark:text-white/50">
                                            Changed: {a.details}
                                        </p>
                                    )}

                                    <p
                                        className="mt-0.5 text-xs text-black/50 dark:text-white/50"
                                        title={fullDate(a.created_at)}
                                    >
                                        {fullDate(a.created_at)} · {timeAgo(a.created_at)}
                                    </p>
                                </div>
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
}