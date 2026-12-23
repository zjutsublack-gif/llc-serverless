import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Building2,
  Search,
  SlidersHorizontal,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { FORMATION_STEPS } from '../../data/constants';
import { FormationStatus } from '../../types';
import { formatCurrency, getStateCode } from '../../lib/utils';

const STATUS_PILL_STYLES: Record<FormationStatus, string> = {
  'Application Received': 'bg-amber-50 text-amber-700',
  'Name Check': 'bg-amber-50 text-amber-700',
  'State Filing Submitted': 'bg-[#EEF2FF] text-[#4F46E5]',
  'Articles Approved': 'bg-[#F3EFFE] text-[#5B21B6]',
  'EIN Assigned': 'bg-emerald-50 text-emerald-700',
  'Formation Complete': 'bg-emerald-50 text-emerald-700',
};

export const AdminFormationsPage: React.FC = () => {
  const {
    allUsers,
    allCompanies,
    allDocuments,
    openAdminFormationDetail,
  } = useApp();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | FormationStatus>('All');

  const ownerCompanyCount = useMemo(() => {
    const map = new Map<string, number>();
    allCompanies.forEach((c) => {
      map.set(c.ownerId, (map.get(c.ownerId) || 0) + 1);
    });
    return map;
  }, [allCompanies]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allCompanies.filter((c) => {
      const matchStatus = statusFilter === 'All' || c.status === statusFilter;
      const matchQuery =
        !q ||
        c.companyName.toLowerCase().includes(q) ||
        c.founderName.toLowerCase().includes(q) ||
        c.founderEmail.toLowerCase().includes(q) ||
        c.state.toLowerCase().includes(q);
      return matchStatus && matchQuery;
    });
  }, [allCompanies, search, statusFilter]);

  const totalRevenue = allCompanies.reduce((acc, c) => acc + c.totalFee, 0);
  const formedCount = allCompanies.filter((c) => c.status === 'Formation Complete').length;
  const pendingCount = allCompanies.length - formedCount;

  const companyDocsCount = (companyId: string) =>
    allDocuments.filter((d) => d.companyId === companyId).length;

  return (
    <div className="space-y-5">
      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
        <div className="surface-card-soft p-4 sm:p-5">
          <p className="text-[12px] text-neutral-500 font-medium">Total Users</p>
          <p className="text-[26px] sm:text-[32px] font-semibold tabular-nums text-[#121117] mt-1.5 leading-none">
            {allUsers.length}
          </p>
        </div>
        <div className="surface-card-soft p-4 sm:p-5">
          <p className="text-[12px] text-neutral-500 font-medium">Active Formations</p>
          <p className="text-[26px] sm:text-[32px] font-semibold tabular-nums text-amber-600 mt-1.5 leading-none">
            {pendingCount}
          </p>
        </div>
        <div className="surface-card-soft p-4 sm:p-5">
          <p className="text-[12px] text-neutral-500 font-medium">Completed</p>
          <p className="text-[26px] sm:text-[32px] font-semibold tabular-nums text-emerald-600 mt-1.5 leading-none">
            {formedCount}
          </p>
        </div>
        <div className="velvet-purple-card rounded-[18px] sm:rounded-[20px] p-4 sm:p-5 text-white">
          <p className="text-[12px] text-white/75 font-medium">Formation Revenue</p>
          <p className="text-[26px] sm:text-[32px] font-semibold tabular-nums mt-1.5 leading-none">
            {formatCurrency(totalRevenue)}
          </p>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="surface-card-soft p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-md">
          <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search company, founder, email, or state..."
            className="w-full h-10 pl-10 pr-3.5 rounded-xl bg-[#F4F5F9] text-[13.5px] outline-none focus:bg-white focus:ring-2 focus:ring-[#5B21B6]/20"
          />
        </div>

        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-neutral-400" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'All' | FormationStatus)}
            className="h-10 px-3 rounded-xl surface-input text-[13px] font-medium outline-none"
          >
            <option value="All">All statuses</option>
            {FORMATION_STEPS.map((st) => (
              <option key={st} value={st}>{st}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Global Multi-Tenant Table — clicking any row opens /admin/formations/:companyId */}
      <section className="surface-card overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-12 text-center">
            <Building2 className="w-10 h-10 text-neutral-300 mx-auto mb-3" />
            <p className="text-[15px] font-semibold text-[#121117]">No formation applications found</p>
            <p className="text-[13px] text-neutral-500 mt-1">
              New LLC and C-Corp submissions from founders will appear here in real time.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13px]">
              <thead>
                <tr className="border-b border-[#F0F0F5] bg-[#FAFAFC] text-neutral-400 text-[12px]">
                  <th className="py-3.5 px-5 font-medium">Company</th>
                  <th className="py-3.5 px-4 font-medium">Founder</th>
                  <th className="py-3.5 px-4 font-medium">State &amp; Type</th>
                  <th className="py-3.5 px-4 font-medium">EIN</th>
                  <th className="py-3.5 px-4 font-medium">Address Status</th>
                  <th className="py-3.5 px-4 font-medium">Stage</th>
                  <th className="py-3.5 px-4 font-medium text-right">Fee</th>
                  <th className="py-3.5 px-5 font-medium text-right">Manage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3F3F7]">
                {filtered.map((c) => {
                  const count = ownerCompanyCount.get(c.ownerId) || 1;
                  const addressAssigned = Boolean(
                    (c.registeredAgentDetails && c.registeredAgentAddress) ||
                    (c.virtualAddressDetails && c.virtualAddress)
                  );
                  return (
                    <tr
                      key={c.id}
                      onClick={() => openAdminFormationDetail(c.id)}
                      className="hover:bg-[#FAF8FF] transition-colors cursor-pointer"
                    >
                      <td className="py-3.5 px-5">
                        <p className="font-semibold text-[#121117]">
                          {c.companyName} {c.suffix}
                        </p>
                        <p className="text-[11.5px] text-neutral-400">
                          {companyDocsCount(c.id)} vault docs
                        </p>
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-medium text-[#121117]">
                          {c.founderName}
                          {count > 1 && (
                            <span className="ml-1.5 text-[11px] font-semibold text-[#5B21B6]">
                              ({count} LLCs)
                            </span>
                          )}
                        </p>
                        <p className="text-[11.5px] text-neutral-400">{c.founderEmail}</p>
                      </td>
                      <td className="py-3.5 px-4 text-neutral-600 whitespace-nowrap">
                        <span className="px-2 py-0.5 rounded-md bg-[#F4F5F9] text-[11.5px] font-semibold text-[#121117] mr-1.5">
                          {getStateCode(c.state)}
                        </span>
                        {c.entityType}
                      </td>
                      <td className="py-3.5 px-4 text-[12.5px] text-neutral-600 tabular-nums whitespace-nowrap">
                        {c.ein || '—'}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11.5px] font-semibold ${
                            addressAssigned
                              ? 'bg-emerald-50 text-emerald-700'
                              : 'bg-amber-50 text-amber-700'
                          }`}
                        >
                          {addressAssigned ? 'Assigned' : 'Pending'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[11.5px] font-semibold ${
                            STATUS_PILL_STYLES[c.status]
                          }`}
                        >
                          {c.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right font-semibold tabular-nums text-[#121117] whitespace-nowrap">
                        {formatCurrency(c.totalFee)}
                      </td>
                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            openAdminFormationDetail(c.id);
                          }}
                          className="inline-flex items-center gap-1 h-8 px-3 rounded-lg bg-[#121117] text-white text-[12px] font-semibold hover:bg-[#5B21B6] cursor-pointer transition-colors"
                        >
                          Manage
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
