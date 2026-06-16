import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { listReports, updateReport, type ListReportsParams } from '@/api/admin';
import type { ReportRow } from '@/api/types';
import { Badge } from '@/components/Badge';
import { Button } from '@/components/Button';
import { ErrorBox } from '@/components/ErrorBox';
import { Modal } from '@/components/Modal';
import { PaginationBar } from '@/components/Pagination';
import { EmptyState } from '@/components/EmptyState';
import { apiErrorMessage } from '@/api/client';
import { fmtDate } from '@/lib/format';

export function ReportsPage() {
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState<'' | 'open' | 'resolved' | 'dismissed'>('open');
  const [active, setActive] = useState<ReportRow | null>(null);

  const params: ListReportsParams = useMemo(
    () => ({ page, limit: 20, ...(status ? { status } : {}) }),
    [page, status],
  );

  const query = useQuery({
    queryKey: ['admin', 'reports', params],
    queryFn: () => listReports(params),
  });

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">Reports</h1>
        <p className="text-sm text-slate-500">User-submitted reports awaiting triage.</p>
      </div>

      <div className="flex items-center gap-2">
        <label className="text-sm">
          <span className="text-xs text-slate-500">Status</span>
          <select
            value={status}
            onChange={(e) => {
              setPage(1);
              setStatus(e.target.value as '' | 'open' | 'resolved' | 'dismissed');
            }}
            className="ml-2 rounded-md border border-slate-300 px-2 py-1.5 text-sm"
          >
            <option value="">All</option>
            <option value="open">Open</option>
            <option value="resolved">Resolved</option>
            <option value="dismissed">Dismissed</option>
          </select>
        </label>
      </div>

      {query.error && <ErrorBox message={apiErrorMessage(query.error)} />}

      <div className="rounded-lg border border-slate-200 bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-2">Reporter</th>
                <th className="px-4 py-2">Reported user</th>
                <th className="px-4 py-2">Reason</th>
                <th className="px-4 py-2">Status</th>
                <th className="px-4 py-2">Date</th>
                <th className="px-4 py-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {query.isLoading && (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                    Loading…
                  </td>
                </tr>
              )}
              {query.data?.data.map((r) => (
                <tr key={r._id} className="hover:bg-slate-50">
                  <td className="px-4 py-2">
                    <div className="font-medium text-slate-900">
                      {r.reporter?.fullName ?? '—'}
                    </div>
                    <div className="text-xs text-slate-500">
                      {r.reporter?.username ?? ''}
                    </div>
                  </td>
                  <td className="px-4 py-2">
                    <div className="flex items-center gap-2">
                      <div>
                        <div className="font-medium text-slate-900">
                          {r.reported?.fullName ?? '—'}
                        </div>
                        <div className="text-xs text-slate-500">
                          {r.reported?.username ?? ''}
                        </div>
                      </div>
                      {r.reported?.isBanned && <Badge tone="red">banned</Badge>}
                    </div>
                  </td>
                  <td className="px-4 py-2 text-slate-700 max-w-xs truncate">
                    {r.reason || <span className="text-slate-400">—</span>}
                  </td>
                  <td className="px-4 py-2">
                    <Badge
                      tone={
                        r.status === 'open'
                          ? 'yellow'
                          : r.status === 'resolved'
                          ? 'green'
                          : 'gray'
                      }
                    >
                      {r.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-2 text-slate-600">{fmtDate(r.createdAt)}</td>
                  <td className="px-4 py-2 text-right">
                    <Button variant="secondary" onClick={() => setActive(r)}>
                      Review
                    </Button>
                  </td>
                </tr>
              ))}
              {!query.isLoading && query.data?.data.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-12">
                    <EmptyState title="No reports in this view" />
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
        {query.data && (
          <PaginationBar
            page={query.data.pagination.page}
            totalPages={query.data.pagination.totalPages}
            total={query.data.pagination.total}
            onChange={setPage}
          />
        )}
      </div>

      <ReportModal
        report={active}
        onClose={() => setActive(null)}
        onChanged={() => qc.invalidateQueries({ queryKey: ['admin'] })}
      />
    </div>
  );
}

function ReportModal({
  report,
  onClose,
  onChanged,
}: {
  report: ReportRow | null;
  onClose: () => void;
  onChanged: () => void;
}) {
  const [note, setNote] = useState('');

  const mut = useMutation({
    mutationFn: (vars: { status: 'resolved' | 'dismissed' }) =>
      updateReport(report!._id, vars.status, note.trim() || undefined),
    onSuccess: () => {
      onChanged();
      onClose();
      setNote('');
    },
  });

  return (
    <Modal
      open={!!report}
      onClose={onClose}
      title="Review report"
      size="md"
      footer={
        report?.status === 'open' && (
          <>
            <Button
              variant="secondary"
              loading={mut.isPending && mut.variables?.status === 'dismissed'}
              onClick={() => mut.mutate({ status: 'dismissed' })}
            >
              Dismiss
            </Button>
            <Button
              variant="primary"
              loading={mut.isPending && mut.variables?.status === 'resolved'}
              onClick={() => mut.mutate({ status: 'resolved' })}
            >
              Mark resolved
            </Button>
          </>
        )
      }
    >
      {report && (
        <div className="space-y-3 text-sm">
          <div>
            <div className="text-xs text-slate-500">Reporter</div>
            <div className="text-slate-900">
              {report.reporter?.fullName ?? '—'}{' '}
              <span className="text-slate-500">{report.reporter?.username ?? ''}</span>
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Reported user</div>
            <div className="text-slate-900">
              {report.reported?.fullName ?? '—'}{' '}
              <span className="text-slate-500">{report.reported?.username ?? ''}</span>
              {report.reported?.isBanned && <Badge tone="red"> banned</Badge>}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Reason</div>
            <div className="text-slate-900 whitespace-pre-wrap">
              {report.reason || <span className="text-slate-400">—</span>}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500">Submitted</div>
            <div className="text-slate-900">{fmtDate(report.createdAt)}</div>
          </div>

          {report.status !== 'open' ? (
            <div className="rounded-md bg-slate-50 p-3 text-xs">
              <div>
                <span className="text-slate-500">Status:</span>{' '}
                <Badge tone={report.status === 'resolved' ? 'green' : 'gray'}>
                  {report.status}
                </Badge>
              </div>
              {report.resolutionNote && (
                <div className="mt-1">
                  <span className="text-slate-500">Note:</span> {report.resolutionNote}
                </div>
              )}
              {report.resolvedBy && (
                <div className="mt-1 text-slate-500">
                  by {report.resolvedBy.fullName} on {fmtDate(report.resolvedAt ?? undefined)}
                </div>
              )}
            </div>
          ) : (
            <label className="block">
              <span className="text-xs text-slate-500">Resolution note (optional)</span>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                rows={3}
                className="mt-0.5 block w-full rounded-md border border-slate-300 px-3 py-2 text-sm"
                placeholder="What action did you take?"
              />
            </label>
          )}

          {mut.error && <ErrorBox message={apiErrorMessage(mut.error)} />}
        </div>
      )}
    </Modal>
  );
}
