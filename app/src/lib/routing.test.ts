import { describe, expect, it } from 'vitest';
import { routeEmail } from './routing';
import { canAccess, navFor } from './access';

describe('routeEmail (Candexa Test Accounts)', () => {
  it('super admin only for geo@candexa.ai', () => {
    expect(routeEmail('geo@candexa.ai')).toMatchObject({ kind: 'enterprise', persona: 'Super admin' });
    expect(routeEmail('x@candexa.ai').kind).toBe('refused');
  });
  it('personal domains go to Candexa Open with email filled', () => {
    const r = routeEmail('amara.okafor@gmail.com');
    expect(r.kind).toBe('open');
    expect(r.kind === 'open' && r.home).toContain('amara.okafor%40gmail.com');
  });
  it('maya/admin/owner prefixes are Admin, others Employee', () => {
    expect(routeEmail('maya@northwindlabs.com')).toMatchObject({ persona: 'Admin' });
    expect(routeEmail('liam.carter@northwindlabs.com')).toMatchObject({ persona: 'Employee' });
  });
});

describe('access', () => {
  it('admin sees every nav item, member does not see models', () => {
    expect(navFor('Admin')).toHaveLength(13);
    expect(canAccess('Member', 'models')).toBe(false);
  });
  it('employees have no Contribute/studio access', () => { expect(canAccess('Employee', 'studio')).toBe(false); });
});
