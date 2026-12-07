import { describe, it, expect } from 'vitest';
import { canAccess, canAct, navFor } from './access';

describe('role access', () => {
  it('employees never reach admin pages', () => {
    for (const p of ['reports', 'integrations', 'models', 'studio', 'people', 'jobs', 'approvals'] as const) {
      if (p === 'people') continue; // employees see the org chart view only (EMPLOYEE_PAGES)
      expect(canAccess('Member', p)).toBe(false);
    }
    expect(canAccess('Employee', 'reports')).toBe(false);
    expect(canAccess('Employee', 'integrations')).toBe(false);
  });
  it('only Owner and Admin can approve, release or push', () => {
    for (const a of ['approve', 'reject', 'override', 'release', 'share', 'push'] as const) {
      expect(canAct('Owner', a)).toBe(true);
      expect(canAct('Admin', a)).toBe(true);
      for (const r of ['Department lead', 'Builder', 'Recruiter', 'Member', 'Auditor', 'Employee', 'Super admin'] as const) expect(canAct(r, a)).toBe(false);
    }
  });
  it('recruiter and builder lose integrations and models', () => {
    expect(canAccess('Recruiter', 'integrations')).toBe(false);
    expect(canAccess('Builder', 'models')).toBe(false);
    expect(navFor('Member').map(([k]) => k)).not.toContain('reports');
  });
});
