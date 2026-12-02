import { useState } from 'react';
import { Check, Minus, RefreshCw, Wifi, WifiOff } from 'lucide-react';
import {
  FOOTPRINT_METRICS,
  ROLE_PERMISSIONS,
  SYNC_REGIONS,
  VELOCITY_QUARTERS,
  getQuarterVelocity,
  type QuarterId,
  type SyncRegionId,
  type WorkspaceRoleId,
} from '../modules/velocity';

type PreviewLayoutMode = 'board' | 'list' | 'grid';

const MODULAR_ITEMS = [
  { code: 'CG-201', title: 'Edge CRDT delta worker', lane: 'Active', points: '5pt' },
  { code: 'CG-204', title: 'Keyboard palette focus trap', lane: 'Review', points: '3pt' },
  { code: 'CG-209', title: 'Static Pages deploy spec', lane: 'Shipped', points: '2pt' },
] as const;

export function BentoGrid() {
  // Card 1: Sub-50ms Sync region switcher
  const [regionId, setRegionId] = useState<SyncRegionId>('us-east');
  const activeRegion = SYNC_REGIONS.find((r) => r.id === regionId) ?? SYNC_REGIONS[0];

  // Card 2: Offline-First interactive queue
  const [isOffline, setIsOffline] = useState(false);
  const [queuedOps, setQueuedOps] = useState(0);
  const [lastSyncedCount, setLastSyncedCount] = useState(14);

  const handleToggleOffline = () => {
    if (isOffline) {
      // Reconnecting flushes queued writes into synced total
      setLastSyncedCount((prev) => prev + queuedOps);
      setQueuedOps(0);
      setIsOffline(false);
    } else {
      setIsOffline(true);
    }
  };

  const handleRecordOfflineEdit = () => {
    if (isOffline) {
      setQueuedOps((prev) => prev + 1);
    } else {
      setLastSyncedCount((prev) => prev + 1);
    }
  };

  // Card 3: Modular Views switcher
  const [viewMode, setViewMode] = useState<PreviewLayoutMode>('list');

  // Card 4: Cycle Velocity quarterly filter
  const [quarter, setQuarter] = useState<QuarterId>('Q4');
  const activeQuarter = getQuarterVelocity(quarter);

  // Card 5: Role Permissions interactive selector
  const [roleId, setRoleId] = useState<WorkspaceRoleId>('lead');
  const activeRole = ROLE_PERMISSIONS.find((r) => r.id === roleId) ?? ROLE_PERMISSIONS[1];

  return (
    <section
      id="grid-system"
      aria-labelledby="bento-heading"
      className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10 py-20 sm:py-24"
    >
      {/* Editorial Section Header */}
      <div className="mb-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
        <div className="lg:col-span-7">
          <p className="font-mono text-xs text-[#f97316] tracking-wide">
            01. Responsive Architecture
          </p>
          <h2
            id="bento-heading"
            className="mt-2 text-3xl sm:text-4xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50 [text-wrap:balance]"
          >
            Six modular primitives locked to a single hairline grid.
          </h2>
        </div>
        <p className="lg:col-span-5 text-sm sm:text-base text-zinc-600 dark:text-zinc-400 leading-relaxed">
          Every surface scales mathematically from 360px mobile viewports to 2560px ultrawide displays without double borders, layout shift, or runtime bloat.
        </p>
      </div>

      {/* Mathematically aligned 12-column Swiss hairline bento container */}
      <div className="grid grid-cols-1 md:grid-cols-6 lg:grid-cols-12 gap-px border border-zinc-200 dark:border-zinc-800 bg-zinc-200 dark:bg-zinc-800">
        {/* CARD 1: Sub-50ms Sync (span 7) */}
        <article className="md:col-span-6 lg:col-span-7 flex flex-col justify-between bg-white dark:bg-[#111115] p-6 sm:p-8">
          <div>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
                  01 · Propagation Engine
                </p>
                <h3 className="mt-1.5 text-xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
                  Sub-50ms Sync
                </h3>
              </div>
              <div className="flex items-center border border-zinc-200 dark:border-zinc-800 divide-x divide-zinc-200 dark:divide-zinc-800">
                {SYNC_REGIONS.map((reg) => {
                  const active = reg.id === regionId;
                  return (
                    <button
                      key={reg.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setRegionId(reg.id)}
                      className={`px-2.5 py-1.5 font-mono text-[11px] transition-colors whitespace-nowrap cursor-pointer ${
                        active
                          ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                          : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-100'
                      }`}
                    >
                      {reg.label}
                    </button>
                  );
                })}
              </div>
            </div>
            <p className="mt-3 max-w-xl text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
              Binary CRDT deltas stream through regional edge relays so task edits, priority shifts, and board reorders converge before the next frame renders.
            </p>
          </div>

          <div className="mt-8 space-y-4">
            {[
              { label: 'Local CRDT delta write', ms: activeRegion.crdtDeltaMs, cap: 50 },
              { label: `Edge relay (${activeRegion.city})`, ms: activeRegion.edgeRelayMs, cap: 50 },
              { label: 'Full peer reconciliation', ms: activeRegion.reconcileMs, cap: 50 },
            ].map((row) => (
              <div key={row.label}>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="text-zinc-700 dark:text-zinc-300">{row.label}</span>
                  <span className="font-mono font-medium text-zinc-950 dark:text-zinc-50 tabular-nums">
                    {row.ms} ms
                  </span>
                </div>
                <div className="h-1.5 w-full bg-zinc-100 dark:bg-zinc-800/90 overflow-hidden">
                  <div
                    style={{ width: `${Math.min(100, (row.ms / row.cap) * 100)}%` }}
                    className="h-full bg-[#f97316] transition-all duration-200"
                  />
                </div>
              </div>
            ))}
          </div>
        </article>

        {/* CARD 2: Offline-First Engine (span 5) */}
        <article className="md:col-span-6 lg:col-span-5 flex flex-col justify-between bg-white dark:bg-[#111115] p-6 sm:p-8">
          <div>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
                  02 · Local Durability
                </p>
                <h3 className="mt-1.5 text-xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
                  Offline-First Engine
                </h3>
              </div>
              <button
                type="button"
                onClick={handleToggleOffline}
                aria-pressed={isOffline}
                className={`inline-flex items-center gap-1.5 border px-3 py-1.5 font-mono text-[11px] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isOffline
                    ? 'border-[#f97316] bg-[#f97316]/10 text-[#f97316]'
                    : 'border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:border-zinc-400 dark:hover:border-zinc-600'
                }`}
              >
                {isOffline ? (
                  <>
                    <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Offline · Reconnect</span>
                  </>
                ) : (
                  <>
                    <Wifi className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Online</span>
                  </>
                )}
              </button>
            </div>
            <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
              Every mutation commits to IndexedDB first. Toggle offline mode to queue local writes and replay them deterministically on reconnect.
            </p>
          </div>

          <div className="mt-8 border-t border-zinc-200 dark:border-zinc-800 pt-5 space-y-4">
            <div className="grid grid-cols-2 divide-x divide-zinc-200 dark:divide-zinc-800 border border-zinc-200 dark:border-zinc-800">
              <div className="p-3.5">
                <span className="block font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                  Queued Writes
                </span>
                <span
                  data-testid="offline-queue-count"
                  className="mt-1 block font-mono text-2xl font-semibold text-zinc-950 dark:text-zinc-50 tabular-nums"
                >
                  {queuedOps}
                </span>
              </div>
              <div className="p-3.5">
                <span className="block font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                  Merged Commits
                </span>
                <span className="mt-1 block font-mono text-2xl font-semibold text-zinc-950 dark:text-zinc-50 tabular-nums">
                  {lastSyncedCount}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleRecordOfflineEdit}
                className="inline-flex items-center gap-1.5 border border-zinc-300 dark:border-zinc-700 px-3 py-1.5 text-xs font-medium text-zinc-900 dark:text-zinc-100 hover:border-[#f97316] transition-colors cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{isOffline ? 'Queue Local Edit' : 'Commit Instant Edit'}</span>
              </button>
              <span className="font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                {isOffline ? 'Click Offline to reconnect & flush' : '0 conflicts'}
              </span>
            </div>
          </div>
        </article>

        {/* CARD 3: Modular Views (span 5) */}
        <article className="md:col-span-6 lg:col-span-5 flex flex-col justify-between bg-white dark:bg-[#111115] p-6 sm:p-8">
          <div>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
                  03 · Projection Layer
                </p>
                <h3 className="mt-1.5 text-xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
                  Modular Views
                </h3>
              </div>
              <div className="flex items-center border border-zinc-200 dark:border-zinc-800 divide-x divide-zinc-200 dark:divide-zinc-800">
                {(['list', 'board', 'grid'] as const).map((mode) => {
                  const active = viewMode === mode;
                  return (
                    <button
                      key={mode}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setViewMode(mode)}
                      className={`px-2.5 py-1.5 font-mono text-[11px] capitalize transition-colors cursor-pointer ${
                        active
                          ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                          : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-100'
                      }`}
                    >
                      {mode}
                    </button>
                  );
                })}
              </div>
            </div>
            <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
              Project one canonical task graph across List, Board, or Spec Grid layouts without duplicating state or breaking sort order.
            </p>
          </div>

          <div className="mt-7">
            {viewMode === 'list' && (
              <div className="divide-y divide-zinc-200 dark:divide-zinc-800 border-t border-b border-zinc-200 dark:border-zinc-800">
                {MODULAR_ITEMS.map((item) => (
                  <div key={item.code} className="flex items-center justify-between gap-3 py-2.5 text-xs">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="font-mono text-zinc-500 dark:text-zinc-400 shrink-0">
                        {item.code}
                      </span>
                      <span className="truncate font-medium text-zinc-900 dark:text-zinc-100">
                        {item.title}
                      </span>
                    </div>
                    <span className="font-mono text-zinc-500 dark:text-zinc-400 shrink-0 tabular-nums">
                      {item.lane} · {item.points}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {viewMode === 'board' && (
              <div className="grid grid-cols-3 gap-px border border-zinc-200 dark:border-zinc-800 bg-zinc-200 dark:bg-zinc-800">
                {MODULAR_ITEMS.map((item) => (
                  <div key={item.code} className="bg-[#fafafa] dark:bg-[#0d0d10] p-3">
                    <span className="block font-mono text-[10px] text-[#f97316]">{item.lane}</span>
                    <p className="mt-1.5 text-xs font-medium text-zinc-900 dark:text-zinc-100 leading-snug">
                      {item.title}
                    </p>
                    <span className="mt-2 block font-mono text-[11px] text-zinc-500 dark:text-zinc-400 tabular-nums">
                      {item.code} · {item.points}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {viewMode === 'grid' && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-px border border-zinc-200 dark:border-zinc-800 bg-zinc-200 dark:bg-zinc-800">
                {MODULAR_ITEMS.map((item) => (
                  <div key={item.code} className="bg-white dark:bg-[#111115] p-3 flex flex-col justify-between">
                    <div className="flex items-center justify-between font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
                      <span>{item.code}</span>
                      <span>{item.points}</span>
                    </div>
                    <p className="mt-2 text-xs font-medium text-zinc-900 dark:text-zinc-100">
                      {item.title}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </article>

        {/* CARD 4: Cycle Velocity Metrics with Interactive Mini Bar Filter (span 7) */}
        <article className="md:col-span-6 lg:col-span-7 flex flex-col justify-between bg-white dark:bg-[#111115] p-6 sm:p-8">
          <div>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
                  04 · Throughput Telemetry
                </p>
                <h3 className="mt-1.5 text-xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
                  Cycle Velocity Metrics
                </h3>
              </div>

              <div
                role="group"
                aria-label="Filter cycle velocity by quarter"
                className="flex items-center border border-zinc-200 dark:border-zinc-800 divide-x divide-zinc-200 dark:divide-zinc-800"
              >
                {VELOCITY_QUARTERS.map((q) => {
                  const active = q.id === quarter;
                  return (
                    <button
                      key={q.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setQuarter(q.id)}
                      className={`px-3 py-1.5 font-mono text-xs transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#f97316] text-white font-semibold'
                          : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-100'
                      }`}
                    >
                      {q.id}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-5 grid grid-cols-3 divide-x divide-zinc-200 dark:divide-zinc-800 border-y border-zinc-200 dark:border-zinc-800 py-3">
              <div className="pr-3">
                <span className="block text-[11px] text-zinc-500 dark:text-zinc-400">Avg Cycle Time</span>
                <span
                  data-testid="velocity-cycle-days"
                  className="mt-0.5 block font-mono text-lg font-semibold text-zinc-950 dark:text-zinc-50 tabular-nums"
                >
                  {activeQuarter.avgCycleDays}
                </span>
              </div>
              <div className="px-3">
                <span className="block text-[11px] text-zinc-500 dark:text-zinc-400">Throughput</span>
                <span className="mt-0.5 block font-mono text-lg font-semibold text-[#f97316] tabular-nums">
                  {activeQuarter.throughputDelta}
                </span>
              </div>
              <div className="pl-3">
                <span className="block text-[11px] text-zinc-500 dark:text-zinc-400">Scope Stability</span>
                <span className="mt-0.5 block font-mono text-lg font-semibold text-zinc-950 dark:text-zinc-50 tabular-nums">
                  {activeQuarter.scopeStability}
                </span>
              </div>
            </div>
          </div>

          {/* Interactive mini bar chart */}
          <div className="mt-6">
            <div className="mb-2 flex items-center justify-between font-mono text-[11px] text-zinc-500 dark:text-zinc-400">
              <span>{activeQuarter.label} · Story points</span>
              <span className="inline-flex items-center gap-3">
                <span className="inline-flex items-center gap-1.5">
                  <span className="inline-block h-2 w-2 bg-[#f97316]" aria-hidden="true" />
                  Completed
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="inline-block h-2 w-2 bg-zinc-400/70 dark:bg-zinc-600" aria-hidden="true" />
                  Planned
                </span>
              </span>
            </div>
            <div className="grid grid-cols-6 items-end gap-3 h-32 pt-2">
              {activeQuarter.bars.map((bar) => {
                const maxVal = 100;
                const completedHeight = Math.round((bar.completedPoints / maxVal) * 100);
                const plannedHeight = Math.round((bar.plannedPoints / maxVal) * 100);
                return (
                  <div key={bar.sprint} className="flex flex-col items-center h-full justify-end">
                    <span className="mb-1 font-mono text-[10px] text-zinc-500 dark:text-zinc-400 tabular-nums">
                      {bar.completedPoints}
                    </span>
                    <div className="relative flex w-full max-w-[44px] flex-1 items-end bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800">
                      <div
                        style={{ height: `${plannedHeight}%` }}
                        className="absolute inset-x-0 bottom-0 bg-zinc-300/60 dark:bg-zinc-700/50 transition-all duration-200"
                        aria-hidden="true"
                      />
                      <div
                        style={{ height: `${completedHeight}%` }}
                        className="relative w-full bg-[#f97316] transition-all duration-200"
                        aria-hidden="true"
                      />
                    </div>
                    <span className="mt-1.5 font-mono text-[11px] text-zinc-600 dark:text-zinc-400 tabular-nums">
                      {bar.sprint}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </article>

        {/* CARD 5: Role Permissions (span 6) */}
        <article className="md:col-span-6 lg:col-span-6 flex flex-col justify-between bg-white dark:bg-[#111115] p-6 sm:p-8">
          <div>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
                  05 · Access Governance
                </p>
                <h3 className="mt-1.5 text-xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
                  Role Permissions
                </h3>
              </div>
              <div className="flex items-center border border-zinc-200 dark:border-zinc-800 divide-x divide-zinc-200 dark:divide-zinc-800">
                {ROLE_PERMISSIONS.map((role) => {
                  const active = role.id === roleId;
                  return (
                    <button
                      key={role.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setRoleId(role.id)}
                      className={`px-2.5 py-1.5 font-mono text-[11px] transition-colors cursor-pointer ${
                        active
                          ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                          : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-950 dark:hover:text-zinc-100'
                      }`}
                    >
                      {role.label}
                    </button>
                  );
                })}
              </div>
            </div>
            <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
              {activeRole.summary}
            </p>
          </div>

          <div className="mt-7 grid grid-cols-2 sm:grid-cols-4 gap-px border border-zinc-200 dark:border-zinc-800 bg-zinc-200 dark:bg-zinc-800">
            {(
              [
                { key: 'read', label: 'Read Boards', allowed: activeRole.rights.read },
                { key: 'write', label: 'Write Tasks', allowed: activeRole.rights.write },
                { key: 'releaseGate', label: 'Release Gate', allowed: activeRole.rights.releaseGate },
                { key: 'billing', label: 'Seat Billing', allowed: activeRole.rights.billing },
              ] as const
            ).map((cap) => (
              <div key={cap.key} className="bg-[#fafafa] dark:bg-[#0d0d10] p-3.5">
                <span className="block text-[11px] text-zinc-500 dark:text-zinc-400">
                  {cap.label}
                </span>
                <span
                  className={`mt-2 inline-flex items-center gap-1 font-mono text-xs font-medium ${
                    cap.allowed
                      ? 'text-zinc-950 dark:text-zinc-50'
                      : 'text-zinc-400 dark:text-zinc-600'
                  }`}
                >
                  {cap.allowed ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#f97316]" aria-hidden="true" />
                      <span>Allowed</span>
                    </>
                  ) : (
                    <>
                      <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Restricted</span>
                    </>
                  )}
                </span>
              </div>
            ))}
          </div>
        </article>

        {/* CARD 6: Zero-Bloat Footprint (span 6) */}
        <article className="md:col-span-6 lg:col-span-6 flex flex-col justify-between bg-white dark:bg-[#111115] p-6 sm:p-8">
          <div>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-xs text-zinc-500 dark:text-zinc-400">
                  06 · Static Edge Output
                </p>
                <h3 className="mt-1.5 text-xl font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
                  Zero-Bloat Footprint
                </h3>
              </div>
              <span className="font-mono text-xl font-semibold text-[#f97316] tabular-nums">
                48.7 kB
              </span>
            </div>
            <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
              Compiled into pure static ES6 chunks and tree-shaken CSS with zero heavy canvas wrappers, ready for instant Cloudflare Pages edge caching.
            </p>
          </div>

          <div className="mt-7 space-y-4">
            {/* Proportional stacked hairline bar */}
            <div className="flex h-2.5 w-full overflow-hidden border border-zinc-200 dark:border-zinc-800 bg-zinc-100 dark:bg-zinc-900">
              <div style={{ width: '56%' }} className="bg-[#f97316]" title="Core ES6 Runtime" />
              <div style={{ width: '22%' }} className="bg-zinc-700 dark:bg-zinc-400" title="Compiled Tailwind CSS" />
              <div style={{ width: '22%' }} className="bg-zinc-400 dark:bg-zinc-600" title="Static Edge Assets" />
            </div>

            <dl className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
              {FOOTPRINT_METRICS.map((metric) => (
                <div key={metric.label}>
                  <dt className="text-[11px] text-zinc-500 dark:text-zinc-400">{metric.label}</dt>
                  <dd className="mt-0.5 font-mono text-sm font-semibold text-zinc-950 dark:text-zinc-50 tabular-nums">
                    {metric.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </article>
      </div>
    </section>
  );
}
