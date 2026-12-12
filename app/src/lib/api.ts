// Live API access. When NEXT_PUBLIC_API_URL is unset the app runs on prototype fixtures (sample data).
// Types: request/response shapes come from @candexa/api-client where the contract defines them; view models in lib/models.ts cover the rest until every endpoint has a response schema (tracked in docs/PORTING.md).
export const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? '').replace(/\/$/, '');
export const liveApi = API_URL !== '';

export class ApiError extends Error {
  constructor(public status: number, public code: string, message: string) { super(message); }
}

/** Plain-language messages for the error codes the API returns. Never show raw codes or stack traces. */
export const FRIENDLY: Record<string, string> = {
  ai_not_configured: 'AI is not switched on yet. Your work is saved and will be processed as soon as it is.',
  ai_limit_reached: 'AI has reached its limit for now. Your work is saved; the limit resets soon.',
  ai_unavailable: 'The AI service did not respond. Try again in a minute.',
  payment_required: 'The last payment failed, so changes are paused. Update billing to continue.',
  subscription_canceled: 'This subscription has ended. Reactivate it in billing to continue.',
  no_seats: 'All seats are in use. Add seats in billing first.',
  rate_limited: 'Too many attempts. Please wait a little and try again.',
  csrf: 'Your session needs a refresh. Reload the page.',
  coach_unavailable: 'Coaching is switched off for assessments so results stay comparable.',
  billing_not_configured: 'Billing is not switched on yet.',
  files_not_configured: 'File uploads are not switched on yet.',
  not_approved: 'Approve this report first.',
  self_approval_forbidden: 'You cannot decide on your own result. Another admin must.',
  sole_owner: 'You are the only Owner. Transfer ownership first.',
};
export const messageFor = (e: unknown) => e instanceof ApiError ? (FRIENDLY[e.code] ?? e.message) : 'Something went wrong. Please try again.';

let csrf: string | null = null;
const CSRF_KEY = 'candexa.csrf';
export const setCsrf = (t: string | null) => { csrf = t; try { t ? localStorage.setItem(CSRF_KEY, t) : localStorage.removeItem(CSRF_KEY); } catch {} };
const loadCsrf = () => { if (csrf) return csrf; try { csrf = localStorage.getItem(CSRF_KEY); } catch {} return csrf; };

export async function request<T = unknown>(method: 'GET' | 'POST' | 'PATCH' | 'PUT' | 'DELETE', path: string, body?: unknown): Promise<T> {
  if (!liveApi) throw new ApiError(0, 'offline', 'The live API is not configured.');
  const headers: Record<string, string> = {};
  if (body !== undefined) headers['content-type'] = 'application/json';
  if (method !== 'GET') { const t = loadCsrf(); if (t) headers['x-csrf-token'] = t; }
  let res: Response;
  try { res = await fetch(`${API_URL}${path}`, { method, headers, credentials: 'include', body: body === undefined ? undefined : JSON.stringify(body) }); }
  catch { throw new ApiError(0, 'network', 'Could not reach Candexa. Check your connection.'); }
  if (res.status === 204) return undefined as T;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const d = (data as { code?: string; message?: string | string[] }) ?? {};
    throw new ApiError(res.status, d.code ?? `http_${res.status}`, Array.isArray(d.message) ? d.message.join(' ') : d.message ?? 'Request failed.');
  }
  return data as T;
}
export const get = <T,>(p: string) => request<T>('GET', p);
export const post = <T,>(p: string, b: unknown = {}) => request<T>('POST', p, b);
export const patch = <T,>(p: string, b: unknown) => request<T>('PATCH', p, b);

/** Called once when the app loads with an existing cookie: the browser keeps only the token, the server keeps its hash, so fetch a fresh one. */
export async function refreshCsrf() { const r = await get<{ csrf: string }>('/v1/auth/csrf'); setCsrf(r.csrf); return r.csrf; }
