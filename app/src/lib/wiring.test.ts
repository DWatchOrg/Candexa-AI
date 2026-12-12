import { describe, expect, it } from 'vitest';
import { landingFor } from './persona';
import { ApiError, FRIENDLY, messageFor } from './api';
import { isThinAnswer, STALL_MS } from './coach';
import type { Me } from './models';

const me = (o: Partial<Me>): Me => ({ email: 'a@b.com', name: null, persona: 'Member', orgId: 'o', orgName: 'Org', role: 'Member', platformAdmin: false, kind: 'work', ...o });

describe('persona routing comes from the API, never the email', () => {
  it('super admin, open candidate, no workspace', () => {
    expect(landingFor(me({ persona: 'Super admin', role: null }))).toMatchObject({ kind: 'enterprise', persona: 'Super admin', home: '/app/super' });
    expect(landingFor(me({ persona: 'Open candidate', role: null, kind: 'open' }))).toEqual({ kind: 'open', home: '/open' });
    expect(landingFor(me({ persona: 'No workspace', role: null }))).toMatchObject({ kind: 'no-workspace' });
  });
  it('maps the Member seat to the Employee experience and keeps other roles', () => {
    expect(landingFor(me({ role: 'Member' }))).toMatchObject({ persona: 'Employee' });
    expect(landingFor(me({ role: 'Admin', persona: 'Admin' }))).toMatchObject({ persona: 'Admin', home: '/app/dashboard' });
    expect(landingFor(me({ role: 'Auditor', persona: 'Auditor' }))).toMatchObject({ persona: 'Auditor' });
  });
  it('an email like admin@x.com changes nothing: only role records matter', () => {
    expect(landingFor(me({ email: 'admin@x.com', role: 'Member' }))).toMatchObject({ persona: 'Employee' });
  });
});

describe('friendly errors', () => {
  it('maps API codes to plain language and never leaks raw codes', () => {
    for (const code of ['ai_not_configured', 'ai_limit_reached', 'payment_required', 'no_seats', 'coach_unavailable']) {
      const m = messageFor(new ApiError(402, code, 'raw')); expect(m).toBe(FRIENDLY[code]); expect(m).not.toContain(code);
    }
    expect(messageFor(new ApiError(400, 'something_new', 'Server said this.'))).toBe('Server said this.');
    expect(messageFor(new Error('boom'))).toBe('Something went wrong. Please try again.');
  });
});

describe('proactive coach rules', () => {
  it('flags thin answers and leaves real ones alone', () => {
    expect(isThinAnswer('')).toBe(true); expect(isThinAnswer('   yes  ')).toBe(true);
    expect(isThinAnswer('I would verify the figure against the source report before sending it on.')).toBe(false);
  });
  it('waits 45 seconds before a stalled nudge', () => { expect(STALL_MS).toBe(45000); });
});
