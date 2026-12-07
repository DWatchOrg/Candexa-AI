import { Body, Controller, Delete, Get, HttpCode, NotFoundException, Param, Post, Query } from '@nestjs/common';
import { ApiCreatedResponse, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Store } from '../common/store';
import * as D from '../common/dto';

const ACTOR = 'u_maya'; // TODO(auth): replace with session principal (docs/PLAN.md phase 2)

@ApiTags('system') @Controller()
export class HealthController { @Get('health') health() { return { ok: true, at: new Date().toISOString() }; } }

@ApiTags('auth') @Controller('v1/auth')
export class AuthController {
  @Post('magic-link') @HttpCode(202) @ApiOperation({ summary: 'Email a sign-in link' }) magicLink(@Body() _b: D.MagicLinkRequest) { return { sent: true }; }
  @Get('me') @ApiOkResponse({ type: D.SessionResponse }) me(): D.SessionResponse { return { email: 'maya@northwindlabs.com', persona: 'Admin', orgId: 'org_northwind', orgName: 'Northwind Labs', name: 'Maya Chen' }; }
}

@ApiTags('tenancy') @Controller('v1')
export class TenancyController {
  constructor(private s: Store) {}
  @Get('workspaces') @ApiOkResponse({ type: [D.WorkspaceDto] }) workspaces() { return this.s.workspaces; }
  @Post('workspaces') @ApiCreatedResponse({ type: D.WorkspaceDto }) createWorkspace(@Body() b: D.CreateWorkspaceDto) {
    const w = { id: this.s.id('ws'), name: b.name, department: b.department ?? b.name, members: 0 }; this.s.workspaces.push(w); this.s.log(ACTOR, 'workspace.created', w.id); return w;
  }
  @Get('users') @ApiOkResponse({ type: [D.UserDto] }) users() { return this.s.users; }
  @Post('invites') @ApiCreatedResponse({ description: 'Invite created' }) invite(@Body() b: D.InviteDto) { this.s.log(ACTOR, 'invite.created', b.email); return { id: this.s.id('inv'), ...b }; }
  @Get('audit-log') @ApiOkResponse({ type: [D.AuditEventDto] }) audit() { return this.s.audit; }
}

@ApiTags('dashboard') @Controller('v1/dashboard')
export class DashboardController {
  @Get() @ApiOkResponse({ type: D.DashboardDto }) get(@Query('from') _f?: string, @Query('to') _t?: string): D.DashboardDto {
    return { kpis: [{ label: 'Fluency Index', value: '58', delta: '+4' }, { label: 'Adoption', value: '71%', delta: '+6 pts' }, { label: 'Efficiency', value: '3.2×' }, { label: 'AI spend', value: '$4,180' }],
      levelDistribution: [14, 22, 34, 21, 9], needingAttention: [{ userId: 'u_liam', name: 'Liam Carter', note: 'Baseline expires in 12 days' }] };
  }
}

@ApiTags('simulations') @Controller('v1')
export class SimulationsController {
  constructor(private s: Store) {}
  @Get('missions') @ApiOkResponse({ type: [D.MissionDto] }) missions() { return this.s.missions; }
  @Get('simulations') @ApiOkResponse({ type: [D.SimulationDto] }) list() { return this.s.simulations; }
  @Get('simulations/:id') @ApiOkResponse({ type: D.SimulationDto }) one(@Param('id') id: string) { const x = this.s.simulations.find((i) => i.id === id); if (!x) throw new NotFoundException(); return x; }
  @Post('studio/drafts') @ApiCreatedResponse({ type: D.StudioDraftDto }) draft(@Body() b: D.StudioDraftRequest): D.StudioDraftDto {
    const d = { id: this.s.id('draft'), status: 'generating', piiFlags: [], spec: { mode: b.mode, text: b.text ?? null } }; this.s.drafts.push(d); return d;
  }
  @Get('studio/drafts') @ApiOkResponse({ type: [D.StudioDraftDto] }) drafts() { return this.s.drafts; }
  @Post('studio/drafts/:id/publish') @ApiCreatedResponse({ type: D.SimulationDto, description: 'Publish creates an immutable version' })
  publish(@Param('id') id: string): D.SimulationDto { const sim = { id: this.s.id('sim'), name: `Draft ${id}`, version: 1, status: 'published', missionIds: [] }; this.s.simulations.push(sim); return sim; }
}

@ApiTags('campaigns') @Controller('v1')
export class CampaignsController {
  constructor(private s: Store) {}
  @Get('campaigns') @ApiOkResponse({ type: [D.CampaignDto] }) list() { return this.s.campaigns; }
  @Post('campaigns') @ApiCreatedResponse({ type: D.CampaignDto }) create(@Body() b: D.CreateCampaignDto) { const c = { id: this.s.id('cmp'), name: b.name, purpose: b.purpose, participants: 0, completionRate: 0 }; this.s.campaigns.push(c); return c; }
  @Post('runs/:id/events') @HttpCode(202) @ApiOperation({ summary: 'Batch run events (append-only run_events)' }) runEvents(@Param('id') _id: string, @Body() b: D.RunEventBatch) { return { accepted: b.events.length }; }
  @Post('runs/:id/submit') @HttpCode(202) submit(@Param('id') _id: string) { return { queuedForScoring: true }; }
}

@ApiTags('reports') @Controller('v1/reports')
export class ReportsController {
  @Get('compare') @ApiOkResponse({ type: [D.ReportDto] }) compare(@Query('ids') ids = ''): D.ReportDto[] { return ids.split(',').filter(Boolean).slice(0, 3).map((id) => this.report(id)); }
  @Get(':participantId') @ApiOkResponse({ type: D.ReportDto }) report(@Param('participantId') id: string): D.ReportDto {
    return { participantId: id, name: 'Amara Okafor', score: 72, level: 'Advanced', dimensions: [78, 70, 74, 65, 80, 66], evidence: [], integrity: { flags: [] } };
  }
  @Post(':participantId/override') @ApiOkResponse({ type: D.ReportDto, description: 'Human override with mandatory reason; audited.' }) override(@Param('participantId') id: string, @Body() b: D.OverrideDto) { return { ...this.report(id), score: b.score }; }
}

@ApiTags('models') @Controller('v1')
export class ModelsController {
  constructor(private s: Store) {}
  private pub = ({ encryptedKey: _k, ...rest }: D.ModelConnectionDto & { encryptedKey: string }): D.ModelConnectionDto => rest;
  @Get('model-connections') @ApiOkResponse({ type: [D.ModelConnectionDto] }) list() { return this.s.models.map(this.pub); }
  @Post('model-connections') @ApiCreatedResponse({ type: D.ModelConnectionDto }) create(@Body() b: D.CreateModelConnectionDto) {
    const m = { id: this.s.id('mdl'), provider: b.provider, label: b.label, keyLast4: b.apiKey.slice(-4), status: 'pending_validation', monthlyCap: b.monthlyCap, spendMtd: 0, encryptedKey: 'TODO:aes-256-gcm' };
    this.s.models.push(m); this.s.log(ACTOR, 'key.added', m.id); return this.pub(m);
  }
  @Post('model-connections/:id/rotate') @ApiOkResponse({ type: D.ModelConnectionDto }) rotate(@Param('id') id: string, @Body() b: D.RotateKeyDto) {
    const m = this.s.models.find((x) => x.id === id); if (!m) throw new NotFoundException(); m.keyLast4 = b.apiKey.slice(-4); this.s.log(ACTOR, 'key.rotated', id); return this.pub(m);
  }
  @Delete('model-connections/:id') @HttpCode(204) remove(@Param('id') id: string) { this.s.models = this.s.models.filter((m) => m.id !== id); this.s.log(ACTOR, 'key.deleted', id); }
  @Get('benchmarks') @ApiOkResponse({ type: [D.BenchmarkRowDto] }) benchmarks(): D.BenchmarkRowDto[] { return []; }
  @Get('benchmarks/routing-export') @ApiOkResponse({ type: D.RoutingExportDto, description: 'Recommend, never switch. JSON for OpenRouter / LiteLLM / Not Diamond.' })
  routing(): D.RoutingExportDto { return { generatedAt: new Date().toISOString(), routes: [] }; }
}

@ApiTags('integrations') @Controller('v1')
export class IntegrationsController {
  constructor(private s: Store) {}
  @Get('integrations') @ApiOkResponse({ type: [D.IntegrationDto] }) list(): D.IntegrationDto[] {
    return [
      { id: 'google', name: 'Google Workspace', category: 'Sign-in', status: 'available', availableFrom: 'Day 1' },
      { id: 'entra', name: 'Microsoft Entra ID', category: 'Sign-in', status: 'available', availableFrom: 'Day 1' },
      { id: 'slack', name: 'Slack / Teams', category: 'Chat', status: 'available', availableFrom: 'Day 7' },
      { id: 'ashby', name: 'Ashby', category: 'ATS', status: 'coming_soon', availableFrom: 'Day 30–45' },
      { id: 'greenhouse', name: 'Greenhouse', category: 'ATS', status: 'coming_soon', availableFrom: 'Day 30–45' },
    ];
  }
  @Post('integrations/:id/test') @HttpCode(200) @ApiOkResponse({ type: D.TestConnectionResult }) test(@Param('id') _id: string): D.TestConnectionResult { return { ok: false, message: 'Not connected' }; }

  @Get('api-keys') @ApiOkResponse({ type: [D.ApiKeyDto] }) keys() { return this.s.apiKeys.map(({ hash: _h, ...k }) => k); }
  @Post('api-keys') @ApiCreatedResponse({ type: D.ApiKeyCreated }) createKey(@Body() b: D.CreateApiKeyDto): D.ApiKeyCreated {
    const secret = this.s.secret(); const k = { id: this.s.id('key'), name: b.name, prefix: secret.slice(0, 12), scopes: b.scopes, createdAt: new Date().toISOString(), hash: this.s.hash(secret) };
    this.s.apiKeys.push(k); const { hash: _h, ...pub } = k; return { ...pub, secret };
  }
  @Delete('api-keys/:id') @HttpCode(204) revoke(@Param('id') id: string) { const k = this.s.apiKeys.find((x) => x.id === id); if (k) k.revokedAt = new Date().toISOString(); }

  @Get('webhooks') @ApiOkResponse({ type: [D.WebhookDto] }) hooks() { return this.s.webhooks; }
  @Post('webhooks') @ApiCreatedResponse({ type: D.WebhookDto }) createHook(@Body() b: D.CreateWebhookDto) { const w = { id: this.s.id('wh'), url: b.url, events: b.events, active: true }; this.s.webhooks.push(w); return w; }
  @Delete('webhooks/:id') @HttpCode(204) removeHook(@Param('id') id: string) { this.s.webhooks = this.s.webhooks.filter((w) => w.id !== id); }
  @Get('webhook-deliveries') @ApiOkResponse({ type: [D.WebhookDeliveryDto] }) deliveries() { return this.s.deliveries; }
  @Post('webhook-deliveries/:id/retry') @HttpCode(202) retry(@Param('id') _id: string) { return { queued: true }; }
}

@ApiTags('events') @Controller('v1')
export class EventsController {
  constructor(private s: Store) {}
  @Post('events') @HttpCode(202) @ApiOperation({ summary: 'Ingest normalised activity events (append-only)' }) ingest(@Body() b: D.IngestEvents) { this.s.events.push(...b.events); return { accepted: b.events.length }; }
  @Get('billing/usage') @ApiOkResponse({ type: D.UsageDto }) usage(): D.UsageDto { return { plan: 'Team', simulationsUsed: 32, simulationsLimit: 50, overage: 0 }; }
  @Post('billing/stripe-webhook') @HttpCode(200) @ApiOperation({ summary: 'Stripe Payment Link webhook: creates org + default workspace. Verify signature.' }) stripe() { return { received: true }; }
}

export const CONTROLLERS = [HealthController, AuthController, TenancyController, DashboardController, SimulationsController, CampaignsController, ReportsController, ModelsController, IntegrationsController, EventsController];
