// Run: npm i --no-save embedded-postgres && node db/test/rls.mjs  (must NOT run as root; use a normal user)
import EmbeddedPostgres from 'embedded-postgres';
import fs from 'node:fs';
const pg = new EmbeddedPostgres({ databaseDir: '/tmp/candexa-pgtest', user: 'postgres', password: 'x', port: 55433, persistent: false });
await pg.initialise(); await pg.start();
const c = pg.getPgClient(); await c.connect();
try {
  await c.query(fs.readFileSync('new URL('../migrations/0001_init.sql', import.meta.url)','utf8'));
  console.log('MIGRATION OK');
  // RLS isolation test
  await c.query("create role app_login login password 'x' in role candexa_app");
  await c.query("insert into orgs(id,name) values ('00000000-0000-0000-0000-000000000001','A'),('00000000-0000-0000-0000-000000000002','B')");
  await c.query("insert into workspaces(org_id,name) values ('00000000-0000-0000-0000-000000000001','wsA'),('00000000-0000-0000-0000-000000000002','wsB')");
  await c.query("grant select on orgs to candexa_app");
  await c.query("begin; set local role candexa_app; set local app.org_id='00000000-0000-0000-0000-000000000001';");
  const r = await c.query("select name from workspaces"); console.log('org A sees', r.rows.map(x=>x.name));
  await c.query("commit");
} catch (e) { console.log('ERR', e.message); }
await c.end(); await pg.stop();
