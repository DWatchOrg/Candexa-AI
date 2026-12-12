'use client';
import { useEffect, useMemo, useState } from 'react';
import { countryList, guessCountry } from '@/lib/countries';

/** Required on Candexa Open sign-up. Pre-selected from the browser language; the person can change it. */
export function CountrySelect({ value, onChange }: { value: string; onChange: (code: string) => void }) {
  const list = useMemo(() => countryList(), []);
  const [touched, setTouched] = useState(false);
  useEffect(() => { if (!value && !touched) { const g = guessCountry(); if (g) onChange(g); } }, [value, touched, onChange]);
  return (
    <label style={{ display: 'grid', gap: 6, fontSize: 14, fontWeight: 500 }}>Country
      <select className="cx-input" value={value} required onChange={(e) => { setTouched(true); onChange(e.target.value); }}>
        <option value="" disabled>Select your country</option>
        {list.map((c) => <option key={c.code} value={c.code}>{c.name}</option>)}
      </select>
    </label>
  );
}
