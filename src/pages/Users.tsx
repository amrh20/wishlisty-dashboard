import { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  deleteUser,
  getUser,
  listUsers,
  setBan,
  setRole,
  type ListUsersParams,
} from '@/api/admin';
import type { UserDetail, UserRow } from '@/api/types';
import { Badge } from '@/components/Badge';
import { Button } from '@/components/Button';
import { ErrorBox } from '@/components/ErrorBox';
import { Modal } from '@/components/Modal';
import { PaginationBar } from '@/components/Pagination';
import { EmptyState } from '@/components/EmptyState';
import { apiErrorMessage } from '@/api/client';
import { fmtDate } from '@/lib/format';
import { useAuth } from '@/hooks/useAuth';

export function UsersPage() {
  const { user: me } = useAuth();
  const qc = useQueryClient();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [banned, setBanned] = useState<'' | 'true' | 'false'>('');
  const [role, setRoleFilter] = useState<'' | 'admin' | 'user'>('');
  const [openUserId, setOpenUserId] = useState<string | null>(null);

  const params: ListUsersParams = useMemo(
    () => ({
      page,
      limit: 20,
      ...(search ? { search } : {}),
      ...(banned ? { banned } : {}),
      ...(role ? { role } : {}),
    }),
    [page, search, banned, role],
  );

  const query = useQuery({
    queryKey: ['admin', 'users', params],
    queryFn: () => listUsers(params),
  });

  function submitSearch(e: React.FormEvent) {
    e.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">Users</h1>
        <p className="text-sm text-slate-500">Search, ban, change roles, or delete accounts.</p>
      </div>

      <form onSubmit={submitSearch} className="flex flex-wrap items-end gap-2">
        <label className="block text-sm">
          <span className="text-xs text-slate-500">Search</span>
          <input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="name, username, handle, email…"
            className="mt-0.5 block w-64 rounded-md border border-slate-300 px-3 py-1.5 text-sm shadow-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500"
          />
        </label>
        <label className="block text-sm">
          <span className="text-xs text-slate-500">Status</span>
          <select
            value={banned}
            onChange={(e) => {
              setPage(1);
              setBanned(e.target.value as '' | 'true' | 'false');
            }}
            className="mt-0.5 block rounded-md border border-slate-300 px-2 py-1.5 text-sm"
          >
            <option value="">All</option>
            <option value="false">Active</option>
            <option value="true">Banned</option>
          </select>
        </label>
        <label className="block text-sm">
          <span className="text-xs text-slate-500">Role</span>
          <select
            value={role}
            onChange={(e) => {
              setPage(1);
              setRoleFilter(e.target.value as '' | 'admin' | 'user');
            }}
            className="mt-0.5 block rounded-md border border-slate-300 px-2 py-1.5 text-sm"
          >
            <option value="">All</option>
            <option value="user">User</option>
            <option value="admin">Admin</option>
          </select>
        </label>
        <Button type="submit" variant="secondary">
          Apply
        </Button>
        {(search || banned || role) && (
          <Button
            type="button"
            variant="ghost"
            onClick={() => {
              setSearch('');
              setSearchInput('');
              setBanned('');
              setRoleFilter('');
              setPage(1);
            }}
          >
            Clear
          </Button>
        )}
      </form>

      {query.error && <ErrorBox message={apiErrorMessage(query.error)} />}

      <div className="rounded-lg border border-slate-200 bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-2">Name</th>
                <th className="px-4 py-2">Identifier</th>
                <th className="px-4 py-2">Role</th>
                <th className="px-4 py-2">Status</th>
                <th className="px-4 py-2">Joined</th>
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
              {query.data?.data.map((u) => (
                <tr key={u._id} className="hover:bg-slate-50">
                  <td className="px-4 py-2">
                    <div className="font-medium text-slate-900">{u.fullName}</div>
                    <div className="text-xs text-slate-500">{u.handle}</div>
                  </td>
                  <td className="px-4 py-2 text-slate-600">{u.email || u.phone || u.username}</td>
                  <td className="px-4 py-2">
                    <Badge tone={u.role === 'admin' ? 'purple' : 'gray'}>{u.role}</Badge>
                  </td>
                  <td className="px-4 py-2">
                    {u.isBanned ? (
                      <Badge tone="red">banned</Badge>
                    ) : u.isVerified ? (
                      <Badge tone="green">active</Badge>
                    ) : (
                      <Badge tone="yellow">unverified</Badge>
                    )}
                  </td>
                  <td className="px-4 py-2 text-slate-600">{fmtDate(u.createdAt)}</td>
                  <td className="px-4 py-2 text-right">
                    <Button variant="secondary" onClick={() => setOpenUserId(u._id)}>
                      Manage
                    </Button>
                  </td>
                </tr>
              ))}
              {!query.isLoading && query.data?.data.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-12">
                    <EmptyState title="No users match these filters" />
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

      <UserManageModal
        userId={openUserId}
        meId={me?._id}
        onClose={() => setOpenUserId(null)}
        onChanged={() => qc.invalidateQueries({ queryKey: ['admin'] })}
      />
    </div>
  );
}

interface ManageProps {
  userId: string | null;
  meId: string | undefined;
  onClose: () => void;
  onChanged: () => void;
}

function UserManageModal({ userId, meId, onClose, onChanged }: ManageProps) {
  const enabled = !!userId;
  const detail = useQuery({
    queryKey: ['admin', 'user', userId],
    queryFn: () => getUser(userId as string),
    enabled,
  });

  const [banReason, setBanReason] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  const banMut = useMutation({
    mutationFn: (vars: { banned: boolean; reason?: string }) =>
      setBan(userId as string, vars.banned, vars.reason),
    onSuccess: () => {
      onChanged();
      detail.refetch();
      setBanReason('');
    },
  });

  const roleMut = useMutation({
    mutationFn: (newRole: 'user' | 'admin') => setRole(userId as string, newRole),
    onSuccess: () => {
      onChanged();
      detail.refetch();
    },
  });

  const deleteMut = useMutation({
    mutationFn: () => deleteUser(userId as string),
    onSuccess: () => {
      onChanged();
      onClose();
      setConfirmDelete(false);
    },
  });

  const u: UserDetail | undefined = detail.data;
  const isSelf = u && meId && u._id === meId;
  const isOtherAdmin = u && u.role === 'admin' && !isSelf;

  return (
    <Modal
      open={enabled}
      onClose={onClose}
      title={u ? `${u.fullName}` : 'User'}
      size="lg"
    >
      {detail.isLoading && <div className="text-sm text-slate-500">Loading…</div>}
      {detail.error && <ErrorBox message={apiErrorMessage(detail.error)} />}
      {u && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 text-sm">
            <Field label="Username" value={u.username} />
            <Field label="Handle" value={u.handle ?? '—'} />
            <Field label="Email" value={u.email ?? '—'} />
            <Field label="Phone" value={u.phone ?? '—'} />
            <Field label="Verified" value={u.isVerified ? 'Yes' : 'No'} />
            <Field
              label="Role"
              value={<Badge tone={u.role === 'admin' ? 'purple' : 'gray'}>{u.role}</Badge>}
            />
            <Field label="Joined" value={fmtDate(u.createdAt)} />
            <Field
              label="Banned"
              value={
                u.isBanned ? (
                  <Badge tone="red">{`banned ${fmtDate(u.bannedAt ?? undefined)}`}</Badge>
                ) : (
                  <Badge tone="green">active</Badge>
                )
              }
            />
            {u.isBanned && u.banReason && (
              <div className="col-span-2 text-xs text-slate-600">
                <span className="font-medium text-slate-700">Reason:</span> {u.banReason}
              </div>
            )}
          </div>

          {isSelf && (
            <div className="rounded-md bg-yellow-50 px-3 py-2 text-xs text-yellow-800">
              This is your own account. You can't ban, demote, or delete yourself from this UI.
            </div>
          )}
          {isOtherAdmin && (
            <div className="rounded-md bg-yellow-50 px-3 py-2 text-xs text-yellow-800">
              This is another admin. Ban / delete actions are disabled.
            </div>
          )}

          {/* Ban / unban */}
          <section className="border-t pt-4">
            <h3 className="text-sm font-semibold text-slate-800">Ban</h3>
            {u.isBanned ? (
              <div className="mt-2 flex items-center gap-2">
                <Button
                  variant="secondary"
                  loading={banMut.isPending}
                  onClick={() => banMut.mutate({ banned: false })}
                >
                  Unban
                </Button>
              </div>
            ) : (
              <div className="mt-2 space-y-2">
                <input
                  value={banReason}
                  onChange={(e) => setBanReason(e.target.value)}
                  placeholder="Reason (optional)"
                  className="block w-full rounded-md border border-slate-300 px-3 py-1.5 text-sm"
                />
                <Button
                  variant="danger"
                  disabled={!!isSelf || !!isOtherAdmin}
                  loading={banMut.isPending}
                  onClick={() =>
                    banMut.mutate({ banned: true, reason: banReason.trim() || undefined })
                  }
                >
                  Ban user
                </Button>
              </div>
            )}
            {banMut.error && <ErrorBox message={apiErrorMessage(banMut.error)} />}
          </section>

          {/* Role */}
          <section className="border-t pt-4">
            <h3 className="text-sm font-semibold text-slate-800">Role</h3>
            <div className="mt-2 flex items-center gap-2">
              <Button
                variant="secondary"
                loading={roleMut.isPending && roleMut.variables === 'admin'}
                disabled={u.role === 'admin'}
                onClick={() => roleMut.mutate('admin')}
              >
                Promote to admin
              </Button>
              <Button
                variant="secondary"
                loading={roleMut.isPending && roleMut.variables === 'user'}
                disabled={u.role === 'user' || !!isSelf}
                onClick={() => roleMut.mutate('user')}
              >
                Demote to user
              </Button>
            </div>
            {roleMut.error && <ErrorBox message={apiErrorMessage(roleMut.error)} />}
          </section>

          {/* Delete */}
          <section className="border-t pt-4">
            <h3 className="text-sm font-semibold text-red-700">Danger zone</h3>
            {!confirmDelete ? (
              <Button
                variant="danger"
                disabled={!!isSelf || !!isOtherAdmin}
                onClick={() => setConfirmDelete(true)}
                className="mt-2"
              >
                Delete account
              </Button>
            ) : (
              <div className="mt-2 space-y-2 rounded-md bg-red-50 p-3">
                <p className="text-sm text-red-800">
                  This is irreversible. The user's wishlists, items, reservations, friend
                  requests, events, invitations, notifications, and profile image will be
                  removed.
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="danger"
                    loading={deleteMut.isPending}
                    onClick={() => deleteMut.mutate()}
                  >
                    Yes, delete
                  </Button>
                  <Button variant="secondary" onClick={() => setConfirmDelete(false)}>
                    Cancel
                  </Button>
                </div>
                {deleteMut.error && <ErrorBox message={apiErrorMessage(deleteMut.error)} />}
              </div>
            )}
          </section>
        </div>
      )}
    </Modal>
  );
}

function Field({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <div className="text-xs text-slate-500">{label}</div>
      <div className="text-slate-900">{value}</div>
    </div>
  );
}

// silence unused warning on UserRow import (the table consumes it via UserRow type in query data)
export type _UserRow = UserRow;
