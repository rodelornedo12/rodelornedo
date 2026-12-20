import { Head, router, useForm } from '@inertiajs/react';
import { Eye, Pencil, Plus, Search, Trash2, ShieldCheck, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { ReactNode } from 'react';

import AddressInput from '@/components/address-input';
import InputError from '@/components/input-error';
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
import {
    countries,
    defaultCountry,
    findCountryByDial,
    findCountryByIso,
} from '@/data/countries';

type Staff = {
    id: number;
    name: string;
    email: string;
    gender: 'male' | 'female' | 'other' | null;
    date_of_birth: string | null;
    phone_number: string | null;
    residential_address: string | null;
    country_code: string | null;
    state_code: string | null;
    city: string | null;
    district: string | null;
    postal_code: string | null;
    street: string | null;
    nationality: string | null;
    status: 'active' | 'inactive';
    type: 'admin' | 'staff';
};

const empty = {
    name: '',
    email: '',
    password: '',
    gender: '',
    date_of_birth: '',
    phone_number: '',
    residential_address: '',
    country_code: '',
    state_code: '',
    city: '',
    district: '',
    postal_code: '',
    street: '',
    nationality: '',
    status: 'active',
    type: 'staff',
};

const fieldClass =
    'w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50';

const phoneSelectClass =
    'w-44 shrink-0 rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 sm:w-64';

const formatDate = (date: string | null) =>
    date
        ? new Date(date.slice(0, 10) + 'T00:00:00').toLocaleDateString('en-GB', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
          })
        : '—';

// split a saved "+63 9171234567" back into country + number
const parsePhone = (value: string | null) => {
    if (!value) return { iso: defaultCountry, local: '' };

    if (value.startsWith('+')) {
        const [dial, ...rest] = value.split(' ');
        const country = findCountryByDial(dial);
        if (country) {
            return { iso: country.iso, local: rest.join('').replace(/\D/g, '') };
        }
    }

    // older numbers saved without a country code
    return {
        iso: defaultCountry,
        local: value.replace(/\D/g, '').replace(/^0+/, ''),
    };
};

function TypeBadge({ type }: { type: Staff['type'] }) {
    return (
        <span
            className={
                type === 'admin'
                    ? 'rounded-full bg-purple-500/10 px-2.5 py-0.5 text-xs font-medium text-purple-600 dark:text-purple-400'
                    : 'rounded-full bg-pink-500/10 px-2.5 py-0.5 text-xs font-medium text-pink-600 dark:text-pink-400'
            }
        >
            {type === 'admin' ? 'Admin' : 'Staff'}
        </span>
    );
}

function StatusBadge({ status }: { status: Staff['status'] }) {
    return (
        <span
            className={
                status === 'active'
                    ? 'rounded-full bg-green-500/10 px-2.5 py-0.5 text-xs font-medium text-green-600 dark:text-green-400'
                    : 'rounded-full bg-black/10 px-2.5 py-0.5 text-xs font-medium text-black/60 dark:bg-white/10 dark:text-white/60'
            }
        >
            {status === 'active' ? 'Active' : 'Inactive'}
        </span>
    );
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
    return (
        <div>
            <dt className="text-xs tracking-wide text-black/50 uppercase dark:text-white/50">
                {label}
            </dt>
            <dd className="mt-1 text-sm font-medium break-words">{children || '—'}</dd>
        </div>
    );
}

export default function Staffs({
    staffs,
    nationalities,
    currentUserId,
}: {
    staffs: Staff[];
    nationalities: string[];
    currentUserId: number;
}) {
    const [formOpen, setFormOpen] = useState(false);
    const [editing, setEditing] = useState<Staff | null>(null);
    const [deleting, setDeleting] = useState<Staff | null>(null);
    const [viewing, setViewing] = useState<Staff | null>(null);

    // phone number parts
    const [phoneCountry, setPhoneCountry] = useState(defaultCountry);
    const [phoneLocal, setPhoneLocal] = useState('');

    // search + filters
    const [search, setSearch] = useState('');
    const [typeFilter, setTypeFilter] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [genderFilter, setGenderFilter] = useState('');
    const [nationalityFilter, setNationalityFilter] = useState('');

    // only nationalities that at least one staff member has
    const usedNationalities = useMemo(
        () =>
            Array.from(
                new Set(
                    staffs
                        .map((s) => s.nationality)
                        .filter((n): n is string => !!n),
                ),
            ).sort(),
        [staffs],
    );

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();

        return staffs.filter((s) => {
            if (typeFilter && s.type !== typeFilter) return false;
            if (statusFilter && s.status !== statusFilter) return false;
            if (genderFilter && s.gender !== genderFilter) return false;
            if (nationalityFilter && s.nationality !== nationalityFilter) return false;

            if (!q) return true;

            return [
                String(s.id),
                s.name,
                s.email,
                s.phone_number,
                s.nationality,
                s.residential_address,
            ].some((value) => (value ?? '').toLowerCase().includes(q));
        });
    }, [staffs, search, typeFilter, statusFilter, genderFilter, nationalityFilter]);

    const hasFilters =
        search !== '' ||
        typeFilter !== '' ||
        statusFilter !== '' ||
        genderFilter !== '' ||
        nationalityFilter !== '';

    const clearFilters = () => {
        setSearch('');
        setTypeFilter('');
        setStatusFilter('');
        setGenderFilter('');
        setNationalityFilter('');
    };

    const form = useForm(empty);
    const editingSelf = editing?.id === currentUserId;

    // keeps the combined "+63 9171234567" value in the form in sync
    const updatePhone = (iso: string, local: string) => {
        const digits = local.replace(/\D/g, '').replace(/^0+/, '');
        const country = findCountryByIso(iso);

        setPhoneCountry(iso);
        setPhoneLocal(digits);
        form.setData('phone_number', digits ? `${country.dial} ${digits}` : '');
    };

    const openAdd = () => {
        form.setData(empty);
        form.clearErrors();
        setPhoneCountry(defaultCountry);
        setPhoneLocal('');
        setEditing(null);
        setFormOpen(true);
    };

    const openEdit = (staff: Staff) => {
        const phone = parsePhone(staff.phone_number);
        const country = findCountryByIso(phone.iso);

        form.clearErrors();
        form.setData({
            name: staff.name,
            email: staff.email,
            password: '',
            gender: staff.gender ?? '',
            date_of_birth: staff.date_of_birth ? staff.date_of_birth.slice(0, 10) : '',
            phone_number: phone.local ? `${country.dial} ${phone.local}` : '',
            residential_address: staff.residential_address ?? '',
            country_code: staff.country_code ?? '',
            state_code: staff.state_code ?? '',
            city: staff.city ?? '',
            district: staff.district ?? '',
            postal_code: staff.postal_code ?? '',
            street: staff.street ?? '',
            nationality: staff.nationality ?? '',
            status: staff.status,
            type: staff.type,
        });
        setPhoneCountry(phone.iso);
        setPhoneLocal(phone.local);
        setEditing(staff);
        setFormOpen(true);
    };

    const submit = (e: React.FormEvent) => {
        e.preventDefault();
        const options = {
            preserveScroll: true,
            onSuccess: () => {
                setFormOpen(false);
                form.reset();
            },
        };

        if (editing) {
            form.put(`/staffs/${editing.id}`, options);
        } else {
            form.post('/staffs', options);
        }
    };

    const confirmDelete = () => {
        if (!deleting) return;
        router.delete(`/staffs/${deleting.id}`, {
            preserveScroll: true,
            onSuccess: () => setDeleting(null),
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

    return (
        <>
            <Head title="Staffs" />

            <div className="p-4">
                <div className="overflow-hidden rounded-xl border border-black/10 bg-white shadow-sm dark:border-white/10 dark:bg-black">
                    {/* Header */}
                    <div className="relative flex items-center justify-between gap-4 border-b border-black/10 p-5 dark:border-white/10">
                        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-pink-500 via-fuchsia-500 to-purple-500" />
                        <div className="flex items-center gap-3">
                            <div className="flex size-10 items-center justify-center rounded-full bg-pink-500/10 text-pink-600 ring-1 ring-pink-500/20 dark:text-pink-400">
                                <ShieldCheck className="size-5" />
                            </div>
                            <div>
                                <h1 className="text-xl font-semibold">Staffs</h1>
                                <p className="text-sm text-black/60 dark:text-white/60">
                                    {hasFilters
                                        ? `${filtered.length} of ${staffs.length} shown`
                                        : `${staffs.length} total`}
                                </p>
                            </div>
                        </div>
                        <Button onClick={openAdd}>
                            <Plus className="size-4" />
                            Add Staff
                        </Button>
                    </div>

                    {/* Search + filters */}
                    <div className="flex flex-wrap items-center gap-3 border-b border-black/10 p-4 dark:border-white/10">
                        <div className="relative min-w-60 flex-1">
                            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-black/50 dark:text-white/50" />
                            <Input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search name, email, phone, nationality, address..."
                                className="pl-9"
                            />
                        </div>

                        <select
                            aria-label="Filter by type"
                            className={`${fieldClass} sm:w-36`}
                            value={typeFilter}
                            onChange={(e) => setTypeFilter(e.target.value)}
                        >
                            <option value="">All types</option>
                            <option value="admin">Admin</option>
                            <option value="staff">Staff</option>
                        </select>

                        <select
                            aria-label="Filter by status"
                            className={`${fieldClass} sm:w-36`}
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                        >
                            <option value="">All status</option>
                            <option value="active">Active</option>
                            <option value="inactive">Inactive</option>
                        </select>

                        <select
                            aria-label="Filter by gender"
                            className={`${fieldClass} sm:w-36`}
                            value={genderFilter}
                            onChange={(e) => setGenderFilter(e.target.value)}
                        >
                            <option value="">All genders</option>
                            <option value="male">Male</option>
                            <option value="female">Female</option>
                            <option value="other">Other</option>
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
                                    <th className="px-5 py-3 font-medium">Name</th>
                                    <th className="px-5 py-3 font-medium">Email</th>
                                    <th className="px-5 py-3 font-medium">Gender</th>
                                    {/* <th className="px-5 py-3 font-medium">Date of birth</th> */}
                                    <th className="px-5 py-3 font-medium">Phone</th>
                                    <th className="px-5 py-3 font-medium">Nationality</th>
                                    <th className="px-5 py-3 font-medium">Address</th>
                                    <th className="px-5 py-3 font-medium">Type</th>
                                    <th className="px-5 py-3 font-medium">Status</th>
                                    <th className="px-5 py-3 text-right font-medium">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-black/10 dark:divide-white/10">
                                {filtered.length === 0 && (
                                    <tr>
                                        <td colSpan={11} className="px-5 py-12 text-center text-black/50 dark:text-white/50">
                                            {staffs.length === 0
                                                ? 'No staff yet. Click "Add Staff" to create one.'
                                                : 'No staff match your search or filters.'}
                                        </td>
                                    </tr>
                                )}

                                {filtered.map((staff) => (
                                    <tr key={staff.id} className="transition hover:bg-pink-500/5">
                                        <td className="px-5 py-3 font-mono text-black/60 dark:text-white/60">
                                            #{staff.id}
                                        </td>
                                        <td className="px-5 py-3">
                                            <div className="flex items-center gap-3">
                                                <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-pink-500 to-purple-500 text-xs font-semibold text-white">
                                                    {staff.name.charAt(0).toUpperCase()}
                                                </div>
                                                <span className="font-medium whitespace-nowrap">{staff.name}</span>
                                                {staff.id === currentUserId && (
                                                    <span className="rounded-full bg-pink-500/10 px-2 py-0.5 text-xs text-pink-600 dark:text-pink-400">
                                                        You
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-5 py-3 text-black/70 dark:text-white/70">
                                            {staff.email}
                                        </td>
                                        <td className="px-5 py-3 whitespace-nowrap capitalize">
                                            {staff.gender || '—'}
                                        </td>
                                        {/* <td className="px-5 py-3 whitespace-nowrap">
                                            {formatDate(staff.date_of_birth)}
                                        </td> */}
                                        <td className="px-5 py-3 whitespace-nowrap">
                                            {staff.phone_number || '—'}
                                        </td>
                                        <td className="px-5 py-3 whitespace-nowrap">
                                            {staff.nationality || '—'}
                                        </td>
                                        <td
                                            className="max-w-56 truncate px-5 py-3"
                                            title={staff.residential_address ?? ''}
                                        >
                                            {staff.residential_address || '—'}
                                        </td>
                                        <td className="px-5 py-3">
                                            <TypeBadge type={staff.type} />
                                        </td>
                                        <td className="px-5 py-3">
                                            <StatusBadge status={staff.status} />
                                        </td>
                                        <td className="px-5 py-3">
                                            <div className="flex justify-end gap-2">
                                                <Button variant="outline" size="sm" onClick={() => setViewing(staff)}>
                                                    <Eye className="size-4" />
                                                    Show
                                                </Button>
                                                {/* <Button variant="outline" size="sm" onClick={() => openEdit(staff)}>
                                                    <Pencil className="size-4" />
                                                    Edit
                                                </Button> */}
                                                <Button
                                                    variant="destructive"
                                                    size="sm"
                                                    disabled={staff.id === currentUserId}
                                                    onClick={() => setDeleting(staff)}
                                                >
                                                    <Trash2 className="size-4" />
                                                    Delete
                                                </Button>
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
            <Dialog open={!!viewing} onOpenChange={(open) => !open && setViewing(null)}>
                <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
                    {viewing && (
                        <>
                            <DialogHeader>
                                <DialogTitle>Staff details</DialogTitle>
                                <DialogDescription>
                                    All information saved for this staff member.
                                </DialogDescription>
                            </DialogHeader>

                            <div className="flex items-center gap-4 rounded-lg border border-black/10 p-4 dark:border-white/10">
                                <div className="flex size-14 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-pink-500 to-purple-500 text-xl font-semibold text-white">
                                    {viewing.name.charAt(0).toUpperCase()}
                                </div>
                                <div className="min-w-0">
                                    <p className="truncate text-lg font-semibold">{viewing.name}</p>
                                    <p className="truncate text-sm text-black/60 dark:text-white/60">
                                        {viewing.email}
                                    </p>
                                    <div className="mt-2 flex gap-2">
                                        <TypeBadge type={viewing.type} />
                                        <StatusBadge status={viewing.status} />
                                    </div>
                                </div>
                            </div>

                            <dl className="grid gap-4 sm:grid-cols-2">
                                <Detail label="ID">#{viewing.id}</Detail>
                                <Detail label="Gender">
                                    <span className="capitalize">{viewing.gender}</span>
                                </Detail>
                                <Detail label="Date of birth">
                                    {viewing.date_of_birth ? formatDate(viewing.date_of_birth) : null}
                                </Detail>
                                <Detail label="Phone number">{viewing.phone_number}</Detail>
                                <Detail label="Nationality">{viewing.nationality}</Detail>
                                <Detail label="Email">{viewing.email}</Detail>
                                <div className="sm:col-span-2">
                                    <Detail label="Residential address">{viewing.residential_address}</Detail>
                                </div>
                            </dl>

                            <DialogFooter>
                                <Button variant="outline" onClick={() => setViewing(null)}>
                                    Close
                                </Button>
                                <Button
                                    onClick={() => {
                                        const staff = viewing;
                                        setViewing(null);
                                        openEdit(staff);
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
                <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
                    <form onSubmit={submit} className="space-y-4">
                        <DialogHeader>
                            <DialogTitle>{editing ? 'Edit Staff' : 'Add Staff'}</DialogTitle>
                            <DialogDescription>
                                {editing
                                    ? 'Update the details. Leave the password empty to keep it.'
                                    : 'Create a new account for a staff member.'}
                            </DialogDescription>
                        </DialogHeader>

                        <div className="grid gap-4 sm:grid-cols-2">
                            {text('name', 'Full name')}
                            {text('email', 'Email', 'email')}

                            <div className="sm:col-span-2">
                                {text(
                                    'password',
                                    editing ? 'Password (optional)' : 'Password',
                                    'password',
                                )}
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="gender">Gender</Label>
                                <select
                                    id="gender"
                                    className={fieldClass}
                                    value={form.data.gender}
                                    onChange={(e) => form.setData('gender', e.target.value)}
                                >
                                    <option value="">Select gender</option>
                                    <option value="male">Male</option>
                                    <option value="female">Female</option>
                                    <option value="other">Other</option>
                                </select>
                                <InputError message={form.errors.gender} />
                            </div>

                            {text('date_of_birth', 'Date of birth', 'date')}

                            <div className="grid gap-2 sm:col-span-2">
                                <Label htmlFor="nationality">Nationality</Label>
                                <select
                                    id="nationality"
                                    className={fieldClass}
                                    value={form.data.nationality}
                                    onChange={(e) => form.setData('nationality', e.target.value)}
                                >
                                    <option value="">Select nationality</option>
                                    {nationalities.map((name) => (
                                        <option key={name} value={name}>
                                            {name}
                                        </option>
                                    ))}
                                </select>
                                <InputError message={form.errors.nationality} />
                            </div>

                            <div className="grid gap-2 sm:col-span-2">
                                <Label htmlFor="phone_number">Phone number</Label>
                                <div className="flex gap-2">
                                    <select
                                        aria-label="Country code"
                                        className={phoneSelectClass}
                                        value={phoneCountry}
                                        onChange={(e) => updatePhone(e.target.value, phoneLocal)}
                                    >
                                        {countries.map((c) => (
                                            <option key={c.iso} value={c.iso}>
                                                {c.name} ({c.dial})
                                            </option>
                                        ))}
                                    </select>
                                    <Input
                                        id="phone_number"
                                        type="tel"
                                        inputMode="numeric"
                                        placeholder="9171234567"
                                        value={phoneLocal}
                                        onChange={(e) => updatePhone(phoneCountry, e.target.value)}
                                    />
                                </div>
                                <p className="text-xs text-black/50 dark:text-white/50">
                                    Enter the number without the leading 0.
                                </p>
                                <InputError message={form.errors.phone_number} />
                            </div>

                            <div className="grid gap-2 sm:col-span-2">
                                <Label>Residential address</Label>
                                <AddressInput
                                    value={{
                                        country_code: form.data.country_code,
                                        state_code: form.data.state_code,
                                        city: form.data.city,
                                        district: form.data.district,
                                        postal_code: form.data.postal_code,
                                        street: form.data.street,
                                        address: form.data.residential_address,
                                    }}
                                    onChange={({ address, ...parts }) =>
                                        form.setData((data) => ({ ...data, ...parts, residential_address: address }))
                                    }
                                    error={form.errors.residential_address}
                                />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="type">Type</Label>
                                <select
                                    id="type"
                                    className={fieldClass}
                                    value={form.data.type}
                                    onChange={(e) => form.setData('type', e.target.value)}
                                >
                                    <option value="staff">Staff</option>
                                    <option value="admin">Admin</option>
                                </select>
                                <InputError message={form.errors.type} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="status">Status</Label>
                                <select
                                    id="status"
                                    className={fieldClass}
                                    value={form.data.status}
                                    disabled={editingSelf}
                                    onChange={(e) => form.setData('status', e.target.value)}
                                >
                                    <option value="active">Active</option>
                                    <option value="inactive">Inactive</option>
                                </select>
                                {editingSelf && (
                                    <p className="text-xs text-black/50 dark:text-white/50">
                                        You can't deactivate your own account.
                                    </p>
                                )}
                                <InputError message={form.errors.status} />
                            </div>
                        </div>

                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setFormOpen(false)}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={form.processing}>
                                {editing ? 'Save changes' : 'Add staff'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Delete confirmation */}
            <Dialog open={!!deleting} onOpenChange={(open) => !open && setDeleting(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Delete staff?</DialogTitle>
                        <DialogDescription>
                            This will permanently delete {deleting?.name}'s account. This can't be undone.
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

Staffs.layout = {
    breadcrumbs: [{ title: 'Staffs', href: '/staffs' }],
};