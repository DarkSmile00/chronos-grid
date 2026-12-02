export type SyncRegionId = 'us-east' | 'eu-central' | 'ap-northeast';

export interface SyncRegionMetrics {
  id: SyncRegionId;
  label: string;
  city: string;
  crdtDeltaMs: number;
  edgeRelayMs: number;
  reconcileMs: number;
}

export const SYNC_REGIONS: readonly SyncRegionMetrics[] = [
  {
    id: 'us-east',
    label: 'US-East',
    city: 'Ashburn',
    crdtDeltaMs: 14,
    edgeRelayMs: 28,
    reconcileMs: 42,
  },
  {
    id: 'eu-central',
    label: 'EU-Central',
    city: 'Frankfurt',
    crdtDeltaMs: 16,
    edgeRelayMs: 31,
    reconcileMs: 46,
  },
  {
    id: 'ap-northeast',
    label: 'AP-Northeast',
    city: 'Tokyo',
    crdtDeltaMs: 18,
    edgeRelayMs: 34,
    reconcileMs: 49,
  },
] as const;

export type QuarterId = 'Q1' | 'Q2' | 'Q3' | 'Q4';

export interface CycleVelocityBar {
  sprint: string;
  completedPoints: number;
  plannedPoints: number;
}

export interface QuarterVelocityData {
  id: QuarterId;
  label: string;
  avgCycleDays: string;
  throughputDelta: string;
  scopeStability: string;
  bars: readonly CycleVelocityBar[];
}

export const VELOCITY_QUARTERS: readonly QuarterVelocityData[] = [
  {
    id: 'Q1',
    label: 'Q1 Cycles',
    avgCycleDays: '2.8d',
    throughputDelta: '+11%',
    scopeStability: '88%',
    bars: [
      { sprint: 'S01', completedPoints: 42, plannedPoints: 48 },
      { sprint: 'S02', completedPoints: 46, plannedPoints: 50 },
      { sprint: 'S03', completedPoints: 51, plannedPoints: 54 },
      { sprint: 'S04', completedPoints: 49, plannedPoints: 52 },
      { sprint: 'S05', completedPoints: 56, plannedPoints: 58 },
      { sprint: 'S06', completedPoints: 58, plannedPoints: 60 },
    ],
  },
  {
    id: 'Q2',
    label: 'Q2 Cycles',
    avgCycleDays: '2.4d',
    throughputDelta: '+18%',
    scopeStability: '91%',
    bars: [
      { sprint: 'S07', completedPoints: 54, plannedPoints: 58 },
      { sprint: 'S08', completedPoints: 59, plannedPoints: 62 },
      { sprint: 'S09', completedPoints: 62, plannedPoints: 64 },
      { sprint: 'S10', completedPoints: 60, plannedPoints: 64 },
      { sprint: 'S11', completedPoints: 67, plannedPoints: 70 },
      { sprint: 'S12', completedPoints: 71, plannedPoints: 72 },
    ],
  },
  {
    id: 'Q3',
    label: 'Q3 Cycles',
    avgCycleDays: '2.1d',
    throughputDelta: '+24%',
    scopeStability: '94%',
    bars: [
      { sprint: 'S13', completedPoints: 64, plannedPoints: 68 },
      { sprint: 'S14', completedPoints: 68, plannedPoints: 70 },
      { sprint: 'S15', completedPoints: 73, plannedPoints: 75 },
      { sprint: 'S16', completedPoints: 71, plannedPoints: 74 },
      { sprint: 'S17', completedPoints: 78, plannedPoints: 80 },
      { sprint: 'S18', completedPoints: 82, plannedPoints: 84 },
    ],
  },
  {
    id: 'Q4',
    label: 'Q4 Cycles',
    avgCycleDays: '1.8d',
    throughputDelta: '+31%',
    scopeStability: '96%',
    bars: [
      { sprint: 'S19', completedPoints: 74, plannedPoints: 76 },
      { sprint: 'S20', completedPoints: 79, plannedPoints: 80 },
      { sprint: 'S21', completedPoints: 84, plannedPoints: 86 },
      { sprint: 'S22', completedPoints: 83, plannedPoints: 85 },
      { sprint: 'S23', completedPoints: 89, plannedPoints: 90 },
      { sprint: 'S24', completedPoints: 94, plannedPoints: 96 },
    ],
  },
] as const;

export function getQuarterVelocity(id: QuarterId): QuarterVelocityData {
  return VELOCITY_QUARTERS.find((q) => q.id === id) ?? VELOCITY_QUARTERS[3];
}

export type WorkspaceRoleId = 'admin' | 'lead' | 'member' | 'guest';

export interface RolePermissionSpec {
  id: WorkspaceRoleId;
  label: string;
  summary: string;
  rights: {
    read: boolean;
    write: boolean;
    releaseGate: boolean;
    billing: boolean;
  };
}

export const ROLE_PERMISSIONS: readonly RolePermissionSpec[] = [
  {
    id: 'admin',
    label: 'Admin',
    summary: 'Full workspace architecture, SSO policy, and seat billing.',
    rights: { read: true, write: true, releaseGate: true, billing: true },
  },
  {
    id: 'lead',
    label: 'Lead',
    summary: 'Cycle locking, cross-squad milestones, and release approval.',
    rights: { read: true, write: true, releaseGate: true, billing: false },
  },
  {
    id: 'member',
    label: 'Member',
    summary: 'Sprint board authoring, focus sessions, and timeline updates.',
    rights: { read: true, write: true, releaseGate: false, billing: false },
  },
  {
    id: 'guest',
    label: 'Guest',
    summary: 'Scoped read access to external milestone boards only.',
    rights: { read: true, write: false, releaseGate: false, billing: false },
  },
] as const;

export interface FootprintMetric {
  label: string;
  value: string;
  sharePercent: number;
}

export const FOOTPRINT_METRICS: readonly FootprintMetric[] = [
  { label: 'Core ES6 Runtime', value: '28.4 kB', sharePercent: 56 },
  { label: 'Compiled Tailwind CSS', value: '9.1 kB', sharePercent: 22 },
  { label: 'Zero External SDKs', value: '0.0 kB', sharePercent: 0 },
  { label: 'Static Edge Assets', value: '11.2 kB', sharePercent: 22 },
] as const;
