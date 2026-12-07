-- Candexa schema v1: tenancy + RLS. Source: Platform Spec §6. Postgres 16 (DigitalOcean Managed Postgres).
-- Every tenant table carries org_id and ONE policy keyed on current_setting('app.org_id'). The API sets it per request:
--   SET LOCAL app.org_id = '<uuid>';
CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE ROLE candexa_app NOLOGIN;  -- API connects as a login role that is a member of candexa_app (never a superuser; RLS must apply)

CREATE FUNCTION app_org() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT NULLIF(current_setting('app.org_id', true), '')::uuid $$;

-- Tenancy & access
CREATE TABLE orgs (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), name text NOT NULL, domain text, data_region text NOT NULL DEFAULT 'us', created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE users (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), email text NOT NULL UNIQUE, name text, created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE workspaces (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), org_id uuid NOT NULL REFERENCES orgs, name text NOT NULL, department text);
CREATE TABLE memberships (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), org_id uuid NOT NULL REFERENCES orgs, user_id uuid NOT NULL REFERENCES users, workspace_id uuid REFERENCES workspaces,
  role text NOT NULL CHECK (role IN ('Owner','Admin','Department lead','Builder','Recruiter','Member','Auditor')), UNIQUE (org_id, user_id, workspace_id));
CREATE TABLE invites (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), org_id uuid NOT NULL REFERENCES orgs, email text NOT NULL, kind text NOT NULL CHECK (kind IN ('team_member','candidate')), role text, workspace_id uuid, token_hash text NOT NULL, expires_at timestamptz NOT NULL, accepted_at timestamptz);
CREATE TABLE audit_log (id bigserial PRIMARY KEY, org_id uuid NOT NULL REFERENCES orgs, actor_id uuid, action text NOT NULL, target text, meta jsonb NOT NULL DEFAULT '{}', at timestamptz NOT NULL DEFAULT now());
CREATE TABLE subscriptions (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), org_id uuid NOT NULL REFERENCES orgs, stripe_customer_id text, plan text NOT NULL, status text NOT NULL, period_end timestamptz);
CREATE TABLE usage_counters (org_id uuid NOT NULL REFERENCES orgs, period date NOT NULL, kind text NOT NULL, used integer NOT NULL DEFAULT 0, PRIMARY KEY (org_id, period, kind));

-- Models (keys are write-only: encrypted_key is never selected by API read paths)
CREATE TABLE model_connections (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), org_id uuid NOT NULL REFERENCES orgs, workspace_id uuid, provider text NOT NULL, label text NOT NULL, encrypted_key bytea NOT NULL, key_last4 text NOT NULL, monthly_cap numeric(12,2) NOT NULL DEFAULT 0, status text NOT NULL DEFAULT 'pending_validation');
CREATE TABLE model_benchmarks (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), org_id uuid NOT NULL REFERENCES orgs, task text NOT NULL, model text NOT NULL, score numeric, cost_per_run numeric, latency_ms integer, recommended boolean NOT NULL DEFAULT false, run_id uuid);
CREATE TABLE routing_exports (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), org_id uuid NOT NULL REFERENCES orgs, body jsonb NOT NULL, created_at timestamptz NOT NULL DEFAULT now());

-- Studio & library
CREATE TABLE sources (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), org_id uuid NOT NULL REFERENCES orgs, kind text NOT NULL, storage_key text, pii_flags jsonb NOT NULL DEFAULT '[]');
CREATE TABLE blueprints (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), org_id uuid NOT NULL REFERENCES orgs, name text NOT NULL, process_graph jsonb NOT NULL DEFAULT '{}');
CREATE TABLE simulations (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), org_id uuid NOT NULL REFERENCES orgs, name text NOT NULL, status text NOT NULL DEFAULT 'draft');
CREATE TABLE simulation_versions (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), org_id uuid NOT NULL REFERENCES orgs, simulation_id uuid NOT NULL REFERENCES simulations, version int NOT NULL, spec jsonb NOT NULL, rubric jsonb NOT NULL, published_at timestamptz, UNIQUE (simulation_id, version));  -- immutable once published
CREATE TABLE template_catalog (id text PRIMARY KEY, name text NOT NULL, tier text NOT NULL, minutes int, blurb text, coverage int[] NOT NULL, gate text NOT NULL);  -- global read-only, no org_id
CREATE TABLE competencies (id text PRIMARY KEY, name text NOT NULL);  -- global

-- Runs & scoring
CREATE TABLE campaigns (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), org_id uuid NOT NULL REFERENCES orgs, workspace_id uuid, name text NOT NULL, purpose text NOT NULL, simulation_version_id uuid REFERENCES simulation_versions, model_connection_id uuid REFERENCES model_connections, window_ends timestamptz);
CREATE TABLE participants (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), org_id uuid NOT NULL REFERENCES orgs, campaign_id uuid NOT NULL REFERENCES campaigns, user_id uuid REFERENCES users, email text, invite_code text UNIQUE, status text NOT NULL DEFAULT 'invited');
CREATE TABLE runs (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), org_id uuid NOT NULL REFERENCES orgs, participant_id uuid NOT NULL REFERENCES participants, started_at timestamptz, submitted_at timestamptz);
CREATE TABLE run_events (id bigserial, org_id uuid NOT NULL REFERENCES orgs, run_id uuid NOT NULL, type text NOT NULL, payload jsonb NOT NULL DEFAULT '{}', at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY (id, at)) PARTITION BY RANGE (at);
CREATE TABLE scores (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), org_id uuid NOT NULL REFERENCES orgs, run_id uuid NOT NULL REFERENCES runs, total numeric NOT NULL CHECK (total BETWEEN 0 AND 100), dimensions jsonb NOT NULL, judged_pass text);
CREATE TABLE score_overrides (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), org_id uuid NOT NULL REFERENCES orgs, score_id uuid NOT NULL REFERENCES scores, by_user uuid NOT NULL, new_total numeric NOT NULL, reason text NOT NULL, at timestamptz NOT NULL DEFAULT now());
CREATE TABLE reports (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), org_id uuid NOT NULL REFERENCES orgs, participant_id uuid NOT NULL REFERENCES participants, share_token_hash text, body jsonb NOT NULL);
CREATE TABLE participant_baselines (org_id uuid NOT NULL REFERENCES orgs, user_id uuid NOT NULL REFERENCES users, level text NOT NULL, valid_until timestamptz NOT NULL, PRIMARY KEY (org_id, user_id));
CREATE SCHEMA selfid;  -- voluntary self-ID for the four-fifths check; separate schema, no joins from app roles except aggregate views at n>=30
CREATE TABLE selfid.responses (org_id uuid NOT NULL REFERENCES orgs, participant_id uuid PRIMARY KEY, answers jsonb NOT NULL);

-- Listening
CREATE TABLE integrations (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), org_id uuid NOT NULL REFERENCES orgs, kind text NOT NULL, encrypted_tokens bytea, status text NOT NULL DEFAULT 'disconnected');
CREATE TABLE activity_events (id bigserial, org_id uuid NOT NULL REFERENCES orgs, family text NOT NULL, name text NOT NULL, source text NOT NULL, actor text, team text, tool text, model text, tokens bigint, cost numeric, at timestamptz NOT NULL, PRIMARY KEY (id, at)) PARTITION BY RANGE (at);
CREATE TABLE daily_rollups (org_id uuid NOT NULL REFERENCES orgs, day date NOT NULL, team text NOT NULL DEFAULT '', tool text NOT NULL DEFAULT '', model text NOT NULL DEFAULT '', events int NOT NULL, tokens bigint NOT NULL, cost numeric NOT NULL, PRIMARY KEY (org_id, day, team, tool, model));
CREATE TABLE consent_settings (org_id uuid PRIMARY KEY REFERENCES orgs, individual_level boolean NOT NULL DEFAULT false);

-- Hand-off
CREATE TABLE api_keys (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), org_id uuid NOT NULL REFERENCES orgs, name text NOT NULL, prefix text NOT NULL, secret_hash text NOT NULL UNIQUE, scopes text[] NOT NULL, created_at timestamptz NOT NULL DEFAULT now(), revoked_at timestamptz);
CREATE TABLE webhooks (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), org_id uuid NOT NULL REFERENCES orgs, url text NOT NULL, events text[] NOT NULL, signing_secret bytea NOT NULL, active boolean NOT NULL DEFAULT true);
CREATE TABLE webhook_deliveries (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), org_id uuid NOT NULL REFERENCES orgs, webhook_id uuid NOT NULL REFERENCES webhooks, event text NOT NULL, status int, attempts int NOT NULL DEFAULT 0, next_attempt_at timestamptz, at timestamptz NOT NULL DEFAULT now());
CREATE TABLE exports (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), org_id uuid NOT NULL REFERENCES orgs, kind text NOT NULL, storage_key text, schedule text, created_at timestamptz NOT NULL DEFAULT now());

-- RLS: one predicate per tenant table. orgs/users are scoped through memberships in the API layer.
DO $$ DECLARE t text; BEGIN
  FOR t IN SELECT c.table_name FROM information_schema.columns c JOIN information_schema.tables x USING (table_schema, table_name)
           WHERE c.table_schema = 'public' AND c.column_name = 'org_id' AND x.table_type = 'BASE TABLE' LOOP
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', t);
    EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY', t);
    EXECUTE format('CREATE POLICY tenant_isolation ON %I USING (org_id = app_org()) WITH CHECK (org_id = app_org())', t);
    EXECUTE format('GRANT SELECT, INSERT, UPDATE, DELETE ON %I TO candexa_app', t);
  END LOOP;
END $$;
-- audit_log and run_events/activity_events are append-only for the app role:
REVOKE UPDATE, DELETE ON audit_log, activity_events, run_events FROM candexa_app;
