import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Building2,
  Plus,
  Search,
  UserCheck,
  UserX,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { UserProfile, UserRole } from '../../types';
import { getStateCode } from '../../lib/utils';

export const AdminUsersPage: React.FC = () => {
  const {
    allUsers,
    allCompanies,
    adminCreateUserAccount,
    adminToggleUserStatus,
    openAdminFormationDetail,
    pushToast,
  } = useApp();

  const [search, setSearch] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [inspectUser, setInspectUser] = useState<UserProfile | null>(null);

  // Create user modal fields
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [tempPassword, setTempPassword] = useState('');
  const [role, setRole] = useState<UserRole>('user');
  const [creating, setCreating] = useState(false);

  const companyCounts = useMemo(() => {
    const map = new Map<string, number>();
    allCompanies.forEach((c) => map.set(c.ownerId, (map.get(c.ownerId) || 0) + 1));
    return map;
  }, [allCompanies]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allUsers.filter(
      (u) =>
        !q ||
        u.fullName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.role.toLowerCase().includes(q)
    );
  }, [allUsers, search]);

  const inspectedCompanies = useMemo(
    () => (inspectUser ? allCompanies.filter((c) => c.ownerId === inspectUser.uid) : []),
    [allCompanies, inspectUser]
  );

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (tempPassword.length < 6) {
      pushToast('Password too short', 'Temporary password must be at least 6 characters.', 'error');
      return;
    }
    setCreating(true);
    try {
      await adminCreateUserAccount({
        fullName: fullName.trim(),
        email: email.trim(),
        tempPassword,
        role,
      });
      setShowCreateModal(false);
      setFullName('');
      setEmail('');
      setTempPassword('');
      setRole('user');
    } catch (err) {
      pushToast('Could not create user', err instanceof Error ? err.message : 'Check Auth settings.', 'error');
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="surface-card-soft p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-md">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, email, or role..."
            className="w-full h-10 pl-10 pr-3.5 rounded-xl bg-[#F4F5F9] text-[13.5px] outline-none focus:bg-white focus:ring-2 focus:ring-[#5B21B6]/20"
          />
        </div>

        <button
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-[13px] font-semibold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Create User
        </button>
      </div>

      {/* Users Table */}
      <section className="surface-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[13px]">
            <thead>
              <tr className="border-b border-[#F0F0F5] bg-[#FAFAFC] text-neutral-400 text-[12px]">
                <th className="py-3.5 px-5 font-medium">Name</th>
                <th className="py-3.5 px-4 font-medium">Email</th>
                <th className="py-3.5 px-4 font-medium">Role</th>
                <th className="py-3.5 px-4 font-medium text-center">LLCs</th>
                <th className="py-3.5 px-4 font-medium">Status</th>
                <th className="py-3.5 px-4 font-medium">Created</th>
                <th className="py-3.5 px-5 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3F3F7]">
              {filtered.map((u) => {
                const status = u.accountStatus || 'Active';
                const llcCount = companyCounts.get(u.uid) || 0;
                return (
                  <tr key={u.uid} className="hover:bg-[#FAFAFC]">
                    <td className="py-3.5 px-5 font-semibold text-[#121117]">{u.fullName}</td>
                    <td className="py-3.5 px-4 text-neutral-600">{u.email}</td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11.5px] font-semibold capitalize ${
                          u.role === 'admin'
                            ? 'bg-[#F3EFFE] text-[#5B21B6]'
                            : 'bg-[#F4F5F9] text-neutral-700'
                        }`}
                      >
                        {u.role}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-center font-semibold tabular-nums text-[#121117]">
                      {llcCount}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[11.5px] font-semibold ${
                          status === 'Active'
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-rose-50 text-rose-700'
                        }`}
                      >
                        {status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-neutral-500 tabular-nums whitespace-nowrap">
                      {(u.createdAt || '').slice(0, 10) || '—'}
                    </td>
                    <td className="py-3.5 px-5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          onClick={() => setInspectUser(u)}
                          className="h-8 px-3 rounded-lg bg-[#F4F5F9] hover:bg-[#EAEBF2] text-[12px] font-semibold text-[#121117] cursor-pointer"
                        >
                          View LLCs ({llcCount})
                        </button>
                        {u.role !== 'admin' && (
                          <button
                            onClick={() =>
                              adminToggleUserStatus(
                                u.uid,
                                status === 'Active' ? 'Deactivated' : 'Active'
                              )
                            }
                            className={`inline-flex items-center gap-1 h-8 px-3 rounded-lg text-[12px] font-semibold cursor-pointer ${
                              status === 'Active'
                                ? 'bg-rose-50 hover:bg-rose-100 text-rose-700'
                                : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-700'
                            }`}
                          >
                            {status === 'Active' ? (
                              <>
                                <UserX className="w-3.5 h-3.5" />
                                Deactivate
                              </>
                            ) : (
                              <>
                                <UserCheck className="w-3.5 h-3.5" />
                                Activate
                              </>
                            )}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* + Create User Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/45 backdrop-blur-[2px]" onClick={() => setShowCreateModal(false)} />
          <form
            onSubmit={handleCreateUser}
            className="relative bg-white w-full max-w-md rounded-[22px] shadow-2xl z-10 p-6 space-y-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#F0F0F5]">
              <h3 className="text-[18px] font-semibold text-[#121117]">Create User Account</h3>
              <button type="button" onClick={() => setShowCreateModal(false)} className="p-1.5 rounded-lg hover:bg-neutral-100 cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">Full Name *</label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full h-10 px-3.5 rounded-xl surface-input text-sm outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">Email *</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-10 px-3.5 rounded-xl surface-input text-sm outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">Temporary Password *</label>
              <input
                type="password"
                required
                minLength={6}
                value={tempPassword}
                onChange={(e) => setTempPassword(e.target.value)}
                placeholder="Min. 6 characters"
                className="w-full h-10 px-3.5 rounded-xl surface-input text-sm outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">Role</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as UserRole)}
                className="w-full h-10 px-3 rounded-xl surface-input text-sm outline-none"
              >
                <option value="user">user</option>
                <option value="admin">admin</option>
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="h-10 px-4 rounded-xl bg-[#F4F5F9] text-sm font-medium text-neutral-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={creating}
                className="h-10 px-5 rounded-xl bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
              >
                {creating ? 'Creating...' : 'Create Account'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* View User's LLCs Slide-Over */}
      {inspectUser && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="fixed inset-0 bg-black/40 backdrop-blur-[2px]" onClick={() => setInspectUser(null)} />
          <aside className="relative w-full max-w-md bg-white h-full shadow-2xl z-10 p-6 overflow-y-auto space-y-5">
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#F0F0F5]">
              <div>
                <p className="text-[11.5px] font-semibold uppercase tracking-wider text-[#5B21B6]">
                  Client Entities
                </p>
                <h3 className="text-[18px] font-semibold text-[#121117] mt-0.5">
                  {inspectUser.fullName}
                </h3>
                <p className="text-[12.5px] text-neutral-500">{inspectUser.email}</p>
              </div>
              <button onClick={() => setInspectUser(null)} className="p-1.5 rounded-lg hover:bg-neutral-100 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            {inspectedCompanies.length === 0 ? (
              <div className="text-center py-10 text-[13px] text-neutral-400">
                <Building2 className="w-8 h-8 text-neutral-300 mx-auto mb-2" />
                This user hasn’t registered any LLCs yet.
              </div>
            ) : (
              <div className="space-y-3">
                {inspectedCompanies.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => {
                      setInspectUser(null);
                      openAdminFormationDetail(c.id);
                    }}
                    className="w-full text-left rounded-2xl bg-[#F8F9FB] hover:bg-[#F3EFFE] p-4 transition-colors cursor-pointer flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-[14.5px] font-semibold text-[#121117]">
                        {c.companyName} {c.suffix}
                      </p>
                      <p className="text-[12px] text-neutral-500 mt-0.5">
                        {getStateCode(c.state)} · {c.entityType} · {c.status}
                      </p>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-[#5B21B6] shrink-0" />
                  </button>
                ))}
              </div>
            )}
          </aside>
        </div>
      )}
    </div>
  );
};
