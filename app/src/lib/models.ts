// View models for responses the contract does not yet describe with schemas. Replace with generated types as DTOs are added (docs/PORTING.md).
export interface Me { email: string; name: string | null; persona: string; orgId: string | null; orgName: string | null; role: string | null; platformAdmin: boolean; kind: 'work' | 'open' }
export interface NotificationItem { id: string; kind: string; title: string; body: string; link: string | null; readAt: string | null; createdAt: string }
export interface NotificationList { unread: number; items: NotificationItem[] }
export interface CoachHint { hint: string | null; source?: 'ai' | 'rule'; remaining?: number; reason?: string }
export interface PracticeNext { focus: { name: string; avg: number; n: number } | null; level: string; recommendations: Array<{ id: string; kind: string; title: string; summary: string; minutes: number; difficulty: string }>; nudges: string[] }
