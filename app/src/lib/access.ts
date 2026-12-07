// Ported from design/prototype/Candexa App.dc.html (ROLES, NAV, ACCESS, PAGE_TITLE).
export const ROLES = ['Owner', 'Admin', 'Department lead', 'Builder', 'Recruiter', 'Member', 'Auditor'] as const;
export type Role = (typeof ROLES)[number];
export type Persona = Role | 'Employee' | 'Super admin';

export type PageKey =
  | 'dashboard' | 'library' | 'reports' | 'people' | 'training' | 'models' | 'intel' | 'approvals' | 'blueprint'
  | 'studio' | 'integrations' | 'settings' | 'jobs' | 'setup' | 'compare' | 'mybadges';

export const NAV: ReadonlyArray<readonly [PageKey, string]> = [
  ['dashboard', 'Dashboard'], ['library', 'Simulations'], ['reports', 'Reports'], ['people', 'Organisation'],
  ['training', 'Training & SOPs'], ['models', 'Models'], ['intel', 'Intelligence'], ['approvals', 'Suggestions'],
  ['blueprint', 'Blueprint'], ['studio', 'Studio'], ['integrations', 'Integrations'], ['settings', 'Settings'], ['jobs', 'Candidates'],
];

export const PAGE_TITLE: Record<PageKey, string> = {
  mybadges: 'My badges & certificates', jobs: 'Candidates', dashboard: 'Dashboard', library: 'Simulations', setup: 'New simulation',
  reports: 'Report', compare: 'Compare candidates', people: 'Organisation', training: 'Training & SOPs', models: 'Models',
  intel: 'Workspace Intelligence', approvals: 'Suggestions', blueprint: 'Blueprint', studio: 'Studio', integrations: 'Integrations', settings: 'Settings',
};

const ALL = '*' as const;
export const ACCESS: Record<Role, typeof ALL | PageKey[]> = {
  Owner: ALL, Admin: ALL,
  'Department lead': ['jobs', 'dashboard', 'training', 'library', 'setup', 'studio', 'reports', 'compare', 'people', 'intel', 'approvals', 'blueprint', 'settings'],
  Builder: ['dashboard', 'training', 'library', 'setup', 'studio', 'blueprint', 'settings'],
  Recruiter: ['jobs', 'dashboard', 'library', 'reports', 'compare', 'settings'],
  Member: ['dashboard', 'training', 'library', 'settings'],
  Auditor: ['jobs', 'dashboard', 'reports', 'compare', 'people', 'models', 'approvals', 'settings'],
};

// Employee seat inside an enterprise workspace (design: "Employee · Dashboard/Training & SOPs/Organisation/Settings").
export const EMPLOYEE_PAGES: PageKey[] = ['dashboard', 'training', 'library', 'people', 'mybadges', 'settings'];

// Report actions that change a result's status or send it out. Admin-only: nobody marks their own work.
export const ADMIN_ONLY_ACTIONS = ['approve', 'reject', 'override', 'release', 'share', 'push'] as const;
export type AdminAction = (typeof ADMIN_ONLY_ACTIONS)[number];
export function canAct(persona: Persona, _action: AdminAction): boolean {
  return persona === 'Owner' || persona === 'Admin';
}

export function canAccess(persona: Persona, page: PageKey): boolean {
  if (page === 'mybadges') return true;
  if (persona === 'Super admin') return false;
  if (persona === 'Employee') return EMPLOYEE_PAGES.includes(page);
  const a = ACCESS[persona];
  return a === ALL || a.includes(page);
}

export function navFor(persona: Persona): Array<readonly [PageKey, string]> {
  return NAV.filter(([k]) => canAccess(persona, k));
}
