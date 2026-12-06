'use client';
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { Persona } from './access';

export interface Session { email: string; persona: Persona; org: string; name: string }
const KEY = 'candexa.session';
const Ctx = createContext<{ session: Session | null; ready: boolean; signIn: (s: Session) => void; signOut: () => void }>({
  session: null, ready: false, signIn: () => {}, signOut: () => {},
});

/** Prototype session (localStorage). Replaced by API cookie session in phase 2 (see docs/PLAN.md). */
export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    try { const v = localStorage.getItem(KEY); if (v) setSession(JSON.parse(v)); } catch {}
    setReady(true);
  }, []);
  const signIn = useCallback((s: Session) => { setSession(s); try { localStorage.setItem(KEY, JSON.stringify(s)); } catch {} }, []);
  const signOut = useCallback(() => { setSession(null); try { localStorage.removeItem(KEY); } catch {} }, []);
  return <Ctx.Provider value={{ session, ready, signIn, signOut }}>{children}</Ctx.Provider>;
}
export const useSession = () => useContext(Ctx);
