import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsArray, IsEmail, IsIn, IsInt, IsNotEmpty, IsOptional, IsString, IsUrl, Max, Min } from 'class-validator';

export const ROLES = ['Owner', 'Admin', 'Department lead', 'Builder', 'Recruiter', 'Member', 'Auditor'] as const;
export const LEVELS = ['Aware', 'Assisted', 'Fluent', 'Advanced', 'Leading'] as const;
export const DIMENSIONS = ['Problem framing', 'Directing AI', 'Judgment', 'Adaptation', 'Ownership', 'Initiative'] as const;
export const PROVIDERS = ['anthropic', 'openai', 'gemini', 'openrouter'] as const;

export class Page<T> { items: T[]; nextCursor?: string }

export class MagicLinkRequest { @ApiProperty() @IsEmail() email: string }
export class SessionResponse {
  @ApiProperty() email: string;
  @ApiProperty({ enum: [...ROLES, 'Employee', 'Super admin'] }) persona: string;
  @ApiProperty() orgId: string; @ApiProperty() orgName: string; @ApiProperty() name: string;
}

export class WorkspaceDto { @ApiProperty() id: string; @ApiProperty() name: string; @ApiProperty() department: string; @ApiProperty() members: number }
export class CreateWorkspaceDto { @ApiProperty() @IsNotEmpty() @IsString() name: string; @ApiPropertyOptional() @IsOptional() @IsString() department?: string }

export class UserDto {
  @ApiProperty() id: string; @ApiProperty() name: string; @ApiProperty() email: string;
  @ApiProperty({ enum: ROLES }) role: string; @ApiProperty() workspaceIds: string[];
  @ApiPropertyOptional({ enum: LEVELS }) level?: string; @ApiPropertyOptional() baselineValidUntil?: string;
}
export class InviteDto {
  @ApiProperty() @IsEmail() email: string;
  @ApiProperty({ enum: ['team_member', 'candidate'] }) @IsIn(['team_member', 'candidate']) kind: 'team_member' | 'candidate';
  @ApiProperty({ enum: ROLES }) @IsIn([...ROLES]) role: string;
  @ApiPropertyOptional() @IsOptional() @IsString() workspaceId?: string;
}
export class AuditEventDto { @ApiProperty() id: string; @ApiProperty() at: string; @ApiProperty() actor: string; @ApiProperty() action: string; @ApiProperty() target: string }

export class KpiDto { @ApiProperty() label: string; @ApiProperty() value: string; @ApiPropertyOptional() delta?: string }
export class DashboardDto {
  @ApiProperty({ type: [KpiDto] }) kpis: KpiDto[];
  @ApiProperty({ description: 'Percent per level, Aware → Leading', type: [Number] }) levelDistribution: number[];
  @ApiProperty() needingAttention: { userId: string; name: string; note: string }[];
}

export class MissionDto {
  @ApiProperty() id: string; @ApiProperty() name: string; @ApiProperty() tier: string; @ApiProperty() minutes: number; @ApiProperty() blurb: string;
  @ApiProperty({ description: 'Dimension coverage, same order as DIMENSIONS', type: [Number] }) coverage: number[];
  @ApiProperty({ enum: LEVELS }) gate: string;
}
export class SimulationDto { @ApiProperty() id: string; @ApiProperty() name: string; @ApiProperty() version: number; @ApiProperty() status: string; @ApiProperty({ type: [String] }) missionIds: string[] }
export class StudioDraftRequest {
  @ApiProperty({ enum: ['describe', 'upload', 'voice'] }) @IsIn(['describe', 'upload', 'voice']) mode: string;
  @ApiPropertyOptional() @IsOptional() @IsString() text?: string;
  @ApiPropertyOptional({ type: [String] }) @IsOptional() @IsArray() sourceIds?: string[];
}
export class StudioDraftDto { @ApiProperty() id: string; @ApiProperty() status: string; @ApiProperty() piiFlags: string[]; @ApiProperty() spec: Record<string, unknown> }

export class CreateCampaignDto {
  @ApiProperty() @IsNotEmpty() @IsString() name: string;
  @ApiProperty({ type: [String] }) @IsArray() simulationIds: string[];
  @ApiProperty({ enum: ['hire', 'upskill', 'baseline'] }) @IsIn(['hire', 'upskill', 'baseline']) purpose: string;
  @ApiPropertyOptional() @IsOptional() @IsString() modelConnectionId?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() windowEnds?: string;
}
export class CampaignDto { @ApiProperty() id: string; @ApiProperty() name: string; @ApiProperty() purpose: string; @ApiProperty() participants: number; @ApiProperty() completionRate: number }

export class RunEventDto { @ApiProperty() @IsString() type: string; @ApiProperty() @IsString() at: string; @ApiPropertyOptional() payload?: Record<string, unknown> }
export class RunEventBatch { @ApiProperty({ type: [RunEventDto] }) @IsArray() events: RunEventDto[] }

export class ReportDto {
  @ApiProperty() participantId: string; @ApiProperty() name: string; @ApiProperty({ minimum: 0, maximum: 100 }) score: number; @ApiProperty({ enum: LEVELS }) level: string;
  @ApiProperty({ type: [Number] }) dimensions: number[]; @ApiProperty() evidence: string[]; @ApiProperty() integrity: { flags: string[] };
}
export class OverrideDto { @ApiProperty({ minimum: 0, maximum: 100 }) @IsInt() @Min(0) @Max(100) score: number; @ApiProperty() @IsNotEmpty() @IsString() reason: string }

export class ModelConnectionDto {
  @ApiProperty() id: string; @ApiProperty({ enum: PROVIDERS }) provider: string; @ApiProperty() label: string;
  @ApiProperty({ description: 'Keys are write-only; only the last four characters are ever returned.' }) keyLast4: string;
  @ApiProperty() status: string; @ApiProperty() monthlyCap: number; @ApiProperty() spendMtd: number; @ApiPropertyOptional() latencyMs?: number;
}
export class CreateModelConnectionDto {
  @ApiProperty({ enum: PROVIDERS }) @IsIn([...PROVIDERS]) provider: string; @ApiProperty() @IsNotEmpty() @IsString() label: string;
  @ApiProperty({ description: 'Write-only. Encrypted at rest, never returned.' }) @IsNotEmpty() @IsString() apiKey: string;
  @ApiProperty() @IsInt() @Min(0) monthlyCap: number;
}
export class RotateKeyDto { @ApiProperty() @IsNotEmpty() @IsString() apiKey: string }
export class BenchmarkRowDto { @ApiProperty() task: string; @ApiProperty() model: string; @ApiProperty() score: number; @ApiProperty() costPerRun: number; @ApiProperty() latencyMs: number; @ApiProperty() recommended: boolean }
export class RoutingExportDto { @ApiProperty() generatedAt: string; @ApiProperty() routes: { task: string; model: string; fallback: string; evidence: string }[] }

export class IntegrationDto { @ApiProperty() id: string; @ApiProperty() name: string; @ApiProperty() category: string; @ApiProperty() status: string; @ApiProperty() availableFrom: string }
export class TestConnectionResult { @ApiProperty() ok: boolean; @ApiPropertyOptional() message?: string }

export class CreateApiKeyDto { @ApiProperty() @IsNotEmpty() @IsString() name: string; @ApiProperty({ type: [String] }) @IsArray() scopes: string[] }
export class ApiKeyDto { @ApiProperty() id: string; @ApiProperty() name: string; @ApiProperty() prefix: string; @ApiProperty() scopes: string[]; @ApiProperty() createdAt: string; @ApiPropertyOptional() revokedAt?: string }
export class ApiKeyCreated extends ApiKeyDto { @ApiProperty({ description: 'Shown once. Stored hashed.' }) secret: string }

export class CreateWebhookDto { @ApiProperty() @IsUrl({ require_tld: false }) url: string; @ApiProperty({ type: [String] }) @IsArray() events: string[] }
export class WebhookDto { @ApiProperty() id: string; @ApiProperty() url: string; @ApiProperty() events: string[]; @ApiProperty() active: boolean }
export class WebhookDeliveryDto { @ApiProperty() id: string; @ApiProperty() webhookId: string; @ApiProperty() event: string; @ApiProperty() status: number; @ApiProperty() attempts: number; @ApiProperty() at: string }

export class ActivityEventDto { @ApiProperty() @IsString() family: string; @ApiProperty() @IsString() name: string; @ApiProperty() @IsString() source: string; @ApiPropertyOptional() actor?: string; @ApiPropertyOptional() team?: string; @ApiPropertyOptional() tool?: string; @ApiPropertyOptional() model?: string; @ApiPropertyOptional() tokens?: number; @ApiPropertyOptional() cost?: number; @ApiProperty() @IsString() at: string }
export class IngestEvents { @ApiProperty({ type: [ActivityEventDto] }) @IsArray() events: ActivityEventDto[] }
export class UsageDto { @ApiProperty() plan: string; @ApiProperty() simulationsUsed: number; @ApiProperty() simulationsLimit: number; @ApiProperty() overage: number }
