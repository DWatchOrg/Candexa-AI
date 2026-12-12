'use client';
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { Persona } from './access';
import { ApiError, get, liveApi, post, refreshCsrf, setCsrf } from './api';
import { landingFor } from './persona';
import type { Me } from './models';

export interface Session { email: string; persona: Persona; org: string; name: string; kind?: 'work' | 'open'; home?: string }
const KEY = 'candexa.session';
interface Ctx { session: Session | null; ready: boolean; live: boolean; signIn: (s: Session) => void; signOut: () => Promise<void>; reload: () => Promise<Session | null> }
const C = createContext<Ctx>({ session: null, ready: false, live: false, signIn: () => {}, signOut: async () => {}, reload: async () => null });

function fromMe(me: Me): Session {
  const l = landingFor(me);
  return { email: me.email, name: me.name ?? me.email.split('@')[0], org: me.orgName ?? (me.kind === 'open' ? 'Candexa Open' : 'Candexa'), kind: me.kind, home: l.home, persona: l.kind === 'enterprise' ? l.persona : 'Employee' };
}

/** Live mode (NEXT_PUBLIC_API_URL set): the HttpOnly cookie session is the truth, read from /v1/auth/me. Otherwise the prototype session in localStorage. */
export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);

  const reload = useCallback(async () => {
    if (!liveApi) return null;
    try {
      const me = await get<Me>('/v1/auth/me'); await refreshCsrf();
      const s = fromMe(me); setSession(s); return s;
    } catch (e) { if (e instanceof ApiError && e.status === 401) { setCsrf(null); setSession(null); } return null; }
  }, []);

  useEffect(() => {
    if (liveApi) { void reload().finally(() => setReady(true)); return; }
    try { const v = localStorage.getItem(KEY); if (v) setSession(JSON.parse(v)); } catch {}
    setReady(true);
  }, [reload]);

  const signIn = useCallback((s: Session) => { setSession(s); try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} }, []);
  const signOut = useCallback(async () => {
    if (liveApi) { await post('/v1/auth/logout').catch(() => undefined); setCsrf(null); }
    setSession(null); try { localStorage.removeItem(KEY); } catch {}
  }, []);
  return <C.Provider value={{ session, ready, live: liveApi, signIn, signOut, reload }}>{children}</C.Provider>;
}
export const useSession = () => useContext(C);
