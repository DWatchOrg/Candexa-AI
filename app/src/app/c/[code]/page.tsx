// Candidate access flow: invite link / code, consent, lobby, briefing (design: "Candidate access"). PRD E6.1–6.6.
export default async function Candidate({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  return (
    <main style={{ maxWidth: 560, margin: '0 auto', padding: '64px 24px', display: 'grid', gap: 16 }}>
      <h1 style={{ margin: 0 }}>Your simulation</h1>
      <p style={{ margin: 0, color: 'var(--cx-muted)' }}>Invite code <code>{code}</code>. Consent, lobby and briefing are ported in phase 2.</p>
    </main>
  );
}
