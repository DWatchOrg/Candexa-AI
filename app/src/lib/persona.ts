import type { Persona } from './access';
import type { Me } from './models';

export type Landing = { kind: 'enterprise'; persona: Persona; home: string } | { kind: 'open'; home: string } | { kind: 'no-workspace'; home: string };

/** Production routing: the API decides the persona from seat and role records. The app only maps names and picks a home page. */
export function landingFor(me: Me): Landing {
  if (me.persona === 'Super admin') return { kind: 'enterprise', persona: 'Super admin', home: '/app/super' };
  if (me.persona === 'Open candidate') return { kind: 'open', home: '/open' };
  if (me.persona === 'No workspace' || !me.role) return { kind: 'no-workspace', home: '/app/onboarding' };
  const persona: Persona = me.role === 'Member' ? 'Employee' : (me.role as Persona);
  return { kind: 'enterprise', persona, home: '/app/dashboard' };
}
