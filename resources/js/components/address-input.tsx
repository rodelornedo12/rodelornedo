import { useEffect, useMemo, useState } from 'react';

import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type Csc = typeof import('country-state-city');

export type AddressValue = {
    country_code: string;
    state_code: string;
    city: string;
    district: string;
    postal_code: string;
    street: string;
    address: string;
};

const fieldClass =
    'w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50';

const OTHER = '__other__';

const byName = (a: { name: string }, b: { name: string }) => a.name.localeCompare(b.name);

export default function AddressInput({
    value,
    onChange,
    error,
}: {
    value: AddressValue;
    onChange: (value: AddressValue) => void;
    error?: string;
}) {
    const [csc, setCsc] = useState<Csc | null>(null);
    const [manualCity, setManualCity] = useState(false);

    // the big country / state / city data loads only when this component is shown
    useEffect(() => {
        let active = true;

        import('country-state-city').then((module) => {
            if (active) setCsc(module);
        });

        return () => {
            active = false;
        };
    }, []);

    const countries = useMemo(
        () => (csc ? [...csc.Country.getAllCountries()].sort(byName) : []),
        [csc],
    );

    const states = useMemo(
        () =>
            csc && value.country_code
                ? [...csc.State.getStatesOfCountry(value.country_code)].sort(byName)
                : [],
        [csc, value.country_code],
    );

    const cities = useMemo(() => {
        if (!csc || !value.country_code) return [];

        let list: { name: string }[] = [];

        if (value.state_code) {
            list = csc.City.getCitiesOfState(value.country_code, value.state_code);
        } else if (states.length === 0) {
            list = csc.City.getCitiesOfCountry(value.country_code) ?? [];
        }

        return Array.from(new Set(list.map((c) => c.name))).sort((a, b) => a.localeCompare(b));
    }, [csc, value.country_code, value.state_code, states.length]);

    if (!csc) {
        return (
            <p className="text-sm text-black/50 dark:text-white/50">Loading address data...</p>
        );
    }

    const parts = {
        country_code: value.country_code,
        state_code: value.state_code,
        city: value.city,
        district: value.district,
        postal_code: value.postal_code,
        street: value.street,
    };

    // updates one or more parts and rebuilds the one-line address
    const update = (patch: Partial<typeof parts>) => {
        const next = { ...parts, ...patch };
        const country = countries.find((c) => c.isoCode === next.country_code)?.name;
        const state = states.find((s) => s.isoCode === next.state_code)?.name;

        const address = [next.street, next.district, next.city, state, next.postal_code, country]
            .filter(Boolean)
            .join(', ');

        onChange({ ...next, address });
    };

    const needsCountry = !value.country_code;
    const needsState = states.length > 0 && !value.state_code;
    const cityListed = cities.includes(value.city);
    const typeCity =
        !needsState && (manualCity || cities.length === 0 || (value.city !== '' && !cityListed));

    return (
        <div className="grid gap-3 sm:grid-cols-2">
            <div className="grid gap-2">
                <Label htmlFor="address-country">Country</Label>
                <select
                    id="address-country"
                    className={fieldClass}
                    value={value.country_code}
                    onChange={(e) => {
                        setManualCity(false);
                        update({ country_code: e.target.value, state_code: '', city: '' });
                    }}
                >
                    <option value="">Select country</option>
                    {countries.map((c) => (
                        <option key={c.isoCode} value={c.isoCode}>
                            {c.name}
                        </option>
                    ))}
                </select>
            </div>

            <div className="grid gap-2">
                <Label htmlFor="address-state">State / Province / Region</Label>
                <select
                    id="address-state"
                    className={fieldClass}
                    disabled={needsCountry || states.length === 0}
                    value={value.state_code}
                    onChange={(e) => {
                        setManualCity(false);
                        update({ state_code: e.target.value, city: '' });
                    }}
                >
                    <option value="">
                        {needsCountry
                            ? 'Select country first'
                            : states.length === 0
                              ? 'Not applicable'
                              : 'Select state / province'}
                    </option>
                    {states.map((s) => (
                        <option key={s.isoCode} value={s.isoCode}>
                            {s.name}
                        </option>
                    ))}
                </select>
            </div>

            <div className="grid gap-2">
                <Label htmlFor="address-city">City / Municipality</Label>
                {typeCity ? (
                    <>
                        <Input
                            id="address-city"
                            placeholder="Type the city or municipality"
                            value={value.city}
                            onChange={(e) => update({ city: e.target.value })}
                        />
                        {cities.length > 0 && (
                            <button
                                type="button"
                                className="text-left text-xs text-pink-600 underline dark:text-pink-400"
                                onClick={() => {
                                    setManualCity(false);
                                    update({ city: '' });
                                }}
                            >
                                Choose from the list instead
                            </button>
                        )}
                    </>
                ) : (
                    <select
                        id="address-city"
                        className={fieldClass}
                        disabled={needsCountry || needsState}
                        value={value.city}
                        onChange={(e) => {
                            if (e.target.value === OTHER) {
                                setManualCity(true);
                                update({ city: '' });
                            } else {
                                update({ city: e.target.value });
                            }
                        }}
                    >
                        <option value="">
                            {needsCountry
                                ? 'Select country first'
                                : needsState
                                  ? 'Select state first'
                                  : 'Select city'}
                        </option>
                        {cities.map((name) => (
                            <option key={name} value={name}>
                                {name}
                            </option>
                        ))}
                        {cities.length > 0 && <option value={OTHER}>My city is not listed...</option>}
                    </select>
                )}
            </div>

            <div className="grid gap-2">
                <Label htmlFor="address-district">Barangay / District / Area</Label>
                <Input
                    id="address-district"
                    value={value.district}
                    onChange={(e) => update({ district: e.target.value })}
                />
            </div>

            <div className="grid gap-2">
                <Label htmlFor="address-postal">Postal code</Label>
                <Input
                    id="address-postal"
                    value={value.postal_code}
                    onChange={(e) => update({ postal_code: e.target.value })}
                />
            </div>

            <div className="grid gap-2">
                <Label htmlFor="address-street">Street and house / building no.</Label>
                <Input
                    id="address-street"
                    value={value.street}
                    onChange={(e) => update({ street: e.target.value })}
                />
            </div>

            {error && <p className="text-sm text-red-600 sm:col-span-2 dark:text-red-400">{error}</p>}
        </div>
    );
}