import { useQuery } from '@tanstack/react-query';
import { getHealth, getStats } from '@/api/admin';
import { fmtNumber, fmtUptime } from '@/lib/format';
import { Badge } from '@/components/Badge';
import { ErrorBox } from '@/components/ErrorBox';
import { apiErrorMessage } from '@/api/client';
import type { ReactNode } from 'react';

function StatCard({
  label,
  value,
  hint,
}: {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
}) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <div className="text-xs uppercase tracking-wide text-slate-500">{label}</div>
      <div className="mt-1 text-2xl font-semibold text-slate-900">{value}</div>
      {hint && <div className="mt-1 text-xs text-slate-500">{hint}</div>}
    </div>
  );
}

export function DashboardPage() {
  const stats = useQuery({
    queryKey: ['admin', 'stats'],
    queryFn: getStats,
    refetchInterval: 30_000,
  });
  const health = useQuery({
    queryKey: ['admin', 'health'],
    queryFn: getHealth,
    refetchInterval: 15_000,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Overview</h1>
        <p className="text-sm text-slate-500">Live counters and process health. Auto-refreshes.</p>
      </div>

      {stats.error && <ErrorBox message={apiErrorMessage(stats.error)} />}

      <section>
        <h2 className="mb-2 text-sm font-semibold text-slate-700">Users</h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
          <StatCard label="Total" value={fmtNumber(stats.data?.users.total)} />
          <StatCard label="Verified" value={fmtNumber(stats.data?.users.verified)} />
          <StatCard label="Banned" value={fmtNumber(stats.data?.users.banned)} />
          <StatCard label="Signups today" value={fmtNumber(stats.data?.users.signupsToday)} />
          <StatCard label="Signups (7d)" value={fmtNumber(stats.data?.users.signupsThisWeek)} />
        </div>
      </section>

      <section>
        <h2 className="mb-2 text-sm font-semibold text-slate-700">Content & activity</h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <StatCard label="Wishlists" value={fmtNumber(stats.data?.content.wishlists)} />
          <StatCard
            label="Items"
            value={fmtNumber(stats.data?.content.items)}
            hint={`${fmtNumber(stats.data?.content.itemsReceived)} received`}
          />
          <StatCard
            label="Events"
            value={fmtNumber(stats.data?.events.total)}
            hint={`${fmtNumber(stats.data?.events.upcoming)} upcoming`}
          />
          <StatCard label="Active reservations" value={fmtNumber(stats.data?.reservations.active)} />
        </div>
      </section>

      <section>
        <h2 className="mb-2 text-sm font-semibold text-slate-700">Moderation</h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
          <StatCard label="Open reports" value={fmtNumber(stats.data?.reports.open)} />
          <StatCard
            label="Notifications"
            value={fmtNumber(stats.data?.notifications.total)}
            hint={`${fmtNumber(stats.data?.notifications.unread)} unread`}
          />
        </div>
      </section>

      <section>
        <h2 className="mb-2 text-sm font-semibold text-slate-700">System</h2>
        {health.error && <ErrorBox message={apiErrorMessage(health.error)} />}
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <StatCard
            label="Uptime"
            value={health.data ? fmtUptime(health.data.uptimeSeconds) : '—'}
            hint={health.data?.nodeEnv}
          />
          <StatCard
            label="MongoDB"
            value={
              health.data ? (
                <Badge tone={health.data.mongo.pingOk ? 'green' : 'red'}>
                  {health.data.mongo.state}
                </Badge>
              ) : (
                '—'
              )
            }
            hint={health.data?.mongo.pingMs != null ? `${health.data.mongo.pingMs} ms ping` : undefined}
          />
          <StatCard
            label="Firebase"
            value={
              health.data ? (
                <Badge tone={health.data.firebase.messaging ? 'green' : 'gray'}>
                  {health.data.firebase.messaging ? 'available' : 'disabled'}
                </Badge>
              ) : (
                '—'
              )
            }
          />
          <StatCard
            label="Memory (RSS)"
            value={health.data ? `${health.data.memory.rssMb} MB` : '—'}
            hint={
              health.data ? `Heap ${health.data.memory.heapUsedMb} / ${health.data.memory.heapTotalMb} MB` : undefined
            }
          />
        </div>
      </section>
    </div>
  );
}
