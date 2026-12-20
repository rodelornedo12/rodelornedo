import { Head, router, useForm, usePage } from '@inertiajs/react';
import { Building2, Eye, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { ReactNode } from 'react';

import PhoneInput from '@/components/phone-input';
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

type Customer = {
    id: number;
    company_name: string;
    industry: string | null;
    contact_person: string | null;
    contact_number: string | null;
    telephone_number: string | null;
    email: string | null;
    address: string | null;
    country_code: string | null;
    state_code: string | null;
    city: string | null;
    district: string | null;
    postal_code: string | null;
    street: string | null;
    status: 'active' | 'inactive';
    notes: string | null;
};

const empty = {
    company_name: '',
    industry: '',
    contact_person: '',
    contact_number: '',
    telephone_number: '',
    email: '',
    address: '',
    country_code: '',
    state_code: '',
    city: '',
    district: '',
    postal_code: '',
    street: '',
    status: 'active',
    notes: '',
};

const fieldClass =
    'w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50';

function StatusBadge({ status }: { status: Customer['status'] }) {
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
            <dd className="mt-1 text-sm font-medium break-words whitespace-pre-wrap">
                {children || '—'}
            </dd>
        </div>
    );
}

export default function Customers({
    customers,
    industries,
}: {
    customers: Customer[];
    industries: string[];
}) {
    const { auth } = usePage<{ auth: { user: { type: string } } }>().props;
    const isAdmin = auth.user.type === 'admin';

    const [formOpen, setFormOpen] = useState(false);
    const [editing, setEditing] = useState<Customer | null>(null);
    const [deleting, setDeleting] = useState<Customer | null>(null);
    const [viewing, setViewing] = useState<Customer | null>(null);

    // search + filters
    const [search, setSearch] = useState('');
    const [industryFilter, setIndustryFilter] = useState('');
    const [statusFilter, setStatusFilter] = useState('');

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();

        return customers.filter((c) => {
            if (industryFilter && c.industry !== industryFilter) return false;
            if (statusFilter && c.status !== statusFilter) return false;

            if (!q) return true;

            return [
                String(c.id),
                c.company_name,
                c.industry,
                c.contact_person,
                c.contact_number,
                c.telephone_number,
                c.email,
                c.address,
            ].some((value) => (value ?? '').toLowerCase().includes(q));
        });
    }, [customers, search, industryFilter, statusFilter]);

    const hasFilters = search !== '' || industryFilter !== '' || statusFilter !== '';

    const clearFilters = () => {
        setSearch('');
        setIndustryFilter('');
        setStatusFilter('');
    };

    const form = useForm(empty);

    const openAdd = () => {
        form.setData(empty);
        form.clearErrors();
        setEditing(null);
        setFormOpen(true);
    };

    const openEdit = (c: Customer) => {
        form.clearErrors();
        form.setData({
            company_name: c.company_name,
            industry: c.industry ?? '',
            contact_person: c.contact_person ?? '',
            contact_number: c.contact_number ?? '',
            telephone_number: c.telephone_number ?? '',
            email: c.email ?? '',
            address: c.address ?? '',
            country_code: c.country_code ?? '',
            state_code: c.state_code ?? '',
            city: c.city ?? '',
            district: c.district ?? '',
            postal_code: c.postal_code ?? '',
            street: c.street ?? '',
            status: c.status,
            notes: c.notes ?? '',
        });
        setEditing(c);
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
            form.put(`/customers/${editing.id}`, options);
        } else {
            form.post('/customers', options);
        }
    };

    const confirmDelete = () => {
        if (!deleting) return;
        router.delete(`/customers/${deleting.id}`, {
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
            <Head title="Customers" />

            <div className="p-4">
                <div className="overflow-hidden rounded-xl border border-black/10 bg-white shadow-sm dark:border-white/10 dark:bg-black">
                    {/* Header */}
                    <div className="relative flex items-center justify-between gap-4 border-b border-black/10 p-5 dark:border-white/10">
                        <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-pink-500 via-fuchsia-500 to-purple-500" />
                        <div className="flex items-center gap-3">
                            <div className="flex size-10 items-center justify-center rounded-full bg-pink-500/10 text-pink-600 ring-1 ring-pink-500/20 dark:text-pink-400">
                                <Building2 className="size-5" />
                            </div>
                            <div>
                                <h1 className="text-xl font-semibold">Customers</h1>
                                <p className="text-sm text-black/60 dark:text-white/60">
                                    {hasFilters
                                        ? `${filtered.length} of ${customers.length} shown`
                                        : `${customers.length} total`}
                                </p>
                            </div>
                        </div>
                        <Button onClick={openAdd}>
                            <Plus className="size-4" />
                            Add Customer
                        </Button>
                    </div>

                    {/* Search + filters */}
                    <div className="flex flex-wrap items-center gap-3 border-b border-black/10 p-4 dark:border-white/10">
                        <div className="relative min-w-60 flex-1">
                            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-black/50 dark:text-white/50" />
                            <Input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search company, contact, email, phone, address..."
                                className="pl-9"
                            />
                        </div>

                        <select
                            aria-label="Filter by industry"
                            className={`${fieldClass} sm:w-56`}
                            value={industryFilter}
                            onChange={(e) => setIndustryFilter(e.target.value)}
                        >
                            <option value="">All industries</option>
                            {industries.map((name) => (
                                <option key={name} value={name}>
                                    {name}
                                </option>
                            ))}
                        </select>

                        <select
                            aria-label="Filter by status"
                            className={`${fieldClass} sm:w-40`}
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                        >
                            <option value="">All status</option>
                            <option value="active">Active</option>
                            <option value="inactive">Inactive</option>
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
                                    <th className="px-5 py-3 font-medium">Company</th>
                                    <th className="px-5 py-3 font-medium">Industry</th>
                                    <th className="px-5 py-3 font-medium">Contact person</th>
                                    <th className="px-5 py-3 font-medium">Contact no.</th>
                                    <th className="px-5 py-3 font-medium">Telephone</th>
                                    <th className="px-5 py-3 font-medium">Email</th>
                                    <th className="px-5 py-3 font-medium">Address</th>
                                    <th className="px-5 py-3 font-medium">Status</th>
                                    <th className="px-5 py-3 text-right font-medium">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-black/10 dark:divide-white/10">
                                {filtered.length === 0 && (
                                    <tr>
                                        <td colSpan={10} className="px-5 py-12 text-center text-black/50 dark:text-white/50">
                                            {customers.length === 0
                                                ? 'No customers yet. Click "Add Customer" to create one.'
                                                : 'No customers match your search or filters.'}
                                        </td>
                                    </tr>
                                )}

                                {filtered.map((c) => (
                                    <tr key={c.id} className="transition hover:bg-pink-500/5">
                                        <td className="px-5 py-3 font-mono text-black/60 dark:text-white/60">
                                            #{c.id}
                                        </td>
                                        <td className="px-5 py-3">
                                            <div className="flex items-center gap-3">
                                                <div className="flex size-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-pink-500 to-purple-500 text-xs font-semibold text-white">
                                                    {c.company_name.charAt(0).toUpperCase()}
                                                </div>
                                                <span className="font-medium whitespace-nowrap">
                                                    {c.company_name}
                                                </span>
                                            </div>
                                        </td>
                                        <td className="px-5 py-3 whitespace-nowrap">{c.industry || '—'}</td>
                                        <td className="px-5 py-3 whitespace-nowrap">{c.contact_person || '—'}</td>
                                        <td className="px-5 py-3 whitespace-nowrap">{c.contact_number || '—'}</td>
                                        <td className="px-5 py-3 whitespace-nowrap">{c.telephone_number || '—'}</td>
                                        <td className="px-5 py-3 text-black/70 dark:text-white/70">{c.email || '—'}</td>
                                        <td className="max-w-56 truncate px-5 py-3" title={c.address ?? ''}>
                                            {c.address || '—'}
                                        </td>
                                        <td className="px-5 py-3">
                                            <StatusBadge status={c.status} />
                                        </td>
                                        <td className="px-5 py-3">
                                            <div className="flex justify-end gap-2">
                                                <Button variant="outline" size="sm" onClick={() => setViewing(c)}>
                                                    <Eye className="size-4" />
                                                    Show
                                                </Button>
                                                {/* <Button variant="outline" size="sm" onClick={() => openEdit(c)}>
                                                    <Pencil className="size-4" />
                                                    Edit
                                                </Button> */}
                                                {isAdmin && (
                                                    <Button variant="destructive" size="sm" onClick={() => setDeleting(c)}>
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
            <Dialog open={!!viewing} onOpenChange={(open) => !open && setViewing(null)}>
                <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
                    {viewing && (
                        <>
                            <DialogHeader>
                                <DialogTitle>Customer details</DialogTitle>
                                <DialogDescription>
                                    All information saved for this customer.
                                </DialogDescription>
                            </DialogHeader>

                            <div className="flex items-center gap-4 rounded-lg border border-black/10 p-4 dark:border-white/10">
                                <div className="flex size-14 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-pink-500 to-purple-500 text-xl font-semibold text-white">
                                    {viewing.company_name.charAt(0).toUpperCase()}
                                </div>
                                <div className="min-w-0">
                                    <p className="truncate text-lg font-semibold">{viewing.company_name}</p>
                                    <p className="truncate text-sm text-black/60 dark:text-white/60">
                                        {viewing.industry || 'No industry set'}
                                    </p>
                                    <div className="mt-2">
                                        <StatusBadge status={viewing.status} />
                                    </div>
                                </div>
                            </div>

                            <dl className="grid gap-4 sm:grid-cols-2">
                                <Detail label="ID">#{viewing.id}</Detail>
                                <Detail label="Industry">{viewing.industry}</Detail>
                                <Detail label="Contact person">{viewing.contact_person}</Detail>
                                <Detail label="Email">{viewing.email}</Detail>
                                <Detail label="Contact number (mobile)">{viewing.contact_number}</Detail>
                                <Detail label="Telephone number">{viewing.telephone_number}</Detail>
                                <div className="sm:col-span-2">
                                    <Detail label="Address">{viewing.address}</Detail>
                                </div>
                                <div className="sm:col-span-2">
                                    <Detail label="Notes">{viewing.notes}</Detail>
                                </div>
                            </dl>

                            <DialogFooter>
                                <Button variant="outline" onClick={() => setViewing(null)}>
                                    Close
                                </Button>
                                <Button
                                    onClick={() => {
                                        const customer = viewing;
                                        setViewing(null);
                                        openEdit(customer);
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
                            <DialogTitle>{editing ? 'Edit Customer' : 'Add Customer'}</DialogTitle>
                            <DialogDescription>
                                {editing ? 'Update the customer details.' : 'Enter the new customer details.'}
                            </DialogDescription>
                        </DialogHeader>

                        <div className="grid gap-4 sm:grid-cols-2">
                            <div className="sm:col-span-2">{text('company_name', 'Company name')}</div>

                            <div className="grid gap-2 sm:col-span-2">
                                <Label htmlFor="industry">Industry type</Label>
                                <select
                                    id="industry"
                                    className={fieldClass}
                                    value={form.data.industry}
                                    onChange={(e) => form.setData('industry', e.target.value)}
                                >
                                    <option value="">Select an industry</option>
                                    {industries.map((name) => (
                                        <option key={name} value={name}>
                                            {name}
                                        </option>
                                    ))}
                                </select>
                                <InputError message={form.errors.industry} />
                            </div>

                            {text('contact_person', 'Contact person')}
                            {text('email', 'Email', 'email')}
                            <div className="grid gap-2 sm:col-span-2">
                                <Label htmlFor="contact_number">Contact number (mobile)</Label>
                                <PhoneInput
                                    id="contact_number"
                                    value={form.data.contact_number}
                                    onChange={(value) => form.setData('contact_number', value)}
                                />
                                <InputError message={form.errors.contact_number} />
                            </div>
                            {text('telephone_number', 'Telephone number', 'tel')}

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

                            <div className="grid gap-2">
                                <Label htmlFor="status">Status</Label>
                                <select
                                    id="status"
                                    className={fieldClass}
                                    value={form.data.status}
                                    onChange={(e) => form.setData('status', e.target.value)}
                                >
                                    <option value="active">Active</option>
                                    <option value="inactive">Inactive</option>
                                </select>
                                <InputError message={form.errors.status} />
                            </div>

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
                        </div>

                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setFormOpen(false)}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={form.processing}>
                                {editing ? 'Save changes' : 'Add customer'}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Delete confirmation */}
            <Dialog open={!!deleting} onOpenChange={(open) => !open && setDeleting(null)}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Delete customer?</DialogTitle>
                        <DialogDescription>
                            This will permanently delete {deleting?.company_name}. This can't be undone.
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

Customers.layout = {
    breadcrumbs: [{ title: 'Customers', href: '/customers' }],
};