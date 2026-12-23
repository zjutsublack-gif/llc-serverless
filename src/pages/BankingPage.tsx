import React, { useState } from 'react';
import {
  Building2,
  Check,
  Copy,
  Download,
  Eye,
  EyeOff,
  Landmark,
  Plus,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useActiveCompany } from '../context/CompanyContext';
import { BankingApplicationModal } from '../components/ServiceModals';
import { copyToClipboard, formatCurrency } from '../lib/utils';
import { triggerBlobDownload } from '../lib/fileStore';
import { ServiceRequestStatus } from '../types';

const STATUS_BADGE_MAP: Record<ServiceRequestStatus, string> = {
  Pending: 'bg-amber-50 text-amber-700',
  'In Review': 'bg-[#EEF2FF] text-[#4F46E5]',
  Approved: 'bg-emerald-50 text-emerald-700',
  'Action Required': 'bg-rose-50 text-rose-700',
  Completed: 'bg-emerald-50 text-emerald-700',
};

export const BankingPage: React.FC = () => {
  const {
    userServiceRequests,
    userBankAccounts,
    allDocuments,
    platformSettings,
    loadDocumentFile,
    pushToast,
  } = useApp();
  const { activeCompany } = useActiveCompany();

  const [applyOpen, setApplyOpen] = useState(false);
  const [selectedBankId, setSelectedBankId] = useState<string | undefined>(undefined);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const bankingRequests = userServiceRequests.filter((r) => r.type === 'banking');
  const physicalBanks = platformSettings.banks.filter((b) => b.enabled && b.type === 'Physical');
  const virtualBanks = platformSettings.banks.filter((b) => b.enabled && b.type === 'Virtual');

  const handleCopy = async (key: string, value: string, label: string) => {
    const ok = await copyToClipboard(value);
    if (ok) {
      setCopiedKey(key);
      pushToast(`${label} copied`);
      window.setTimeout(() => setCopiedKey(null), 1600);
    }
  };

  const handleDownloadDeliverable = async (docId?: string, fileName?: string) => {
    if (!docId) return;
    const docRec = allDocuments.find((d) => d.id === docId);
    const result = await loadDocumentFile(
      docRec || { id: docId, fileName: fileName || 'deliverable.pdf', fileUrl: '' }
    );
    if (result.blob) {
      triggerBlobDownload(result.blob, docRec?.fileName || fileName || 'deliverable.pdf');
      return;
    }
    if (result.url) {
      triggerBlobDownload(result.url, docRec?.fileName || fileName || 'deliverable.pdf');
      return;
    }
    pushToast('File unavailable', 'Deliverable file could not be loaded from cloud storage.', 'info');
  };

  const openApplyFor = (bankId?: string) => {
    setSelectedBankId(bankId);
    setApplyOpen(true);
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Header Banner */}
      <section className="velvet-hero-card rounded-[22px] p-5 sm:p-7 text-white flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-[12px] text-white/65 font-medium">
            US Business Banking {activeCompany ? `· ${activeCompany.companyName} ${activeCompany.suffix}` : ''}
          </p>
          <h2 className="text-[22px] sm:text-[28px] font-semibold tracking-tight mt-1">
            Apply &amp; manage your US bank accounts
          </h2>
          <p className="text-[13px] text-white/70 mt-1 max-w-xl">
            Track submitted bank applications, download deliverables, and view assigned account credentials strictly for the active entity.
          </p>
        </div>

        <button
          onClick={() => openApplyFor()}
          className="inline-flex items-center gap-2 h-11 px-5 rounded-xl bg-white text-[#121117] text-[13px] font-semibold hover:bg-violet-50 cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          Apply for US Bank Account
        </button>
      </section>

      {/* Assigned Bank Account Credentials (from Admin) */}
      {userBankAccounts.length > 0 && (
        <section className="surface-card p-5 sm:p-6 space-y-4">
          <div>
            <h3 className="text-[16px] font-semibold text-[#121117]">
              Active Bank Accounts &amp; Credentials
            </h3>
            <p className="text-[12.5px] text-neutral-500 mt-0.5">
              Private login details assigned by our team strictly for {activeCompany?.companyName}.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {userBankAccounts.map((acc) => {
              const revealed = Boolean(revealedIds[acc.id]);
              return (
                <div
                  key={acc.id}
                  className="rounded-2xl bg-[#F8F9FB] border border-[#ECEDF4] p-4 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[15px] font-semibold text-[#121117]">{acc.bankName}</p>
                      <span className="inline-flex items-center mt-1 px-2 py-0.5 rounded-full bg-white text-[11px] font-semibold text-[#5B21B6]">
                        {acc.bankType} Bank
                      </span>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11.5px] font-semibold">
                      {acc.status}
                    </span>
                  </div>

                  <div className="space-y-2 text-[12.5px]">
                    <div className="flex items-center justify-between gap-2 bg-white rounded-xl px-3 py-2">
                      <div className="min-w-0">
                        <p className="text-[10.5px] uppercase tracking-wider text-neutral-400">Login Email</p>
                        <p className="font-medium text-[#121117] truncate">{acc.loginEmail}</p>
                      </div>
                      <button
                        onClick={() => handleCopy(`em_${acc.id}`, acc.loginEmail, 'Login email')}
                        className="p-1.5 rounded-lg hover:bg-[#F4F5F9] text-neutral-500 cursor-pointer"
                      >
                        {copiedKey === `em_${acc.id}` ? (
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                    </div>

                    {acc.loginPassword && (
                      <div className="flex items-center justify-between gap-2 bg-white rounded-xl px-3 py-2">
                        <div className="min-w-0">
                          <p className="text-[10.5px] uppercase tracking-wider text-neutral-400">Password</p>
                          <p className="font-medium text-[#121117] truncate">
                            {revealed ? acc.loginPassword : '••••••••••••'}
                          </p>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            onClick={() =>
                              setRevealedIds((prev) => ({ ...prev, [acc.id]: !prev[acc.id] }))
                            }
                            aria-label={revealed ? 'Hide password' : 'Show password'}
                            className="p-1.5 rounded-lg hover:bg-[#F4F5F9] text-neutral-500 cursor-pointer"
                          >
                            {revealed ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                          </button>
                          <button
                            onClick={() => handleCopy(`pw_${acc.id}`, acc.loginPassword, 'Password')}
                            className="p-1.5 rounded-lg hover:bg-[#F4F5F9] text-neutral-500 cursor-pointer"
                          >
                            {copiedKey === `pw_${acc.id}` ? (
                              <Check className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {acc.notes && (
                    <p className="text-[12px] text-neutral-600 leading-relaxed pt-1">
                      Note: {acc.notes}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Banking Applications Table */}
      <section className="surface-card overflow-hidden">
        <div className="p-5 sm:px-6 border-b border-[#F0F0F5] flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-[16px] font-semibold text-[#121117]">
              Submitted Banking Applications
            </h3>
            <p className="text-[12.5px] text-neutral-500 mt-0.5">
              {activeCompany
                ? `Showing requests strictly for ${activeCompany.companyName} ${activeCompany.suffix}`
                : 'Select a company to see scoped banking applications.'}
            </p>
          </div>
          <span className="text-[12px] text-neutral-400 tabular-nums">
            {bankingRequests.length} {bankingRequests.length === 1 ? 'request' : 'requests'}
          </span>
        </div>

        {bankingRequests.length === 0 ? (
          <div className="p-10 text-center">
            <Landmark className="w-10 h-10 text-neutral-300 mx-auto mb-3" />
            <p className="text-[15px] font-semibold text-[#121117]">
              No banking applications for this entity yet
            </p>
            <p className="text-[13px] text-neutral-500 mt-1">
              Click “Apply for US Bank Account” or pick a bank from the showcase below.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13px]">
              <thead>
                <tr className="border-b border-[#F0F0F5] bg-[#FAFAFC] text-neutral-400 text-[12px]">
                  <th className="py-3 px-5 font-medium">Bank</th>
                  <th className="py-3 px-4 font-medium">Type</th>
                  <th className="py-3 px-4 font-medium">Status</th>
                  <th className="py-3 px-4 font-medium">Price</th>
                  <th className="py-3 px-4 font-medium">Submitted</th>
                  <th className="py-3 px-5 font-medium">Admin Notes / Deliverable</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F3F3F7]">
                {bankingRequests.map((req) => (
                  <tr key={req.id} className="hover:bg-[#FAFAFC]">
                    <td className="py-3.5 px-5 font-semibold text-[#121117]">
                      {req.bankName || 'US Bank'}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="px-2.5 py-0.5 rounded-full bg-[#F4F5F9] text-[11.5px] font-semibold text-[#121117]">
                        {req.bankType || 'Virtual'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2.5 py-1 rounded-full text-[11.5px] font-semibold ${STATUS_BADGE_MAP[req.status]}`}
                      >
                        {req.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 font-semibold tabular-nums text-[#121117]">
                      {formatCurrency(req.price)}
                    </td>
                    <td className="py-3.5 px-4 text-neutral-500 tabular-nums whitespace-nowrap">
                      {req.createdAt.slice(0, 10)}
                    </td>
                    <td className="py-3.5 px-5">
                      <div className="space-y-1">
                        {req.adminNotes ? (
                          <p className="text-[12.5px] text-neutral-600">{req.adminNotes}</p>
                        ) : (
                          <span className="text-[12px] text-neutral-400">No notes yet</span>
                        )}
                        {req.deliverableDocId && (
                          <button
                            onClick={() =>
                              handleDownloadDeliverable(req.deliverableDocId, req.deliverableFileName)
                            }
                            className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#5B21B6] hover:underline cursor-pointer"
                          >
                            <Download className="w-3.5 h-3.5" />
                            {req.deliverableFileName || 'Download deliverable'}
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Available US Banks Showcase */}
      <div className="space-y-5">
        {/* Virtual Banks */}
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <Landmark className="w-4.5 h-4.5 text-[#5B21B6]" />
            <h3 className="text-[16px] font-semibold text-[#121117]">US Virtual Banks</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {virtualBanks.map((bank) => (
              <div
                key={bank.id}
                className="surface-card surface-card-hover p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="text-[16px] font-semibold text-[#121117]">{bank.name}</h4>
                    <span className="text-[15px] font-semibold text-[#5B21B6] tabular-nums">
                      {formatCurrency(bank.price)}
                    </span>
                  </div>
                  <p className="text-[11.5px] font-medium text-emerald-600 mt-0.5">
                    Virtual · {bank.turnaround}
                  </p>
                  <p className="text-[12.5px] text-neutral-500 mt-2 leading-relaxed">
                    {bank.description}
                  </p>
                </div>
                <button
                  onClick={() => openApplyFor(bank.id)}
                  className="w-full h-9 rounded-xl bg-[#F4F5F9] hover:bg-[#121117] hover:text-white text-[12.5px] font-semibold text-[#121117] transition-colors cursor-pointer"
                >
                  Apply with {bank.name}
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Physical Banks */}
        <section className="space-y-3">
          <div className="flex items-center gap-2">
            <Building2 className="w-4.5 h-4.5 text-[#5B21B6]" />
            <h3 className="text-[16px] font-semibold text-[#121117]">US Physical Banks</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {physicalBanks.map((bank) => (
              <div
                key={bank.id}
                className="surface-card surface-card-hover p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="text-[16px] font-semibold text-[#121117]">{bank.name}</h4>
                    <span className="text-[15px] font-semibold text-[#5B21B6] tabular-nums">
                      {formatCurrency(bank.price)}
                    </span>
                  </div>
                  <p className="text-[11.5px] font-medium text-[#4F46E5] mt-0.5">
                    Physical Branch · {bank.turnaround}
                  </p>
                  <p className="text-[12.5px] text-neutral-500 mt-2 leading-relaxed">
                    {bank.description}
                  </p>
                </div>
                <button
                  onClick={() => openApplyFor(bank.id)}
                  className="w-full h-9 rounded-xl bg-[#F4F5F9] hover:bg-[#121117] hover:text-white text-[12.5px] font-semibold text-[#121117] transition-colors cursor-pointer"
                >
                  Apply with {bank.name}
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>

      {applyOpen && (
        <BankingApplicationModal
          initialBankId={selectedBankId}
          onClose={() => setApplyOpen(false)}
        />
      )}
    </div>
  );
};
