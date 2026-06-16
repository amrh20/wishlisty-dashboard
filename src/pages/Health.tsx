import { useQuery } from '@tanstack/react-query';
import { getHealth } from '@/api/admin';
import { fmtUptime } from '@/lib/format';
import { Badge } from '@/components/Badge';
import { ErrorBox } from '@/components/ErrorBox';
import { apiErrorMessage } from '@/api/client';

function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between border-b border-slate-100 px-4 py-2 last:border-0">
      <span className="text-sm text-slate-600">{label}</span>
      <span className="text-sm font-medium text-slate-900">{value}</span>
    </div>
  );
}

export function HealthPage() {
  const { data, isLoading, error, refetch, isFetching } = useQuery({
    queryKey: ['admin', 'health'],
    queryFn: getHealth,
    refetchInterval: 10_000,
  });

  return (
    <div className="space-y-4 max-w-2xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">System health</h1>
          <p className="text-sm text-slate-500">Refreshes every 10s. Read-only.</p>
        </div>
        <button
          onClick={() => void refetch()}
          className="text-sm text-brand-700 hover:text-brand-800"
        >
          {isFetching ? 'Refreshing…' : 'Refresh now'}
        </button>
      </div>

      {error && <ErrorBox message={apiErrorMessage(error)} />}
      {isLoading && <div className="text-sm text-slate-500">Loading…</div>}

      {data && (
        <div className="rounded-lg border border-slate-200 bg-white">
          <Row label="Environment" value={data.nodeEnv} />
          <Row label="Uptime" value={fmtUptime(data.uptimeSeconds)} />
          <Row
            label="MongoDB state"
            value={<Badge tone={data.mongo.pingOk ? 'green' : 'red'}>{data.mongo.state}</Badge>}
          />
          <Row
            label="MongoDB ping"
            value={
              data.mongo.pingMs != null ? (
                `${data.mongo.pingMs} ms`
              ) : (
                <Badge tone="red">no ping</Badge>
              )
            }
          />
          <Row
            label="Firebase messaging"
            value={
              <Badge tone={data.firebase.messaging ? 'green' : 'gray'}>
                {data.firebase.messaging ? 'available' : 'disabled'}
              </Badge>
            }
          />
          <Row label="Memory RSS" value={`${data.memory.rssMb} MB`} />
          <Row
            label="Heap"
            value={`${data.memory.heapUsedMb} / ${data.memory.heapTotalMb} MB`}
          />
        </div>
      )}
    </div>
  );
}
