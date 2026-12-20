import { useState } from 'react';

import { Input } from '@/components/ui/input';
import {
    countries,
    defaultCountry,
    findCountryByDial,
    findCountryByIso,
} from '@/data/countries';

const parsePhone = (value: string) => {
    if (!value) return { iso: defaultCountry, local: '' };

    if (value.startsWith('+')) {
        const [dial, ...rest] = value.split(' ');
        const country = findCountryByDial(dial);
        if (country) {
            return { iso: country.iso, local: rest.join('').replace(/\D/g, '') };
        }
    }

    return {
        iso: defaultCountry,
        local: value.replace(/\D/g, '').replace(/^0+/, ''),
    };
};

export default function PhoneInput({
    id,
    value,
    onChange,
}: {
    id: string;
    value: string;
    onChange: (value: string) => void;
}) {
    const [phone, setPhone] = useState(() => parsePhone(value));

    const update = (iso: string, local: string) => {
        const digits = local.replace(/\D/g, '').replace(/^0+/, '');

        setPhone({ iso, local: digits });
        onChange(digits ? `${findCountryByIso(iso).dial} ${digits}` : '');
    };

    return (
        <div className="flex gap-2">
            <select
                aria-label="Country code"
                className="w-44 shrink-0 rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 sm:w-64"
                value={phone.iso}
                onChange={(e) => update(e.target.value, phone.local)}
            >
                {countries.map((c) => (
                    <option key={c.iso} value={c.iso}>
                        {c.name} ({c.dial})
                    </option>
                ))}
            </select>
            <Input
                id={id}
                type="tel"
                inputMode="numeric"
                placeholder="9171234567"
                value={phone.local}
                onChange={(e) => update(phone.iso, e.target.value)}
            />
        </div>
    );
}