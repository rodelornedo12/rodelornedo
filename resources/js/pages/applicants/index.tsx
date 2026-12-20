import { Head, router, useForm, usePage } from '@inertiajs/react';
import { Briefcase, Eye, FileText, Pencil, Plus, Search, Trash2, Upload, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { ReactNode } from 'react';

import AddressInput from '@/components/address-input';
import InputError from '@/components/input-error';
import PhoneInput from '@/components/phone-input';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type Status = 'new' | 'screening' | 'interview' | 'offer' | 'hired' | 'rejected';

type FileInfo = { id: number; name: string; size: number; url: string };

type Applicant = {
    id: number;
    full_name: string;
    email: string | null;
    phone_number: string | null;
    gender: 'male' | 'female' | 'other' | null;
    date_of_birth: string | null;
    nationality: string | null;
    address: string | null;
    country_code: string | null;
    state_code: string | null;
    city: string | null;
    district: string | null;
    postal_code: string | null;
    street: string | null;
    position_applied: string | null;
    status: Status;
    passport_number: string | null;
    passport_expiry: string | null;
    german_certificate: string | null;
    german_level: string | null;
    drivers_license: string;
    notes: string | null;
    cv: FileInfo | null;
    documents: FileInfo[];
};

const empty = {
    full_name: '',
    email: '',
    phone_number: '',
    gender: '',
    date_of_birth: '',
    nationality: '',
    address: '',
    country_code: '',
    state_code: '',
    city: '',
    district: '',
    postal_code: '',
    street: '',
    position_applied: '',
    status: 'new',
    passport_number: '',
    passport_expiry: '',
    german_certificate: '',
    german_level: '',
    drivers_license: 'none',
    notes: '',
};

const emptyForm = {
    ...empty,
    cv: null as File | null,
    documents: [] as File[],
};

const statusLabels: Record<Status, string> = {
    new: 'New',
    screening: 'Screening',
    interview: 'Interview',
    offer: 'Offer',
    hired: 'Hired',
    rejected: 'Rejected',
};

const statusStyles: Record<Status, string> = {
    new: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
    screening: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
    interview: 'bg-purple-500/10 text-purple-600 dark:text-purple-400',
    offer: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400',
    hired: 'bg-green-500/10 text-green-600 dark:text-green-400',
    rejected: 'bg-red-500/10 text-red-600 dark:text-red-400',
};

const fieldClass =
    'w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50';

const formatDate = (date: string | null) =>
    date
        ? new Date(date.slice(0, 10) + 'T00:00:00').toLocaleDateString('en-GB', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
          })
        : '—';

const formatSize = (bytes: number) =>
    bytes < 1024
        ? `${bytes} B`
        : bytes < 1024 * 1024
          ? `${(bytes / 1024).toFixed(0)} KB`
          : `${(bytes / 1024 / 1024).toFixed(1)} MB`;

const isExpired = (date: string | null) =>
    !!date && new Date(date.slice(0, 10) + 'T00:00:00') < new Date();

const licenseLabel = (value: string) => (value === 'none' ? 'None' : `Class ${value}`);

const germanLabel = (a: Applicant) =>
    a.german_level
        ? a.german_certificate
            ? `${a.german_level} · ${a.german_certificate}`
            : a.german_level
        : a.german_certificate || '—';

function StatusBadge({ status }: { status: Status }) {
    return (
        <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${statusStyles[status]}`}>
            {statusLabels[status]}
        </span>
    );
}

function Section({ title }: { title: string }) {
    return (
        <h3 className="border-b border-black/10 pt-2 pb-1 text-sm font-semibold text-pink-600 sm:col-span-2 dark:border-white/10 dark:text-pink-400">
            {title}
        </h3>
    );
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
    return (
        <div>
            <dt className="text-xs tracking-wide text-black/50 uppercase dark:text-white/50">
                {label}
            </dt>
            <dd className="mt-1 text-sm font-medium break-words whitespace-pre-wrap">
                {children || '—'}
            </dd>
        </div>
    );
}

function FileRow({
    file,
    tag,
    onRemove,
}: {
    file: FileInfo;
    tag?: string;
    onRemove?: (file: FileInfo) => void;
}) {
    return (
        <div className="flex items-center gap-2">
            <a
                href={file.url}
                target="_blank"
                rel="noreferrer"
                className="flex min-w-0 flex-1 items-center gap-2 rounded-md border border-black/10 px-3 py-2 text-sm hover:bg-pink-500/5 dark:border-white/10"
            >
                <FileText className="size-4 shrink-0 text-pink-600 dark:text-pink-400" />
                {tag && (
                    <span className="shrink-0 rounded bg-pink-500/10 px-1.5 py-0.5 text-xs font-medium text-pink-600 dark:text-pink-400">
                        {tag}
                    </span>
                )}
                <span className="min-w-0 flex-1 truncate">{file.name}</span>
                <span className="shrink-0 text-xs text-black/50 dark:text-white/50">
                    {formatSize(file.size)}
                </span>
            </a>
            {onRemove && (
                <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    aria-label="Delete file"
                    onClick={() => onRemove(file)}
                >
                    <Trash2 className="size-4" />
                </Button>
            )}
        </div>
    );
}

function FilePicker({
    id,
    label,
    hint,
    accept,
    multiple,
    files,
    onAdd,
    onRemove,
    error,
}: {
    id: string;
    label: string;
    hint: string;
    accept: string;
    multiple: boolean;
    files: File[];
    onAdd: (files: File[]) => void;
    onRemove: (index: number) => void;
    error?: string;
}) {
    const [dragging, setDragging] = useState(false);

    const add = (list: FileList | null) => {
        if (list && list.length > 0) onAdd(Array.from(list));
    };

    return (
        <div className="grid gap-2 sm:col-span-2">
            <Label htmlFor={id}>{label}</Label>

            <label
                htmlFor={id}
                onDragOver={(e) => {
                    e.preventDefault();
                    setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={(e) => {
                    e.preventDefault();
                    setDragging(false);
                    add(e.dataTransfer.files);
                }}
                className={`flex cursor-pointer flex-col items-center gap-1 rounded-lg border border-dashed p-5 text-center text-sm transition ${
                    dragging
                        ? 'border-pink-500 bg-pink-500/5'
                        : 'border-black/20 hover:border-pink-500/60 dark:border-white/20'
                }`}
            >
                <Upload className="size-5 text-pink-600 dark:text-pink-400" />
                <span className="font-medium">
                    Click to choose {multiple ? 'files' : 'a file'} or drag and drop
                </span>
                <span className="text-xs text-black/50 dark:text-white/50">{hint}</span>
                <input
                    id={id}
                    type="file"
                    multiple={multiple}
                    accept={accept}
                    className="sr-only"
                    onChange={(e) => {
                        add(e.target.files);
                        e.target.value = '';
                    }}
                />
            </label>

            {files.length > 0 && (
                <ul className="grid gap-2">
                    {files.map((file, index) => (
                        <li
                            key={`${file.name}-${index}`}
                            className="flex items-center gap-2 rounded-md border border-black/10 px-3 py-2 text-sm dark:border-white/10"
                        >
                            <FileText className="size-4 shrink-0 text-pink-600 dark:text-pink-400" />
                            <span className="min-w-0 flex-1 truncate">{file.name}</span>
                            <span className="shrink-0 text-xs text-black/50 dark:text-white/50">
                                {formatSize(file.size)}
                            </span>
                            <button
                                type="button"
                                aria-label="Remove file"
                                onClick={() => onRemove(index)}
                                className="shrink-0 text-black/50 hover:text-red-600 dark:text-white/50"
                            >
                                <X className="size-4" />
                            </button>
                        </li>
                    ))}
                </ul>
            )}

            <InputError message={error} />
        </div>
    );
}

export default function Applicants({
    applicants,
    nationalities,
    certificates,
    levels,
    licenses,
}: {
    applicants: Applicant[];
    nationalities: string[];
    certificates: string[];
    levels: string[];
    licenses: string[];
}) {
    const { auth } = usePage<{ auth: { user: { type: string } } }>().props;
    const isAdmin = auth.user.type === 'admin';
    
    const [formOpen, setFormOpen] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [viewingId, setViewingId] = useState<number | null>(null);
    const [deleting, setDeleting] = useState<Applicant | null>(null);

    const editing = applicants.find((a) => a.id === editingId) ?? null;
    const viewing = applicants.find((a) => a.id === viewingId) ?? null;

    // search + filters
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [levelFilter, setLevelFilter] = useState('');
    const [licenseFilter, setLicenseFilter] = useState('');
    const [nationalityFilter, setNationalityFilter] = useState('');

    const usedNationalities = useMemo(
        () =>
            Array.from(
                new Set(applicants.map((a) => a.nationality).filter((n): n is string => !!n)),
            ).sort(),
        [applicants],
    );

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();

        return applicants.filter((a) => {
            if (statusFilter && a.status !== statusFilter) return false;
            if (levelFilter === 'none' && a.german_level) return false;
            if (levelFilter && levelFilter !== 'none' && a.german_level !== levelFilter) return false;
            if (licenseFilter === 'yes' && a.drivers_license === 'none') return false;
            if (licenseFilter === 'no' && a.drivers_license !== 'none') return false;
            if (nationalityFilter && a.nationality !== nationalityFilter) return false;

            if (!q) return true;

            return [
                String(a.id),
                a.full_name,
                a.email,
                a.phone_number,
                a.position_applied,
                a.nationality,
                a.address,
            ].some((value) => (value ?? '').toLowerCase().includes(q));
        });
    }, [applicants, search, statusFilter, levelFilter, licenseFilter, nationalityFilter]);

    const hasFilters =
        search !== '' ||
        statusFilter !== '' ||
        levelFilter !== '' ||
        licenseFilter !== '' ||
        nationalityFilter !== '';

    const clearFilters = () => {
        setSearch('');
        setStatusFilter('');
        setLevelFilter('');
        setLicenseFilter('');
        setNationalityFilter('');
    };

    const form = useForm(emptyForm);

    const fileError = (key: string) =>
        Object.entries(form.errors).find(([k]) => k === key || k.startsWith(`${key}.`))?.[1];

    const openAdd = () => {
        form.setData(emptyForm);
        form.clearErrors();
        setEditingId(null);
        setFormOpen(true);
    };

    const openEdit = (a: Applicant) => {
        form.clearErrors();
        form.setData({
            full_name: a.full_name,
            email: a.email ?? '',
            phone_number: a.phone_number ?? '',
            gender: a.gender ?? '',
            date_of_birth: a.date_of_birth ? a.date_of_birth.slice(0, 10) : '',
            nationality: a.nationality ?? '',
            address: a.address ?? '',
            country_code: a.country_code ?? '',
            state_code: a.state_code ?? '',
            city: a.city ?? '',
            district: a.district ?? '',
            postal_code: a.postal_code ?? '',
            street: a.street ?? '',
            position_applied: a.position_applied ?? '',
            status: a.status,
            passport_number: a.passport_number ?? '',
            passport_expiry: a.passport_expiry ? a.passport_expiry.slice(0, 10) : '',
            german_certificate: a.german_certificate ?? '',
            german_level: a.german_level ?? '',
            drivers_license: a.drivers_license,
            notes: a.notes ?? '',
            cv: null,
            documents: [],
        });
        setEditingId(a.id);
        setFormOpen(true);
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        const options = {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => {
                setFormOpen(false);
                form.reset();
            },
        };

        if (editingId !== null) {
            form.post(`/applicants/${editingId}`, options);
        } else {
            form.post('/applicants', options);
        }
    };

    const confirmDelete = () => {
        if (!deleting) return;
        router.delete(`/applicants/${deleting.id}`, {
            preserveScroll: true,
            onSuccess: () => setDeleting(null),
        });
    };

    const removeFile = (file: FileInfo) => {
        if (!window.confirm(`Delete "${file.name}"?`)) return;

        router.delete(`/applicants/files/${file.id}`, {
            preserveScroll: true,
            preserveState: true,
        });
    };

    const text = (
        id: keyof typeof empty,
        label: string,
        type = 'text',
        placeholder = '',
    ) => (
        <div className="grid gap-2">
            <Label htmlFor={id}>{label}</Label>
            <Input
                id={id}
                type={type}
                placeholder={placeholder}
                value={form.data[id]}
                onChange={(e) => form.setData(id, e.target.value)}
            />
            <InputError message={form.errors[id]} />
        </div>
    );

    const select = (
        id: keyof typeof empty,
        label: string,
        options: [string, string][],
        placeholder?: string,
    ) => (
        <div className="grid gap-2">
            <Label htmlFor={id}>{label}</Label>
            <select
                id={id}
                className={fieldClass}
                value={form.data[id]}
                onChange={(e) => form.setData(id, e.target.value)}
            >
                {placeholder !== undefined && <option value="">{placeholder}</option>}
                {options.map(([value, text]) => (
                    <option key={value} value={value}>
                        {text}
                    </option>
                ))}
            </select>
            <InputError message={form.errors[id]} />
        </div>
    );

    const statusOptions = (Object.keys(statusLabels) as Status[]).map(
        (s) => [s, statusLabels[s]] as [string, string],
    );

    return (
        <>
            <Head title="Applicants" />

            <div className="p-4">
                <div className="overflow-hidden rounded-xl border border-black/10 bg-white shadow-sm dark:border-white/10 dark:bg-black">
                    {/* Header */}
                    <div className="relative flex items-center justify-between gap-4 border-b border-black/10 p-5 dark:border-white/10">
                        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-pink-500 via-fuchsia-500 to-purple-500" />
                        <div className="flex items-center gap-3">
                            <div className="flex size-10 items-center justify-center rounded-full bg-pink-500/10 text-pink-600 ring-1 ring-pink-500/20 dark:text-pink-400">
                                <Briefcase className="size-5" />
                            </div>
                            <div>
                                <h1 className="text-xl font-semibold">Applicants</h1>
                                <p className="text-sm text-black/60 dark:text-white/60">
                                    {hasFilters
                                        ? `${filtered.length} of ${applicants.length} shown`
                                        : `${applicants.length} total`}
                                </p>
                            </div>
                        </div>
                        <Button onClick={openAdd}>
                            <Plus className="size-4" />
                            Add Applicant
                        </Button>
                    </div>

                    {/* Search + filters */}
                    <div className="flex flex-wrap items-center gap-3 border-b border-black/10 p-4 dark:border-white/10">
                        <div className="relative min-w-60 flex-1">
                            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-black/50 dark:text-white/50" />
                            <Input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search name, email, phone, position, nationality..."
                                className="pl-9"
                            />
                        </div>

                        <select
                            aria-label="Filter by status"
                            className={`${fieldClass} sm:w-40`}
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                        >
                            <option value="">All status</option>
                            {statusOptions.map(([value, label]) => (
                                <option key={value} value={value}>
                                    {label}
                                </option>
                            ))}
                        </select>

                        <select
                            aria-label="Filter by German level"
                            className={`${fieldClass} sm:w-44`}
                            value={levelFilter}
                            onChange={(e) => setLevelFilter(e.target.value)}
                        >
                            <option value="">All German levels</option>
                            {levels.map((level) => (
                                <option key={level} value={level}>
                                    {level}
                                </option>
                            ))}
                            <option value="none">No German level</option>
                        </select>

                        <select
                            aria-label="Filter by driver's license"
                            className={`${fieldClass} sm:w-44`}
                            value={licenseFilter}
                            onChange={(e) => setLicenseFilter(e.target.value)}
                        >
                            <option value="">Any license</option>
                            <option value="yes">Has license</option>
                            <option value="no">No license</option>
                        </select>

                        <select
                            aria-label="Filter by nationality"
                            className={`${fieldClass} sm:w-48`}
                            value={nationalityFilter}
                            onChange={(e) => setNationalityFilter(e.target.value)}
                        >
                            <option value="">All nationalities</option>
                            {usedNationalities.map((name) => (
                                <option key={name} value={name}>
                                    {name}
                                </option>
                            ))}
                        </select>

                        {hasFilters && (
                            <Button variant="outline" onClick={clearFilters}>
                                <X className="size-4" />
                                Clear
                            </Button>
                        )}
                    </div>

                    {/* Table */}
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-black/[0.03] text-xs tracking-wide text-black/60 uppercase dark:bg-white/[0.05] dark:text-white/60">
                                <tr>
                                    <th className="px-5 py-3 font-medium">ID</th>
                                    <th className="px-5 py-3 font-medium">Applicant</th>
                                    <th className="px-5 py-3 font-medium">Position</th>
                                    <th className="px-5 py-3 font-medium">Phone</th>
                                    <th className="px-5 py-3 font-medium">Nationality</th>
                                    <th className="px-5 py-3 font-medium">German</th>
                                    <th className="px-5 py-3 font-medium">License</th>
                                    <th className="px-5 py-3 font-medium">Passport expiry</th>
                                    <th className="px-5 py-3 font-medium">Status</th>
                                    <th className="px-5 py-3 font-medium">Files</th>
                                    <th className="px-5 py-3 text-right font-medium">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-black/10 dark:divide-white/10">
                                {filtered.length === 0 && (
                                    <tr>
                                        <td colSpan={11} className="px-5 py-12 text-center text-black/50 dark:text-white/50">
                                            {applicants.length === 0
                                                ? 'No applicants yet. Click "Add Applicant" to create one.'
                                                : 'No applicants match your search or filters.'}
                                        </td>
                                    </tr>
                                )}

                                {filtered.map((a) => (
                                    <tr key={a.id} className="transition hover:bg-pink-500/5">
                                        <td className="px-5 py-3 font-mono text-black/60 dark:text-white/60">
                                            #{a.id}
                                        </td>
                                        <td className="px-5 py-3">
                                            <div className="flex items-center gap-3">
                                                <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-pink-500 to-purple-500 text-xs font-semibold text-white">
                                                    {a.full_name.charAt(0).toUpperCase()}
                                                </div>
                                                <div className="min-w-0">
                                                    <p className="font-medium whitespace-nowrap">{a.full_name}</p>
                                                    <p className="text-xs text-black/60 dark:text-white/60">
                                                        {a.email || '—'}
                                                    </p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-5 py-3 whitespace-nowrap">{a.position_applied || '—'}</td>
                                        <td className="px-5 py-3 whitespace-nowrap">{a.phone_number || '—'}</td>
                                        <td className="px-5 py-3 whitespace-nowrap">{a.nationality || '—'}</td>
                                        <td className="px-5 py-3 whitespace-nowrap">{germanLabel(a)}</td>
                                        <td className="px-5 py-3 whitespace-nowrap">{licenseLabel(a.drivers_license)}</td>
                                        <td
                                            className={`px-5 py-3 whitespace-nowrap ${
                                                isExpired(a.passport_expiry) ? 'font-medium text-red-600 dark:text-red-400' : ''
                                            }`}
                                        >
                                            {formatDate(a.passport_expiry)}
                                            {isExpired(a.passport_expiry) && ' (expired)'}
                                        </td>
                                        <td className="px-5 py-3">
                                            <StatusBadge status={a.status} />
                                        </td>
                                        <td className="px-5 py-3 whitespace-nowrap">
                                            <div className="flex items-center gap-2">
                                                {a.cv && (
                                                    <span className="rounded bg-pink-500/10 px-1.5 py-0.5 text-xs font-medium text-pink-600 dark:text-pink-400">
                                                        CV
                                                    </span>
                                                )}
                                                <span className="text-black/70 dark:text-white/70">
                                                    {a.documents.length} {a.documents.length === 1 ? 'doc' : 'docs'}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-5 py-3">
                                            <div className="flex justify-end gap-2">
                                                <Button
                                                    variant="outline"
                                                    size="sm"
                                                    onClick={() => setViewingId(a.id)}
                                                >
                                                    <Eye className="size-4" />
                                                    Show
                                                </Button>
                                                {/* <Button variant="outline" size="sm" onClick={() => openEdit(a)}>
                                                    <Pencil className="size-4" />
                                                    Edit
                                                </Button> */}
                                                {isAdmin && (
                                                    <Button variant="destructive" size="sm" onClick={() => setDeleting(a)}>
                                                        <Trash2 className="size-4" />
                                                        Delete
                                                    </Button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Show details dialog */}
            <Dialog open={!!viewing} onOpenChange={(open) => !open && setViewingId(null)}>
                <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
                    {viewing && (
                        <>
                            <DialogHeader>
                                <DialogTitle>Applicant details</DialogTitle>
                                <DialogDescription>
                                    All information and files saved for this applicant.
                                </DialogDescription>
                            </DialogHeader>

                            <div className="flex items-center gap-4 rounded-lg border border-black/10 p-4 dark:border-white/10">
                                <div className="flex size-14 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-pink-500 to-purple-500 text-xl font-semibold text-white">
                                    {viewing.full_name.charAt(0).toUpperCase()}
                                </div>
                                <div className="min-w-0">
                                    <p className="truncate text-lg font-semibold">{viewing.full_name}</p>
                                    <p className="truncate text-sm text-black/60 dark:text-white/60">
                                        {viewing.position_applied || 'No position set'}
                                    </p>
                                    <div className="mt-2">
                                        <StatusBadge status={viewing.status} />
                                    </div>
                                </div>
                            </div>

                            <dl className="grid gap-4 sm:grid-cols-2">
                                <Section title="Personal information" />
                                <Detail label="ID">#{viewing.id}</Detail>
                                <Detail label="Email">{viewing.email}</Detail>
                                <Detail label="Phone number">{viewing.phone_number}</Detail>
                                <Detail label="Gender">
                                    <span className="capitalize">{viewing.gender}</span>
                                </Detail>
                                <Detail label="Date of birth">
                                    {viewing.date_of_birth ? formatDate(viewing.date_of_birth) : null}
                                </Detail>
                                <Detail label="Nationality">{viewing.nationality}</Detail>
                                <div className="sm:col-span-2">
                                    <Detail label="Address">{viewing.address}</Detail>
                                </div>

                                <Section title="Passport" />
                                <Detail label="Passport number">{viewing.passport_number}</Detail>
                                <Detail label="Passport expiry">
                                    {viewing.passport_expiry ? (
                                        <span className={isExpired(viewing.passport_expiry) ? 'text-red-600 dark:text-red-400' : ''}>
                                            {formatDate(viewing.passport_expiry)}
                                            {isExpired(viewing.passport_expiry) && ' (expired)'}
                                        </span>
                                    ) : null}
                                </Detail>

                                <Section title="German language and driving" />
                                <Detail label="German certificate">{viewing.german_certificate}</Detail>
                                <Detail label="German level">{viewing.german_level}</Detail>
                                <Detail label="Driver's license">{licenseLabel(viewing.drivers_license)}</Detail>

                                <Section title="Notes" />
                                <div className="sm:col-span-2">
                                    <Detail label="Notes">{viewing.notes}</Detail>
                                </div>

                                <Section title="Files" />
                                <div className="grid gap-2 sm:col-span-2">
                                    {!viewing.cv && viewing.documents.length === 0 && (
                                        <p className="text-sm text-black/50 dark:text-white/50">
                                            No files uploaded.
                                        </p>
                                    )}
                                    {viewing.cv && <FileRow file={viewing.cv} tag="CV" />}
                                    {viewing.documents.map((file) => (
                                        <FileRow key={file.id} file={file} />
                                    ))}
                                </div>

                            </dl>

                            <DialogFooter>
                                <Button variant="outline" onClick={() => setViewingId(null)}>
                                    Close
                                </Button>
                                <Button
                                    onClick={() => {
                                        const applicant = viewing;
                                        setViewingId(null);
                                        openEdit(applicant);
                                    }}
                                >
                                    <Pencil className="size-4" />
                                    Edit
                                </Button>
                            </DialogFooter>
                        </>
                    )}
                </DialogContent>
            </Dialog>

            {/* Add / Edit dialog */}
            <Dialog open={formOpen} onOpenChange={setFormOpen}>
                <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
                    <form onSubmit={submit} className="space-y-4">
                        <DialogHeader>
                            <DialogTitle>{editing ? 'Edit Applicant' : 'Add Applicant'}</DialogTitle>
                            <DialogDescription>
                                {editing
                                    ? 'Update the details, or add more files.'
                                    : 'Enter the applicant details and upload their documents.'}
                            </DialogDescription>
                        </DialogHeader>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <Section title="Personal information" />
                            <div className="sm:col-span-2">{text('full_name', 'Full name')}</div>
                            {text('email', 'Email', 'email')}

                            <div className="grid gap-2">
                                <Label htmlFor="phone_number">Phone number</Label>
                                <PhoneInput
                                    id="phone_number"
                                    value={form.data.phone_number}
                                    onChange={(value) => form.setData('phone_number', value)}
                                />
                                <InputError message={form.errors.phone_number} />
                            </div>

                            {select(
                                'gender',
                                'Gender',
                                [
                                    ['male', 'Male'],
                                    ['female', 'Female'],
                                    ['other', 'Other'],
                                ],
                                'Select gender',
                            )}
                            {text('date_of_birth', 'Date of birth', 'date')}

                            <div className="sm:col-span-2">
                                {select(
                                    'nationality',
                                    'Nationality',
                                    nationalities.map((n) => [n, n] as [string, string]),
                                    'Select nationality',
                                )}
                            </div>

                            <div className="grid gap-2 sm:col-span-2">
                                <Label>Address</Label>
                                <AddressInput
                                    value={{
                                        country_code: form.data.country_code,
                                        state_code: form.data.state_code,
                                        city: form.data.city,
                                        district: form.data.district,
                                        postal_code: form.data.postal_code,
                                        street: form.data.street,
                                        address: form.data.address,
                                    }}
                                    onChange={(v) => form.setData((data) => ({ ...data, ...v }))}
                                    error={form.errors.address}
                                />
                            </div>

                            <Section title="Application" />
                            {text('position_applied', 'Position applied for')}
                            {select('status', 'Status', statusOptions)}

                            <Section title="Passport" />
                            {text('passport_number', 'Passport number')}
                            {text('passport_expiry', 'Passport expiry date', 'date')}

                            <Section title="German language and driving" />
                            {select(
                                'german_certificate',
                                'German certificate',
                                certificates.map((c) => [c, c] as [string, string]),
                                'No certificate',
                            )}
                            {select(
                                'german_level',
                                'German level',
                                levels.map((l) => [l, l] as [string, string]),
                                'No level',
                            )}
                            <div className="sm:col-span-2">
                                {select(
                                    'drivers_license',
                                    "Driver's license",
                                    licenses.map(
                                        (l) => [l, l === 'none' ? 'No driver\u2019s license' : `Class ${l}`] as [string, string],
                                    ),
                                )}
                            </div>

                            <Section title="Notes" />
                            <div className="grid gap-2 sm:col-span-2">
                                <Label htmlFor="notes">Notes</Label>
                                <textarea
                                    id="notes"
                                    rows={3}
                                    className={fieldClass}
                                    value={form.data.notes}
                                    onChange={(e) => form.setData('notes', e.target.value)}
                                />
                                <InputError message={form.errors.notes} />
                            </div>

                            <Section title="Documents" />

                            {editing && (editing.cv || editing.documents.length > 0) && (
                                <div className="grid gap-2 sm:col-span-2">
                                    <Label>Saved files</Label>
                                    {editing.cv && <FileRow file={editing.cv} tag="CV" onRemove={removeFile} />}
                                    {editing.documents.map((file) => (
                                        <FileRow key={file.id} file={file} onRemove={removeFile} />
                                    ))}
                                </div>
                            )}

                            <FilePicker
                                id="cv"
                                label={editing?.cv ? 'Replace CV' : 'CV'}
                                hint="PDF, DOC or DOCX, up to 10 MB. A new CV replaces the saved one."
                                accept=".pdf,.doc,.docx"
                                multiple={false}
                                files={form.data.cv ? [form.data.cv] : []}
                                onAdd={(files) => form.setData('cv', files[0])}
                                onRemove={() => form.setData('cv', null)}
                                error={fileError('cv')}
                            />

                            <FilePicker
                                id="documents"
                                label="Other documents (passport copy, certificates, license...)"
                                hint="Select several files at once. PDF, JPG, PNG, DOC or DOCX, up to 10 MB each, max 10 files per save."
                                accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                                multiple
                                files={form.data.documents}
                                onAdd={(files) => form.setData('documents', [...form.data.documents, ...files])}
                                onRemove={(index) =>
                                    form.setData(
                                        'documents',
                                        form.data.documents.filter((_, i) => i !== index),
                                    )
                                }
                                error={fileError('documents')}
                            />

                        </div>

                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setFormOpen(false)}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={form.processing}>
                                {form.processing
                                    ? form.progress
                                        ? `Uploading ${form.progress.percentage}%`
                                        : 'Saving...'
                                    : editing
                                      ? 'Save changes'
                                      : 'Add applicant'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Delete confirmation */}
            <Dialog open={!!deleting} onOpenChange={(open) => !open && setDeleting(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Delete applicant?</DialogTitle>
                        <DialogDescription>
                            This will permanently delete {deleting?.full_name} and all uploaded files. This can't be undone.
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setDeleting(null)}>
                            Cancel
                        </Button>
                        <Button variant="destructive" onClick={confirmDelete}>
                            Delete
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}

Applicants.layout = {
    breadcrumbs: [{ title: 'Applicants', href: '/applicants' }],
};