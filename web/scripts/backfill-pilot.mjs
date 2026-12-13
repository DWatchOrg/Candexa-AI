// One-off: copies everyone who already joined the waitlist or asked for a demo into the platform's Pilot access list (Super admin > Pilot access).
// Safe to run twice: the platform keeps one row per email and never changes an approved person. Prints counts only, never emails.
// Run on the droplet:  set -a; . /opt/candexa/.env; set +a; cd /opt/candexa/app && node scripts/backfill-pilot.mjs
import pg from 'pg';
const url = process.env.DATABASE_URL; if (!url) { console.error('DATABASE_URL missing'); process.exit(1); }
const pool = new pg.Pool({ connectionString: url.replace(/[?&]sslmode=[^&]*/, ''), ssl: url.includes('localhost') ? false : { rejectUnauthorized: false } });
const API = (process.env.PLATFORM_API_URL || 'https://api.candexa.ai') + '/v1/pilot/request';
const { rows } = await pool.query(`SELECT email, name, company, role, created_at FROM waitlist UNION ALL SELECT email, name, company, role, created_at FROM demo_requests ORDER BY created_at`);
const seen = new Set(); let ok = 0, bad = 0;
for (const r of rows) {
  const email = String(r.email || '').trim().toLowerCase(); if (!email || seen.has(email)) continue; seen.add(email);
  const res = await fetch(API, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ email, name: r.name || undefined, company: r.company || undefined, role: r.role || undefined }) }).catch(() => null);
  if (res && res.status === 202) ok++; else bad++;
}
console.log(`rows read: ${rows.length}, unique people: ${seen.size}, sent: ${ok}, failed: ${bad}`);
await pool.end();
