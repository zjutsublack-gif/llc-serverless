import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ClipboardList,
  FileUp,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  BookkeepingStatus,
  MailStatus,
  ServiceRequestStatus,
  TrademarkRequest,
} from '../../types';
import { formatCurrency } from '../../lib/utils';

type RequestFilter =
  | 'all'
  | 'trademark'
  | 'ein'
  | 'itin'
  | 'banking'
  | 'bookkeeping'
  | 'mail';

interface UnifiedRow {
  uid: string;
  source: Exclude<RequestFilter, 'all'>;
  id: string;
  categoryLabel: string;
  companyName: string;
  ownerEmail: string;
  summary: string;
  bankType?: 'Physical' | 'Virtual';
  bankName?: string;
  price?: number;
  status: string;
  date: string;
  adminNotes: string;
  deliverableFileName?: string;
  rawPayload?: Record<string, string>;
}

const TABS: Array<{ id: RequestFilter; label: string }> = [
  { id: 'all', label: 'All Requests' },
  { id: 'trademark', label: 'Trademark Requests' },
  { id: 'ein', label: 'EIN Requests' },
  { id: 'itin', label: 'ITIN Requests' },
  { id: 'banking', label: 'US Banking Requests' },
  { id: 'bookkeeping', label: 'Bookkeeping' },
  { id: 'mail', label: 'Mail Scan / Forward' },
];

export const AdminOtherRequestsPage: React.FC = () => {
  const {
    allCompanies,
    allUsers,
    allServiceRequests,
    allTrademarks,
    allBookkeepingEntries,
    allMailItems,
    adminUpdateServiceRequest,
    adminUpdateTrademarkRequest,
    adminUpdateBookkeepingRequest,
    adminUpdateMailRequest,
  } = useApp();

  const [tab, setTab] = useState<RequestFilter>('all');
  const [selected, setSelected] = useState<UnifiedRow | null>(null);
  const [draftStatus, setDraftStatus] = useState('');
  const [draftNotes, setDraftNotes] = useState('');
  const [draftFile, setDraftFile] = useState<File | null>(null);

  const companyNameMap = useMemo(() => {
    const m = new Map<string, string>();
    allCompanies.forEach((c) => m.set(c.id, `${c.companyName} ${c.suffix}`));
    return m;
  }, [allCompanies]);

  const userEmailMap = useMemo(() => {
    const m = new Map<string, string>();
    allUsers.forEach((u) => m.set(u.uid, u.email));
    return m;
  }, [allUsers]);

  const allRows = useMemo<UnifiedRow[]>(() => {
    const srRows: UnifiedRow[] = allServiceRequests.map((s) => ({
      uid: `sr_${s.id}`,
      source: s.type,
      id: s.id,
      categoryLabel:
        s.type === 'ein' ? 'EIN' : s.type === 'itin' ? 'ITIN' : 'US Banking',
      companyName: s.companyName,
      ownerEmail: s.ownerEmail,
      summary:
        s.type === 'banking'
          ? `${s.bankName || 'US Bank'}`
          : s.type === 'ein'
          ? s.payload?.responsibleParty || 'Form SS-4'
          : s.payload?.fullLegalName || 'Form W-7',
      bankType: s.bankType,
      bankName: s.bankName,
      price: s.price,
      status: s.status,
      date: s.createdAt.slice(0, 10),
      adminNotes: s.adminNotes || '',
      deliverableFileName: s.deliverableFileName,
      rawPayload: s.payload,
    }));

    const tmRows: UnifiedRow[] = allTrademarks.map((t) => ({
      uid: `tm_${t.id}`,
      source: 'trademark',
      id: t.id,
      categoryLabel: 'Trademark',
      companyName: companyNameMap.get(t.companyId) || 'Company',
      ownerEmail: userEmailMap.get(t.ownerId) || '—',
      summary: `${t.markName} (${t.niceClass})`,
      status: t.status,
      date: t.createdAt.slice(0, 10),
      adminNotes: t.adminNotes || '',
      deliverableFileName: t.deliverableFileName,
    }));

    const bkRows: UnifiedRow[] = allBookkeepingEntries.map((b) => ({
      uid: `bk_${b.id}`,
      source: 'bookkeeping',
      id: b.id,
      categoryLabel: 'Bookkeeping',
      companyName: companyNameMap.get(b.companyId) || 'Company',
      ownerEmail: userEmailMap.get(b.ownerId) || '—',
      summary: `${b.month} · Net ${formatCurrency(b.netProfit)}`,
      status: b.status,
      date: (b.createdAt || '').slice(0, 10),
      adminNotes: b.adminNotes || '',
      deliverableFileName: b.deliverableFileName,
    }));

    const mailRows: UnifiedRow[] = allMailItems
      .filter((m) => m.status === 'Scan Requested' || m.status === 'Forward Requested' || m.status === 'Scanned' || m.status === 'Forwarded')
      .map((m) => ({
        uid: `mail_${m.id}`,
        source: 'mail',
        id: m.id,
        categoryLabel: 'Mailroom',
        companyName: companyNameMap.get(m.companyId) || 'Company',
        ownerEmail: userEmailMap.get(m.ownerId) || '—',
        summary: `${m.sender} — ${m.subject}`,
        status: m.status,
        date: m.receivedDate,
        adminNotes: m.adminNotes || '',
        deliverableFileName: m.deliverableFileName,
      }));

    return [...srRows, ...tmRows, ...bkRows, ...mailRows].sort((a, b) =>
      b.date.localeCompare(a.date)
    );
  }, [allBookkeepingEntries, allMailItems, allServiceRequests, allTrademarks, companyNameMap, userEmailMap]);

  const filtered = useMemo(
    () => allRows.filter((r) => tab === 'all' || r.source === tab),
    [allRows, tab]
  );

  const openDrawer = (row: UnifiedRow) => {
    setSelected(row);
    setDraftStatus(row.status);
    setDraftNotes(row.adminNotes);
    setDraftFile(null);
  };

  const getStatusOptions = (source: UnifiedRow['source']): string[] => {
    if (source === 'ein' || source === 'itin' || source === 'banking') {
      return ['Pending', 'In Review', 'Approved', 'Action Required', 'Completed'];
    }
    if (source === 'trademark') {
      return ['Search Requested', 'In Review', 'Ready to File', 'Action Required', 'Completed'];
    }
    if (source === 'bookkeeping') {
      return ['Pending', 'In Review', 'Reconciled'];
    }
    return ['Unopened', 'Scan Requested', 'Scanned', 'Forward Requested', 'Forwarded'];
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    if (selected.source === 'ein' || selected.source === 'itin' || selected.source === 'banking') {
      await adminUpdateServiceRequest(
        selected.id,
        { status: draftStatus as ServiceRequestStatus, adminNotes: draftNotes },
        draftFile
      );
    } else if (selected.source === 'trademark') {
      await adminUpdateTrademarkRequest(
        selected.id,
        { status: draftStatus as TrademarkRequest['status'], adminNotes: draftNotes },
        draftFile
      );
    } else if (selected.source === 'bookkeeping') {
      await adminUpdateBookkeepingRequest(
        selected.id,
        { status: draftStatus as BookkeepingStatus, adminNotes: draftNotes },
        draftFile
      );
    } else {
      await adminUpdateMailRequest(
        selected.id,
        { status: draftStatus as MailStatus, adminNotes: draftNotes },
        draftFile
      );
    }
    setSelected(null);
  };

  return (
    <div className="space-y-5">
      {/* Synced Toggle Buttons */}
      <div className="flex flex-wrap items-center gap-2">
        {TABS.map((t) => {
          const active = tab === t.id;
          const count =
            t.id === 'all'
              ? allRows.length
              : allRows.filter((r) => r.source === t.id).length;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`h-9 px-3.5 rounded-full text-[12.5px] font-semibold cursor-pointer inline-flex items-center gap-1.5 transition-colors ${
                active
                  ? 'bg-[#121117] text-white'
                  : 'bg-white text-[#525563] hover:bg-[#F3EFFE] hover:text-[#5B21B6] shadow-[0_1px_2px_rgba(17,16,21,0.04)]'
              }`}
            >
              <span>{t.label}</span>
              <span
                className={`text-[11px] tabular-nums px-1.5 rounded-full ${
                  active ? 'bg-white/20 text-white' : 'bg-[#F4F5F9] text-neutral-500'
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Unified Requests Table */}
      <section className="surface-card overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-12 text-center">
            <ClipboardList className="w-10 h-10 text-neutral-300 mx-auto mb-3" />
            <p className="text-[15px] font-semibold text-[#121117]">No requests in this queue</p>
            <p className="text-[13px] text-neutral-500 mt-1">
              Submitted EIN, ITIN, US Banking, Trademark, Bookkeeping, and Mail requests appear here automatically.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13px]">
              <thead>
                <tr className="border-b border-[#F0F0F5] bg-[#FAFAFC] text-neutral-400 text-[12px]">
                  <th className="py-3.5 px-5 font-medium">Service</th>
                  <th className="py-3.5 px-4 font-medium">Company</th>
                  <th className="py-3.5 px-4 font-medium">Owner</th>
                  <th className="py-3.5 px-4 font-medium">Details</th>
                  <th className="py-3.5 px-4 font-medium">Price</th>
                  <th className="py-3.5 px-4 font-medium">Status</th>
                  <th className="py-3.5 px-4 font-medium">Date</th>
                  <th className="py-3.5 px-5 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3F3F7]">
                {filtered.map((row) => (
                  <tr
                    key={row.uid}
                    onClick={() => openDrawer(row)}
                    className="hover:bg-[#FAF8FF] cursor-pointer"
                  >
                    <td className="py-3.5 px-5 whitespace-nowrap">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#F3EFFE] text-[#5B21B6] text-[11.5px] font-semibold">
                        {row.categoryLabel}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-[#121117]">
                      {row.companyName}
                    </td>
                    <td className="py-3.5 px-4 text-neutral-600">{row.ownerEmail}</td>
                    <td className="py-3.5 px-4">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[#121117] font-medium">{row.summary}</span>
                        {row.bankType && (
                          <span className="px-2 py-0.5 rounded-full bg-[#EEF2FF] text-[#4F46E5] text-[10.5px] font-semibold">
                            {row.bankType}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-semibold tabular-nums text-[#121117]">
                      {row.price !== undefined ? formatCurrency(row.price) : '—'}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <span className="px-2.5 py-1 rounded-full bg-[#F4F5F9] text-[#121117] text-[11.5px] font-semibold">
                        {row.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-neutral-500 tabular-nums whitespace-nowrap">
                      {row.date}
                    </td>
                    <td className="py-3.5 px-5 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          openDrawer(row);
                        }}
                        className="h-8 px-3 rounded-lg bg-[#121117] text-white text-[12px] font-semibold hover:bg-[#5B21B6] cursor-pointer"
                      >
                        Review
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Action Drawer */}
      {selected && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="fixed inset-0 bg-black/40 backdrop-blur-[2px]" onClick={() => setSelected(null)} />
          <form
            onSubmit={handleSave}
            className="relative w-full max-w-md bg-white h-full shadow-2xl z-10 p-6 overflow-y-auto flex flex-col gap-4"
          >
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#F0F0F5]">
              <div>
                <p className="text-[11.5px] font-semibold uppercase tracking-wider text-[#5B21B6]">
                  {selected.categoryLabel} Request
                </p>
                <h3 className="text-[18px] font-semibold text-[#121117] mt-0.5">
                  {selected.companyName}
                </h3>
                <p className="text-[12.5px] text-neutral-500">{selected.ownerEmail}</p>
              </div>
              <button type="button" onClick={() => setSelected(null)} className="p-1.5 rounded-lg hover:bg-neutral-100 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            {selected.price !== undefined && (
              <div className="rounded-xl bg-[#F8F9FB] p-3.5 flex items-center justify-between text-[13px]">
                <span className="text-neutral-500">
                  {selected.bankType ? `${selected.bankName} (${selected.bankType})` : 'Service Fee'}
                </span>
                <span className="font-semibold text-[#5B21B6] tabular-nums">
                  {formatCurrency(selected.price)}
                </span>
              </div>
            )}

            {selected.rawPayload && Object.keys(selected.rawPayload).length > 0 && (
              <div className="rounded-xl bg-[#F8F9FB] p-3.5 space-y-2 text-[12.5px]">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                  Submitted Details
                </p>
                {Object.entries(selected.rawPayload).map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-3">
                    <span className="text-neutral-500 capitalize">
                      {k.replace(/([A-Z])/g, ' $1')}
                    </span>
                    <span className="font-medium text-[#121117] text-right">{v || '—'}</span>
                  </div>
                ))}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">Status</label>
              <select
                value={draftStatus}
                onChange={(e) => setDraftStatus(e.target.value)}
                className="w-full h-10 px-3 rounded-xl surface-input text-sm outline-none"
              >
                {getStatusOptions(selected.source).map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">
                Admin Notes (visible to user)
              </label>
              <textarea
                rows={3}
                value={draftNotes}
                onChange={(e) => setDraftNotes(e.target.value)}
                placeholder="Share updates, missing items, or approval instructions..."
                className="w-full p-3 rounded-xl surface-input text-sm outline-none resize-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">
                Upload Deliverable File (Optional)
              </label>
              <label className="flex items-center justify-center gap-2 h-11 px-3 rounded-xl border border-dashed border-[#C7C9D6] bg-[#F8F9FB] text-xs font-semibold text-neutral-600 cursor-pointer">
                <FileUp className="w-4 h-4 text-[#5B21B6]" />
                <span className="truncate">
                  {draftFile ? draftFile.name : selected.deliverableFileName || 'Choose PDF or image'}
                </span>
                <input
                  type="file"
                  accept=".pdf,.png,.jpg,.jpeg,.webp"
                  className="hidden"
                  onChange={(e) => setDraftFile(e.target.files?.[0] || null)}
                />
              </label>
            </div>

            <div className="pt-3 mt-auto border-t border-[#F0F0F5] flex justify-end gap-2">
              <button type="button" onClick={() => setSelected(null)} className="h-10 px-4 rounded-xl bg-[#F4F5F9] text-sm font-medium text-neutral-700 cursor-pointer">
                Cancel
              </button>
              <button type="submit" className="h-10 px-5 rounded-xl bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer">
                <CheckCircle2 className="w-4 h-4" />
                Save Update
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
