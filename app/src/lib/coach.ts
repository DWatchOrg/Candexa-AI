'use client';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiError, liveApi, post } from './api';
import type { CoachHint } from './models';

export type CoachKind = 'open' | 'assignment';
export type CoachTrigger = 'step_start' | 'stalled' | 'weak_draft' | 'asked';
export const STALL_MS = 45_000;
export const THIN_ANSWER_CHARS = 40;

/** True when an answer is too thin to be worth submitting: very short, so a nudge before moving on helps. Pure so it can be tested. */
export const isThinAnswer = (draft: string) => draft.trim().length < THIN_ANSWER_CHARS;

/**
 * Proactive coaching for one simulation step. The app does not wait to be asked:
 *  - when the step opens it shows a free tip,
 *  - after 45 seconds without typing it offers a nudge,
 *  - on Next with a thin answer it nudges once before moving on,
 *  - the learner can always press "Nudge me".
 * Backend rules (limits, no hints on assessments, never revealing answers) live in the API; this hook only reacts to its answers.
 */
export function useCoach(opts: { kind: CoachKind; runId: string; step: number; draft: string; enabled?: boolean }) {
  const { kind, runId, step, draft, enabled = true } = opts;
  const [hint, setHint] = useState<CoachHint | null>(null);
  const [available, setAvailable] = useState(enabled && liveApi);
  const [busy, setBusy] = useState(false);
  const thinShown = useRef<number | null>(null);
  const draftRef = useRef(draft); draftRef.current = draft;

  const ask = useCallback(async (trigger: CoachTrigger): Promise<CoachHint | null> => {
    if (!available) return null;
    setBusy(true);
    try {
      const r = await post<CoachHint>('/v1/coach/hint', { kind, runId, step, trigger, draft: draftRef.current.slice(0, 3000) });
      if (r.hint) setHint(r); return r;
    } catch (e) { if (e instanceof ApiError && (e.code === 'coach_unavailable' || e.status === 404)) setAvailable(false); return null; }
    finally { setBusy(false); }
  }, [available, kind, runId, step]);

  // New step: clear the old nudge and show the free tip.
  useEffect(() => { setHint(null); thinShown.current = null; if (available) void ask('step_start'); }, [step, runId]); // eslint-disable-line react-hooks/exhaustive-deps

  // Idle: any change to the draft resets the timer.
  useEffect(() => {
    if (!available) return;
    const t = setTimeout(() => { void ask('stalled'); }, STALL_MS);
    return () => clearTimeout(t);
  }, [draft, step, available, ask]);

  /** Call before moving on. Returns true when a nudge was shown and the learner should get a moment to revise. */
  const beforeNext = useCallback(async () => {
    if (!available || !isThinAnswer(draftRef.current) || thinShown.current === step) return false;
    thinShown.current = step;
    const r = await ask('weak_draft'); return !!r?.hint;
  }, [available, ask, step]);

  return { hint, available, busy, dismiss: () => setHint(null), nudgeMe: () => ask('asked'), beforeNext };
}
