import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  FileUp,
  Plus,
  ReceiptText,
  Search,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { TaxDeadline, TaxStatus } from '../../types';

const TAX_STATUSES: TaxStatus[] = ['Pending', 'In Progress', 'Upcoming', 'Action Required', 'Filed'];

const STATUS_BADGE: Record<TaxStatus, string> = {
  Pending: 'bg-amber-50 text-amber-700',
  'In Progress': 'bg-[#EEF2FF] text-[#4F46E5]',
  Upcoming: 'bg-slate-100 text-slate-700',
  'Action Required': 'bg-rose-50 text-rose-700',
  Filed: 'bg-emerald-50 text-emerald-700',
};

export const AdminTaxFilingsPage: React.FC = () => {
  const { allTaxDeadlines, allCompanies, allUsers, adminUpsertTaxFiling } = useApp();
  const [search, setSearch] = useState('');
  const [drawerItem, setDrawerItem] = useState<TaxDeadline | null>(null);
  const [isNew, setIsNew] = useState(false);

  // Drawer form state
  const [companyId, setCompanyId] = useState('');
  const [title, setTitle] = useState('');
  const [form, setForm] = useState('IRS Form 1120 / 5472');
  const [jurisdiction, setJurisdiction] = useState('Federal (IRS)');
  const [taxYear, setTaxYear] = useState('2026');
  const [dueDate, setDueDate] = useState('2027-04-15');
  const [status, setStatus] = useState<TaxStatus>('Pending');
  const [description, setDescription] = useState('');
  const [adminNotes, setAdminNotes] = useState('');
  const [file, setFile] = useState<File | null>(null);

  const companyMap = useMemo(() => {
    const m = new Map<string, typeof allCompanies[number]>();
    allCompanies.forEach((c) => m.set(c.id, c));
    return m;
  }, [allCompanies]);

  const userEmailMap = useMemo(() => {
    const m = new Map<string, string>();
    allUsers.forEach((u) => m.set(u.uid, u.email));
    return m;
  }, [allUsers]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return allTaxDeadlines.filter((t) => {
      const comp = companyMap.get(t.companyId);
      const email = userEmailMap.get(t.ownerId) || comp?.founderEmail || '';
      return (
        !q ||
        t.form.toLowerCase().includes(q) ||
        t.title.toLowerCase().includes(q) ||
        (comp?.companyName || '').toLowerCase().includes(q) ||
        email.toLowerCase().includes(q)
      );
    });
  }, [allTaxDeadlines, companyMap, search, userEmailMap]);

  const openEditDrawer = (item: TaxDeadline) => {
    setIsNew(false);
    setDrawerItem(item);
    setCompanyId(item.companyId);
    setTitle(item.title);
    setForm(item.form);
    setJurisdiction(item.jurisdiction);
    setTaxYear(item.taxYear || '2026');
    setDueDate(item.dueDate);
    setStatus(item.status);
    setDescription(item.description || '');
    setAdminNotes(item.adminNotes || '');
    setFile(null);
  };

  const openNewDrawer = () => {
    const first = allCompanies[0];
    setIsNew(true);
    setDrawerItem({
      id: '',
      ownerId: first?.ownerId || '',
      companyId: first?.id || '',
      title: 'Annual Form 1120 / 5472',
      form: 'IRS Form 1120 / 5472',
      jurisdiction: 'Federal (IRS)',
      taxYear: '2026',
      dueDate: '2027-04-15',
      status: 'Pending',
      description: 'Annual foreign-owned US LLC pro-forma return and information disclosure.',
      reminderEnabled: true,
      createdAt: '',
      updatedAt: '',
    });
    setCompanyId(first?.id || '');
    setTitle('Annual Form 1120 / 5472');
    setForm('IRS Form 1120 / 5472');
    setJurisdiction('Federal (IRS)');
    setTaxYear('2026');
    setDueDate('2027-04-15');
    setStatus('Pending');
    setDescription('Annual foreign-owned US LLC pro-forma return and information disclosure.');
    setAdminNotes('');
    setFile(null);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const comp = companyMap.get(companyId);
    if (!comp) return;
    await adminUpsertTaxFiling(
      {
        ...(isNew || !drawerItem?.id ? {} : { id: drawerItem.id }),
        ownerId: comp.ownerId,
        companyId: comp.id,
        title,
        form,
        jurisdiction,
        taxYear,
        dueDate,
        status,
        description,
        adminNotes,
      },
      file
    );
    setDrawerItem(null);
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
            placeholder="Search company, email, or form..."
            className="w-full h-10 pl-10 pr-3.5 rounded-xl bg-[#F4F5F9] text-[13.5px] outline-none focus:bg-white focus:ring-2 focus:ring-[#5B21B6]/20"
          />
        </div>

        <button
          onClick={openNewDrawer}
          disabled={allCompanies.length === 0}
          className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-[13px] font-semibold cursor-pointer disabled:opacity-50"
        >
          <Plus className="w-4 h-4" />
          New Tax Filing
        </button>
      </div>

      {/* Table */}
      <section className="surface-card overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-12 text-center">
            <ReceiptText className="w-10 h-10 text-neutral-300 mx-auto mb-3" />
            <p className="text-[15px] font-semibold text-[#121117]">No tax filings recorded yet</p>
            <p className="text-[13px] text-neutral-500 mt-1">
              Click “New Tax Filing” to assign a Form 1120/5472, 1065, or state report to any client LLC.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13px]">
              <thead>
                <tr className="border-b border-[#F0F0F5] bg-[#FAFAFC] text-neutral-400 text-[12px]">
                  <th className="py-3.5 px-5 font-medium">Company Name</th>
                  <th className="py-3.5 px-4 font-medium">Owner Email</th>
                  <th className="py-3.5 px-4 font-medium">Filing Type</th>
                  <th className="py-3.5 px-4 font-medium">Tax Year</th>
                  <th className="py-3.5 px-4 font-medium">Due Date</th>
                  <th className="py-3.5 px-4 font-medium">Status</th>
                  <th className="py-3.5 px-5 font-medium text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3F3F7]">
                {filtered.map((t) => {
                  const comp = companyMap.get(t.companyId);
                  const email = userEmailMap.get(t.ownerId) || comp?.founderEmail || '—';
                  return (
                    <tr
                      key={t.id}
                      onClick={() => openEditDrawer(t)}
                      className="hover:bg-[#FAF8FF] cursor-pointer"
                    >
                      <td className="py-3.5 px-5 font-semibold text-[#121117]">
                        {comp ? `${comp.companyName} ${comp.suffix}` : t.companyId}
                      </td>
                      <td className="py-3.5 px-4 text-neutral-600">{email}</td>
                      <td className="py-3.5 px-4 text-[#121117]">{t.form}</td>
                      <td className="py-3.5 px-4 tabular-nums text-neutral-600">{t.taxYear || '—'}</td>
                      <td className="py-3.5 px-4 tabular-nums text-neutral-600 whitespace-nowrap">{t.dueDate}</td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className={`px-2.5 py-1 rounded-full text-[11.5px] font-semibold ${STATUS_BADGE[t.status]}`}>
                          {t.status}
                        </span>
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            openEditDrawer(t);
                          }}
                          className="h-8 px-3 rounded-lg bg-[#121117] text-white text-[12px] font-semibold hover:bg-[#5B21B6] cursor-pointer"
                        >
                          Manage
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

      {/* Action Drawer */}
      {drawerItem && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="fixed inset-0 bg-black/40 backdrop-blur-[2px]" onClick={() => setDrawerItem(null)} />
          <form
            onSubmit={handleSave}
            className="relative w-full max-w-md bg-white h-full shadow-2xl z-10 p-6 overflow-y-auto flex flex-col gap-4"
          >
            <div className="flex items-start justify-between gap-3 pb-4 border-b border-[#F0F0F5]">
              <div>
                <h3 className="text-[18px] font-semibold text-[#121117]">
                  {isNew ? 'Create Tax Filing' : 'Update Tax Filing'}
                </h3>
                <p className="text-[12.5px] text-neutral-500 mt-0.5">
                  Upload filed return PDFs straight to the client’s vault.
                </p>
              </div>
              <button type="button" onClick={() => setDrawerItem(null)} className="p-1.5 rounded-lg hover:bg-neutral-100 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">Company</label>
              <select
                value={companyId}
                onChange={(e) => setCompanyId(e.target.value)}
                disabled={!isNew}
                className="w-full h-10 px-3 rounded-xl surface-input text-sm outline-none disabled:opacity-70"
              >
                {allCompanies.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.companyName} {c.suffix} ({c.founderEmail})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">Filing Title</label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full h-10 px-3 rounded-xl surface-input text-sm outline-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">Form Type</label>
                <input
                  type="text"
                  required
                  value={form}
                  onChange={(e) => setForm(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl surface-input text-sm outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">Tax Year</label>
                <input
                  type="text"
                  value={taxYear}
                  onChange={(e) => setTaxYear(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl surface-input text-sm tabular-nums outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">Due Date</label>
                <input
                  type="date"
                  required
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl surface-input text-sm outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">Status</label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as TaxStatus)}
                  className="w-full h-10 px-3 rounded-xl surface-input text-sm outline-none"
                >
                  {TAX_STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">Jurisdiction</label>
              <input
                type="text"
                value={jurisdiction}
                onChange={(e) => setJurisdiction(e.target.value)}
                className="w-full h-10 px-3 rounded-xl surface-input text-sm outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">Description</label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full p-3 rounded-xl surface-input text-sm outline-none resize-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">Admin Notes (visible to client)</label>
              <textarea
                rows={2}
                value={adminNotes}
                onChange={(e) => setAdminNotes(e.target.value)}
                className="w-full p-3 rounded-xl surface-input text-sm outline-none resize-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">
                Upload Filed Tax Return PDF
              </label>
              <label className="flex items-center justify-center gap-2 h-11 px-3 rounded-xl border border-dashed border-[#C7C9D6] bg-[#F8F9FB] text-xs font-semibold text-neutral-600 cursor-pointer">
                <FileUp className="w-4 h-4 text-[#5B21B6]" />
                <span className="truncate">{file ? file.name : drawerItem.filingFileName || 'Choose PDF file'}</span>
                <input type="file" accept=".pdf,.png,.jpg,.jpeg" className="hidden" onChange={(e) => setFile(e.target.files?.[0] || null)} />
              </label>
            </div>

            <div className="pt-3 mt-auto border-t border-[#F0F0F5] flex justify-end gap-2">
              <button type="button" onClick={() => setDrawerItem(null)} className="h-10 px-4 rounded-xl bg-[#F4F5F9] text-sm font-medium text-neutral-700 cursor-pointer">
                Cancel
              </button>
              <button type="submit" className="h-10 px-5 rounded-xl bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer">
                <CheckCircle2 className="w-4 h-4" />
                Save Filing
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
