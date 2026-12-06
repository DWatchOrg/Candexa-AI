import { Injectable } from '@nestjs/common';
import { randomBytes, createHash, randomUUID } from 'node:crypto';
import * as D from './dto';

/**
 * In-memory stand-in for the Postgres repositories (db/migrations). Same shapes as the DTOs so controllers
 * do not change when repositories land (docs/PLAN.md phase 2). Never store secrets in plain text here.
 */
@Injectable()
export class Store {
  workspaces: D.WorkspaceDto[] = [{ id: 'ws_ops', name: 'Operations', department: 'Operations', members: 42 }, { id: 'ws_fin', name: 'Finance', department: 'Finance', members: 18 }];
  users: D.UserDto[] = [
    { id: 'u_maya', name: 'Maya Chen', email: 'maya@northwindlabs.com', role: 'Admin', workspaceIds: ['ws_ops', 'ws_fin'], level: 'Advanced' },
    { id: 'u_liam', name: 'Liam Carter', email: 'liam.carter@northwindlabs.com', role: 'Member', workspaceIds: ['ws_ops'], level: 'Fluent' },
  ];
  audit: D.AuditEventDto[] = [];
  missions: D.MissionDto[] = [
    { id: 'T03', name: 'The Clean Invoice', tier: 'Baseline', minutes: 8, blurb: 'Check a supplier invoice against the contract and decide whether to pay.', coverage: [1, 1, 1, 1, 1, 1], gate: 'Aware' },
  ];
  simulations: D.SimulationDto[] = [{ id: 'sim_baseline', name: 'AI Baseline', version: 1, status: 'published', missionIds: ['T03'] }];
  drafts: D.StudioDraftDto[] = [];
  campaigns: D.CampaignDto[] = [];
  models: (D.ModelConnectionDto & { encryptedKey: string })[] = [];
  apiKeys: (D.ApiKeyDto & { hash: string })[] = [];
  webhooks: D.WebhookDto[] = [];
  deliveries: D.WebhookDeliveryDto[] = [];
  events: D.ActivityEventDto[] = [];

  id(prefix: string) { return `${prefix}_${randomUUID().slice(0, 8)}`; }
  hash(s: string) { return createHash('sha256').update(s).digest('hex'); }
  secret() { return 'cx_live_' + randomBytes(24).toString('hex'); }
  log(actor: string, action: string, target: string) { this.audit.unshift({ id: this.id('aud'), at: new Date().toISOString(), actor, action, target }); }
}
