// Prototype sign-in routing (design/prototype/Candexa Test Accounts.md).
// PRODUCTION: the API sets role from seat + role records. Never derive role from the email.
import type { Persona } from './access';

const PERSONAL = ['gmail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'icloud.com', 'proton.me', 'protonmail.com'];
export const isPersonalEmail = (raw: string) => PERSONAL.includes(raw.trim().toLowerCase().split('@')[1] ?? '');
export const SUPER_ADMIN_EMAIL = 'geo@candexa.ai';

export type RouteResult =
  | { kind: 'enterprise'; persona: Persona; home: string }
  | { kind: 'open'; email: string; home: string }
  | { kind: 'refused'; reason: string };

export function routeEmail(raw: string): RouteResult {
  const email = raw.trim().toLowerCase();
  const [local, domain] = email.split('@');
  if (!local || !domain) return { kind: 'refused', reason: 'Enter a valid email address.' };
  if (email === SUPER_ADMIN_EMAIL) return { kind: 'enterprise', persona: 'Super admin', home: '/app/super' };
  if (domain === 'candexa.ai') return { kind: 'refused', reason: 'This address cannot sign in here.' };
  if (PERSONAL.includes(domain)) return { kind: 'open', email, home: `/open/sign-in?email=${encodeURIComponent(email)}` };
  if (/^(maya|admin|owner)/.test(local)) return { kind: 'enterprise', persona: 'Admin', home: '/app/dashboard' };
  return { kind: 'enterprise', persona: 'Employee', home: '/app/dashboard' };
}
