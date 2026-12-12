'use client';
import type { CoachHint } from '@/lib/models';

/** The coach's voice beside the answer box. Calm, dismissible, never blocks the learner. */
export function CoachNudge({ hint, busy, onDismiss, onAsk }: { hint: CoachHint | null; busy: boolean; onDismiss: () => void; onAsk: () => void }) {
  return (
    <aside aria-live="polite" aria-label="Coach" style={{ display: 'grid', gap: 8 }}>
      {hint?.hint && (
        <div style={{ background: 'var(--cx-tint)', border: '1px solid var(--cx-glow-soft)', borderRadius: 14, padding: '12px 14px', fontSize: 14, lineHeight: 1.5, animation: 'cx-in .25s ease-out' }}>
          <div style={{ fontFamily: 'var(--cx-mono)', fontSize: 11, letterSpacing: '.12em', textTransform: 'uppercase', color: 'var(--cx-accent-deep)', marginBottom: 4 }}>Coach</div>
          {hint.hint}
          <div style={{ marginTop: 8 }}><button onClick={onDismiss} style={{ background: 'none', border: 0, color: 'var(--cx-muted)', cursor: 'pointer', fontSize: 13, padding: 0 }}>Got it</button></div>
        </div>
      )}
      <button className="cx-btn cx-btn--ghost" style={{ justifySelf: 'start', padding: '6px 14px', fontSize: 13 }} onClick={onAsk} disabled={busy}>{busy ? 'Thinking…' : 'Nudge me'}</button>
      <style>{`@keyframes cx-in{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}@media (prefers-reduced-motion:reduce){*{animation:none!important}}`}</style>
    </aside>
  );
}
