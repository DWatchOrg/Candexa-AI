'use client';
import { Kpi, PageHeader } from '@/components/ui';

// Super admin: platform totals only, no organisation data (design: "Super admin console").
export default function Super() {
  return (
    <>
      <PageHeader title="Usage" blurb="Platform totals only. No organisation data is shown here." />
      <div className="cx-grid cx-grid--kpi">
        <Kpi label="Organisations" value="—" /><Kpi label="Simulations run (30d)" value="—" /><Kpi label="Active seats" value="—" /><Kpi label="Model calls (customer keys)" value="—" />
      </div>
    </>
  );
}
