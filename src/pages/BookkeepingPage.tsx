import React, { useState } from 'react';
import { BookOpenCheck, CheckCircle2, Clock, Plus, Upload, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useActiveCompany } from '../context/CompanyContext';
import { formatCurrency, getStateCode } from '../lib/utils';

export const BookkeepingPage: React.FC = () => {
  const {
    currentUser,
    userBookkeepingEntries,
    addBookkeepingEntry,
    decrementBookkeepingPending,
    uploadUserDocument,
    pushToast,
  } = useApp();
  const { activeCompany } = useActiveCompany();

  const currentMonthLabel = new Date().toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  const [modalOpen, setModalOpen] = useState(false);
  const [monthInput, setMonthInput] = useState(currentMonthLabel);
  const [revenueInput, setRevenueInput] = useState('');
  const [expensesInput, setExpensesInput] = useState('');

  const [receiptModalOpen, setReceiptModalOpen] = useState(false);
  const [receiptTitle, setReceiptTitle] = useState('');
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [receiptFileKey, setReceiptFileKey] = useState(0);
  const [uploadingReceipt, setUploadingReceipt] = useState(false);

  const latest = userBookkeepingEntries[0] || null;
  const totalRevenue = userBookkeepingEntries.reduce((sum, e) => sum + e.revenue, 0);
  const totalExpenses = userBookkeepingEntries.reduce((sum, e) => sum + e.expenses, 0);
  const totalNet = totalRevenue - totalExpenses;
  const totalPending = userBookkeepingEntries.reduce((sum, e) => sum + e.pendingItems, 0);
  const marginPct = latest && latest.revenue > 0 ? Math.round((latest.netProfit / latest.revenue) * 100) : 0;

  const openReceiptModal = () => {
    if (!activeCompany || !currentUser) {
      pushToast('Form a company first', 'Register a US entity to attach receipts or statements.', 'info');
      return;
    }
    setReceiptTitle('');
    setReceiptFile(null);
    setReceiptFileKey((k) => k + 1);
    setReceiptModalOpen(true);
  };

  const handleUploadReceiptSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeCompany || !currentUser) {
      pushToast('Form a company first', 'Register a US entity to attach receipts or statements.', 'info');
      return;
    }
    if (!receiptFile) {
      pushToast('Select a file', 'Choose a PDF, image, or CSV receipt file to upload.', 'error');
      return;
    }
    setUploadingReceipt(true);
    try {
      await uploadUserDocument({
        companyId: activeCompany.id,
        ownerId: currentUser.uid,
        companyName: `${activeCompany.companyName} ${activeCompany.suffix}`,
        title: receiptTitle.trim() || receiptFile.name,
        type: 'Bank Statement',
        file: receiptFile,
      });
      if (latest && latest.pendingItems > 0) {
        await decrementBookkeepingPending(latest.id);
      }
      setReceiptTitle('');
      setReceiptFile(null);
      setReceiptFileKey((k) => k + 1);
      setReceiptModalOpen(false);
    } finally {
      setUploadingReceipt(false);
    }
  };

  const handleAddCycle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!monthInput.trim()) return;
    await addBookkeepingEntry({
      month: monthInput.trim(),
      revenue: Number(revenueInput) || 0,
      expenses: Number(expensesInput) || 0,
      pendingItems: 1,
      status: 'In Review',
    });
    setRevenueInput('');
    setExpensesInput('');
    setModalOpen(false);
  };

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Status Banner */}
      <section className="velvet-hero-card rounded-[20px] sm:rounded-[24px] p-4 sm:p-7 text-white flex flex-wrap items-center justify-between gap-3.5 sm:gap-4">
        <div>
          <p className="text-[11.5px] sm:text-[12.5px] font-medium text-emerald-400">
            {activeCompany
              ? `Bookkeeping · ${getStateCode(activeCompany.state)} ${activeCompany.entityType}`
              : 'US Bookkeeping'}
          </p>
          <h2 className="text-[20px] sm:text-[24px] font-semibold tracking-tight mt-1">
            {activeCompany
              ? `${activeCompany.companyName} ${activeCompany.suffix}`
              : 'No Company Selected'}
          </h2>
          <p className="text-[13px] text-white/65 mt-1">
            Monthly reconciliation, P&amp;L statements, and tax-ready categorization scoped strictly to this entity.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setModalOpen(true)}
            disabled={!activeCompany}
            className="inline-flex items-center gap-1.5 h-10 px-4 rounded-xl bg-white/15 hover:bg-white/25 text-white text-[13px] font-semibold disabled:opacity-45 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Entry
          </button>
          <button
            onClick={openReceiptModal}
            disabled={!activeCompany}
            className="inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-white text-[#121117] text-[13px] font-semibold hover:bg-violet-50 disabled:opacity-45 cursor-pointer"
          >
            <Upload className="w-4 h-4" />
            Upload Receipt
          </button>
        </div>
      </section>

      {/* Summary Metrics (strictly scoped to activeCompanyId) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
        <div className="surface-card-soft p-3.5 sm:p-5">
          <p className="text-[11.5px] sm:text-[12.5px] text-neutral-500 font-medium">
            {latest ? 'Latest Revenue' : 'Total Revenue'}
          </p>
          <p className="text-[22px] sm:text-[30px] font-semibold tabular-nums text-[#121117] mt-1.5 sm:mt-2 leading-none">
            {formatCurrency(latest ? latest.revenue : 0)}
          </p>
          <p className="text-[11px] sm:text-[12px] text-neutral-500 mt-1.5 sm:mt-2 truncate">
            {latest ? `FY: ${formatCurrency(totalRevenue)}` : 'No entries yet'}
          </p>
        </div>

        <div className="surface-card-soft p-3.5 sm:p-5">
          <p className="text-[11.5px] sm:text-[12.5px] text-neutral-500 font-medium">
            {latest ? 'Latest Expenses' : 'Total Expenses'}
          </p>
          <p className="text-[22px] sm:text-[30px] font-semibold tabular-nums text-[#121117] mt-1.5 sm:mt-2 leading-none">
            {formatCurrency(latest ? latest.expenses : 0)}
          </p>
          <p className="text-[11px] sm:text-[12px] text-neutral-500 mt-1.5 sm:mt-2 truncate">
            {latest ? `FY: ${formatCurrency(totalExpenses)}` : 'No receipts yet'}
          </p>
        </div>

        <div className="surface-card-soft p-3.5 sm:p-5">
          <p className="text-[11.5px] sm:text-[12.5px] text-neutral-500 font-medium">Net Profit</p>
          <p className="text-[22px] sm:text-[30px] font-semibold tabular-nums text-[#121117] mt-1.5 sm:mt-2 leading-none">
            {formatCurrency(latest ? latest.netProfit : totalNet)}
          </p>
          <p className="text-[11px] sm:text-[12px] text-[#5B4CE6] font-medium mt-1.5 sm:mt-2 truncate">
            {latest ? `${marginPct}% margin` : '—'}
          </p>
        </div>

        <div className="surface-card-soft p-3.5 sm:p-5">
          <p className="text-[11.5px] sm:text-[12.5px] text-neutral-500 font-medium">Pending</p>
          <p className="text-[22px] sm:text-[30px] font-semibold tabular-nums text-[#121117] mt-1.5 sm:mt-2 leading-none">
            {totalPending}
          </p>
          <p className="text-[11px] sm:text-[12px] text-amber-600 font-medium mt-1.5 sm:mt-2 truncate">
            {totalPending > 0 ? 'Awaiting review' : 'All caught up'}
          </p>
        </div>
      </div>

      {/* Accounting Cycle Table */}
      <section className="surface-card overflow-hidden">
        <div className="p-5 sm:px-6 border-b border-[#F0F0F5] flex items-center justify-between gap-2">
          <h3 className="text-[16px] font-semibold text-[#121117]">
            Monthly Accounting Cycles
          </h3>
          <span className="text-[12px] text-neutral-400">
            {activeCompany ? `${activeCompany.companyName} ${activeCompany.suffix}` : 'FY 2026'}
          </span>
        </div>

        {userBookkeepingEntries.length === 0 ? (
          <div className="p-12 text-center">
            <BookOpenCheck className="w-10 h-10 text-neutral-300 mx-auto mb-3" />
            <p className="text-[15px] font-semibold text-[#121117]">
              {activeCompany
                ? `No bookkeeping entries for ${activeCompany.companyName} ${activeCompany.suffix} yet`
                : 'No active company selected'}
            </p>
            <p className="text-[13px] text-neutral-500 mt-1 max-w-md mx-auto">
              Ledgers are strictly isolated per company. Add a monthly cycle or upload a receipt bundle to start tracking revenue and expenses for this entity.
            </p>
            {activeCompany && (
              <button
                onClick={() => setModalOpen(true)}
                className="mt-5 inline-flex items-center gap-1.5 h-10 px-5 rounded-xl bg-[#121117] text-white text-[13px] font-semibold hover:bg-[#23212E] cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Log first monthly cycle
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13.5px]">
              <thead>
                <tr className="bg-[#FAFAFC] border-b border-[#F0F0F5] text-[12px] text-neutral-400">
                  <th className="py-3 px-6 font-medium">Cycle</th>
                  <th className="py-3 px-4 font-medium text-right">Revenue</th>
                  <th className="py-3 px-4 font-medium text-right">Expenses</th>
                  <th className="py-3 px-4 font-medium text-right">Net Profit</th>
                  <th className="py-3 px-4 font-medium text-right">Pending</th>
                  <th className="py-3 px-6 font-medium text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3F3F7]">
                {userBookkeepingEntries.map((c) => (
                  <tr key={c.id} className="hover:bg-[#FAFAFC]">
                    <td className="py-3.5 px-6 font-semibold text-[#121117]">{c.month}</td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#121117]">
                      {formatCurrency(c.revenue)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-neutral-600">
                      {formatCurrency(c.expenses)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-semibold tabular-nums text-emerald-700">
                      {formatCurrency(c.netProfit)}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-neutral-500">
                      {c.pendingItems}
                    </td>
                    <td className="py-3.5 px-6 text-right">
                      <span
                        className={`inline-flex items-center gap-1.5 text-[12px] font-semibold ${
                          c.status === 'Reconciled' ? 'text-emerald-600' : 'text-amber-600'
                        }`}
                      >
                        {c.status === 'Reconciled' ? (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        ) : (
                          <Clock className="w-3.5 h-3.5" />
                        )}
                        {c.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Add Ledger Entry Modal */}
      {modalOpen && activeCompany && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4">
          <form onSubmit={handleAddCycle} className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11.5px] font-medium text-[#5B21B6]">
                  {activeCompany.companyName} {activeCompany.suffix}
                </p>
                <h3 className="text-[17px] font-semibold text-[#121117]">Add Bookkeeping Cycle</h3>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 rounded-lg text-neutral-400 hover:bg-neutral-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                Accounting Month
              </label>
              <input
                type="text"
                required
                value={monthInput}
                onChange={(e) => setMonthInput(e.target.value)}
                placeholder="e.g. January 2027"
                className="w-full h-10 px-3.5 rounded-xl surface-input text-sm outline-none focus:bg-white focus:border-[#5B21B6]"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                  Revenue (USD)
                </label>
                <input
                  type="number"
                  min={0}
                  required
                  value={revenueInput}
                  onChange={(e) => setRevenueInput(e.target.value)}
                  placeholder="0"
                  className="w-full h-10 px-3.5 rounded-xl surface-input font-mono text-sm outline-none focus:bg-white focus:border-[#5B21B6]"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                  Expenses (USD)
                </label>
                <input
                  type="number"
                  min={0}
                  required
                  value={expensesInput}
                  onChange={(e) => setExpensesInput(e.target.value)}
                  placeholder="0"
                  className="w-full h-10 px-3.5 rounded-xl surface-input font-mono text-sm outline-none focus:bg-white focus:border-[#5B21B6]"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="h-10 px-4 rounded-xl bg-[#F2F2F6] hover:bg-[#E8E8EF] text-sm font-medium cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-10 px-5 rounded-xl bg-[#5B21B6] text-white text-sm font-semibold hover:bg-[#4C1D95] cursor-pointer"
              >
                Save Cycle
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Upload Receipt Modal */}
      {receiptModalOpen && activeCompany && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4">
          <form
            onSubmit={handleUploadReceiptSubmit}
            className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11.5px] font-medium text-[#5B21B6]">
                  {activeCompany.companyName} {activeCompany.suffix}
                </p>
                <h3 className="text-[17px] font-semibold text-[#121117]">Upload Receipt</h3>
              </div>
              <button
                type="button"
                onClick={() => setReceiptModalOpen(false)}
                className="p-1 rounded-lg text-neutral-400 hover:bg-neutral-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                Title (optional)
              </label>
              <input
                type="text"
                value={receiptTitle}
                onChange={(e) => setReceiptTitle(e.target.value)}
                placeholder="Defaults to selected file name"
                className="w-full h-10 px-3.5 rounded-xl surface-input text-sm outline-none focus:bg-white focus:border-[#5B21B6]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                Receipt file (PDF, image, or CSV) *
              </label>
              <input
                key={receiptFileKey}
                type="file"
                required
                accept=".pdf,.png,.jpg,.jpeg,.webp,.csv,.doc,.docx"
                onChange={(e) => setReceiptFile(e.target.files?.[0] || null)}
                className="w-full text-xs text-neutral-600 file:mr-3 file:py-2 file:px-3.5 file:rounded-lg file:border-0 file:bg-[#F3EFFE] file:text-[#5B21B6] file:font-semibold"
              />
              {receiptFile && (
                <p className="text-[11.5px] font-mono text-neutral-500 mt-1.5 truncate">
                  Selected: {receiptFile.name} ({Math.max(1, Math.round(receiptFile.size / 1024))} KB)
                </p>
              )}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setReceiptModalOpen(false)}
                className="h-10 px-4 rounded-xl bg-[#F2F2F6] hover:bg-[#E8E8EF] text-sm font-medium cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={uploadingReceipt || !receiptFile}
                className="h-10 px-5 rounded-xl bg-[#5B21B6] text-white text-sm font-semibold hover:bg-[#4C1D95] disabled:opacity-50 cursor-pointer"
              >
                {uploadingReceipt ? 'Uploading...' : 'Upload Receipt'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
