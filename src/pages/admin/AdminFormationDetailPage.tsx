import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Building2,
  CheckCircle2,
  Download,
  Eye,
  EyeOff,
  FileText,
  FileUp,
  Landmark,
  MapPin,
  Plus,
  Trash2,
  Users,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { FORMATION_STEPS } from '../../data/constants';
import {
  BankCredentialStatus,
  CompanyBankAccount,
  DocumentRecord,
  DocumentType,
  FormationStatus,
  StructuredAddress,
} from '../../types';
import { formatCurrency, getStateCode, todayIsoDate } from '../../lib/utils';
import { triggerBlobDownload } from '../../lib/fileStore';

const ADMIN_DOC_TYPES: DocumentType[] = [
  'Articles of Organization',
  'EIN Confirmation Letter (CP 575)',
  'Operating Agreement',
  'Certificate of Good Standing',
  'Bylaws',
  'Tax Return',
  'Other',
];

const BANK_CRED_STATUSES: BankCredentialStatus[] = [
  'Pending Verification',
  'Under Review',
  'Active',
  'Suspended',
  'Closed',
];

const STATUS_PILL_STYLES: Record<FormationStatus, string> = {
  'Application Received': 'bg-amber-50 text-amber-700',
  'Name Check': 'bg-amber-50 text-amber-700',
  'State Filing Submitted': 'bg-[#EEF2FF] text-[#4F46E5]',
  'Articles Approved': 'bg-[#F3EFFE] text-[#5B21B6]',
  'EIN Assigned': 'bg-emerald-50 text-emerald-700',
  'Formation Complete': 'bg-emerald-50 text-emerald-700',
};

export const AdminFormationDetailPage: React.FC = () => {
  const {
    selectedAdminFormationId,
    backToAdminFormations,
    allCompanies,
    allDocuments,
    allBankAccounts,
    platformSettings,
    adminUpdateCompany,
    adminSaveCompanyAddresses,
    adminDeleteDocument,
    adminUpsertBankAccount,
    adminDeleteBankAccount,
    uploadUserDocument,
    loadDocumentFile,
    pushToast,
  } = useApp();

  const company = useMemo(
    () => allCompanies.find((c) => c.id === selectedAdminFormationId) || null,
    [allCompanies, selectedAdminFormationId]
  );

  // Formation Status & EIN
  const [draftStatus, setDraftStatus] = useState<FormationStatus>('Application Received');
  const [draftEin, setDraftEin] = useState('');

  // Vault Document Upload
  const [docType, setDocType] = useState<DocumentType>('Articles of Organization');
  const [docTitle, setDocTitle] = useState('');
  const [docFile, setDocFile] = useState<File | null>(null);
  const [fileInputKey, setFileInputKey] = useState(0);
  const [uploadingDoc, setUploadingDoc] = useState(false);

  // Embedded Structured Addresses
  const [raAgent, setRaAgent] = useState<StructuredAddress>({
    label: '',
    street: '',
    city: '',
    state: '',
    zip: '',
  });
  const [vaAddr, setVaAddr] = useState<StructuredAddress>({
    label: '',
    street: '',
    city: '',
    state: '',
    zip: '',
  });

  // Multiple Bank Accounts Editor
  const [showAddBank, setShowAddBank] = useState(false);
  const [editingBankId, setEditingBankId] = useState<string | null>(null);
  const [bankSelectId, setBankSelectId] = useState('');
  const [bankLoginEmail, setBankLoginEmail] = useState('');
  const [bankLoginPassword, setBankLoginPassword] = useState('');
  const [bankStatus, setBankStatus] = useState<BankCredentialStatus>('Pending Verification');
  const [bankNotes, setBankNotes] = useState('');
  const [revealedBankIds, setRevealedBankIds] = useState<Record<string, boolean>>({});

  useEffect(() => {
    if (!company) return;
    setDraftStatus(company.status);
    setDraftEin(company.ein || '');
    setDocTitle(`${company.companyName} — Articles of Organization`);
    setRaAgent(
      company.registeredAgentDetails || {
        label: '',
        street: '',
        city: '',
        state: '',
        zip: '',
      }
    );
    setVaAddr(
      company.virtualAddressDetails || {
        label: '',
        street: '',
        city: '',
        state: '',
        zip: '',
      }
    );
  }, [company]);

  const companyDocs = useMemo(
    () => (company ? allDocuments.filter((d) => d.companyId === company.id) : []),
    [allDocuments, company]
  );

  const companyBankAccounts = useMemo(
    () => (company ? allBankAccounts.filter((b) => b.companyId === company.id) : []),
    [allBankAccounts, company]
  );

  const availableBanks = platformSettings.banks;

  if (!company) {
    return (
      <div className="space-y-4">
        <button
          onClick={backToAdminFormations}
          className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#5B21B6] hover:underline cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to LLC Formation Requests
        </button>
        <div className="surface-card p-12 text-center">
          <Building2 className="w-10 h-10 text-neutral-300 mx-auto mb-3" />
          <p className="text-[16px] font-semibold text-[#121117]">Company record not found</p>
          <p className="text-[13px] text-neutral-500 mt-1">
            Select an entity from the LLC Formation Requests table to inspect or edit it.
          </p>
        </div>
      </div>
    );
  }

  const planName =
    platformSettings.plans.find((p) => p.id === company.planId)?.name || company.planId;

  const handleSaveStatus = async () => {
    await adminUpdateCompany(company.id, {
      status: draftStatus,
      formationDate:
        company.formationDate ||
        (draftStatus === 'Articles Approved' ||
        draftStatus === 'EIN Assigned' ||
        draftStatus === 'Formation Complete'
          ? todayIsoDate()
          : ''),
    });
  };

  const handleSaveEin = async () => {
    await adminUpdateCompany(company.id, { ein: draftEin.trim() });
  };

  const handleUploadDoc = async (e: React.FormEvent) => {
    e.preventDefault();
    if (uploadingDoc) return;
    if (!docFile) {
      pushToast('Select a file', 'Choose a PDF or image file before uploading.', 'error');
      return;
    }
    setUploadingDoc(true);
    try {
      await uploadUserDocument({
        companyId: company.id,
        ownerId: company.ownerId,
        companyName: `${company.companyName} ${company.suffix}`,
        title: docTitle.trim() || `${company.companyName} — ${docType}`,
        type: docType,
        file: docFile,
      });
      setDocFile(null);
      setFileInputKey((k) => k + 1);
      setDocTitle(`${company.companyName} — ${docType}`);
    } catch {
      // Error toast already shown by uploadUserDocument
    } finally {
      setUploadingDoc(false);
    }
  };

  const handleDownloadDoc = async (doc: DocumentRecord) => {
    const result = await loadDocumentFile(doc);
    if (result.blob) {
      triggerBlobDownload(result.blob, doc.fileName);
      return;
    }
    if (result.url) {
      triggerBlobDownload(result.url, doc.fileName);
      return;
    }
    pushToast(
      'File unavailable',
      'No cloud file is attached to this legacy record. Delete and re-upload it so it is available everywhere.',
      'info'
    );
  };

  const handleSaveAddresses = async (e: React.FormEvent) => {
    e.preventDefault();
    await adminSaveCompanyAddresses(company.id, raAgent, vaAddr);
  };

  const openAddBankForm = () => {
    setEditingBankId(null);
    setBankSelectId(availableBanks[0]?.id || '');
    setBankLoginEmail('');
    setBankLoginPassword('');
    setBankStatus('Pending Verification');
    setBankNotes('');
    setShowAddBank(true);
  };

  const openEditBankForm = (acc: CompanyBankAccount) => {
    setEditingBankId(acc.id);
    setBankSelectId(acc.bankId || availableBanks.find((b) => b.name === acc.bankName)?.id || '');
    setBankLoginEmail(acc.loginEmail);
    setBankLoginPassword(acc.loginPassword);
    setBankStatus(acc.status);
    setBankNotes(acc.notes);
    setShowAddBank(true);
  };

  const handleSaveBankAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    const chosen = availableBanks.find((b) => b.id === bankSelectId) || availableBanks[0];
    if (!chosen || !bankLoginEmail.trim()) return;
    await adminUpsertBankAccount({
      ...(editingBankId ? { id: editingBankId } : {}),
      ownerId: company.ownerId,
      companyId: company.id,
      bankId: chosen.id,
      bankName: chosen.name,
      bankType: chosen.type,
      loginEmail: bankLoginEmail.trim(),
      loginPassword: bankLoginPassword,
      status: bankStatus,
      notes: bankNotes,
    });
    setShowAddBank(false);
    setEditingBankId(null);
  };

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="space-y-3">
        <button
          onClick={backToAdminFormations}
          className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#5B21B6] hover:underline cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to LLC Formation Requests
        </button>

        <div className="surface-card p-5 sm:p-6 flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-[22px] sm:text-[26px] font-semibold text-[#121117] tracking-tight">
                {company.companyName} {company.suffix}
              </h2>
              <span className="px-2.5 py-0.5 rounded-full bg-[#F4F5F9] text-[12px] font-semibold text-[#121117]">
                {company.entityType}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-[#F3EFFE] text-[12px] font-semibold text-[#5B21B6]">
                {getStateCode(company.state)}
              </span>
            </div>
            <p className="text-[13px] text-neutral-500">
              Owner: <span className="font-medium text-[#121117]">{company.founderName}</span> · {company.founderEmail} · ID: <span className="tabular-nums">{company.id}</span>
            </p>
          </div>
          <span
            className={`px-3.5 py-1.5 rounded-full text-[12.5px] font-semibold ${
              STATUS_PILL_STYLES[company.status]
            }`}
          >
            {company.status}
          </span>
        </div>
      </div>

      {/* 2-Column Top Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* 1. Formation Progress & EIN Card */}
        <section className="lg:col-span-5 surface-card p-5 sm:p-6 space-y-5">
          <h3 className="text-[16px] font-semibold text-[#121117]">
            1. Formation Progress &amp; EIN
          </h3>

          <div className="space-y-2">
            <label className="block text-xs font-semibold text-neutral-700">
              Formation Status
            </label>
            <div className="flex items-center gap-2">
              <select
                value={draftStatus}
                onChange={(e) => setDraftStatus(e.target.value as FormationStatus)}
                className="flex-1 h-10 px-3 rounded-xl surface-input text-[13px] font-medium outline-none"
              >
                {FORMATION_STEPS.map((st) => (
                  <option key={st} value={st}>{st}</option>
                ))}
              </select>
              <button
                onClick={handleSaveStatus}
                className="h-10 px-4 rounded-xl bg-[#121117] hover:bg-[#5B21B6] text-white text-[12.5px] font-semibold whitespace-nowrap cursor-pointer inline-flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                Save Status
              </button>
            </div>
            <p className="text-[11.5px] text-neutral-400">
              Syncs live to the founder’s My Company status tracker.
            </p>
          </div>

          <div className="h-px bg-[#F0F0F5]" />

          <div className="space-y-2">
            <label className="block text-xs font-semibold text-neutral-700">
              Official EIN Number
            </label>
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={draftEin}
                onChange={(e) => setDraftEin(e.target.value)}
                placeholder="e.g. 88-4920174"
                className="flex-1 h-10 px-3.5 rounded-xl surface-input text-[13px] tabular-nums outline-none"
              />
              <button
                onClick={handleSaveEin}
                className="h-10 px-4 rounded-xl bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-[12.5px] font-semibold whitespace-nowrap cursor-pointer"
              >
                Save EIN
              </button>
            </div>
            <p className="text-[11.5px] text-neutral-400">
              Immediately displayed on the founder’s My Company dashboard.
            </p>
          </div>
        </section>

        {/* 2. Company & Founder Summary Card */}
        <section className="lg:col-span-7 surface-card p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h3 className="text-[16px] font-semibold text-[#121117]">
              2. Company &amp; Founder Summary
            </h3>
            <span className="text-[15px] font-semibold text-[#5B21B6] tabular-nums">
              Total Paid: {formatCurrency(company.totalFee)}
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-[13px]">
            <div>
              <p className="text-[11.5px] text-neutral-400">Desired Name</p>
              <p className="font-semibold text-[#121117] mt-0.5">
                {company.companyName} {company.suffix}
              </p>
            </div>
            <div>
              <p className="text-[11.5px] text-neutral-400">Backup Name</p>
              <p className="font-medium text-[#121117] mt-0.5">{company.altName || '—'}</p>
            </div>
            <div>
              <p className="text-[11.5px] text-neutral-400">Industry</p>
              <p className="font-medium text-[#121117] mt-0.5">{company.industry || '—'}</p>
            </div>
            <div>
              <p className="text-[11.5px] text-neutral-400">Selected Plan</p>
              <p className="font-semibold text-[#121117] mt-0.5 capitalize">{planName}</p>
            </div>
            <div>
              <p className="text-[11.5px] text-neutral-400">Promo Code</p>
              <p className="font-medium text-emerald-700 mt-0.5">
                {company.promoCode || 'None'}
              </p>
            </div>
            <div>
              <p className="text-[11.5px] text-neutral-400">Phone &amp; Country</p>
              <p className="font-medium text-[#121117] mt-0.5">
                {company.founderPhone || '—'} · {company.founderCountry}
              </p>
            </div>
          </div>

          {company.description && (
            <div className="pt-2 border-t border-[#F3F3F7]">
              <p className="text-[11.5px] text-neutral-400 mb-1">Business Description</p>
              <p className="text-[13px] text-neutral-600 leading-relaxed">{company.description}</p>
            </div>
          )}

          {/* Members / Shareholders Table */}
          <div className="pt-3 border-t border-[#F3F3F7]">
            <div className="flex items-center gap-1.5 text-[12px] font-semibold text-neutral-600 mb-2">
              <Users className="w-3.5 h-3.5 text-[#5B21B6]" />
              Members &amp; Ownership ({(company.members || []).length})
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[12.5px]">
                <tbody className="divide-y divide-[#F3F3F7]">
                  {(company.members || []).map((m, idx) => (
                    <tr key={idx}>
                      <td className="py-2 font-semibold text-[#121117] pr-3">{m.name || `Member ${idx + 1}`}</td>
                      <td className="py-2 text-neutral-500 pr-3">{m.email || '—'}</td>
                      <td className="py-2 text-right font-semibold tabular-nums text-[#5B21B6]">
                        {m.ownership}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </div>

      {/* 3. Documents Vault Upload Card */}
      <section className="surface-card p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-[16px] font-semibold text-[#121117]">
              3. Documents Vault Upload
            </h3>
            <p className="text-[12.5px] text-neutral-500 mt-0.5">
              Publish official records strictly to {company.companyName} {company.suffix}’s vault.
            </p>
          </div>
          <span className="text-[12px] text-neutral-400 tabular-nums">
            {companyDocs.length} {companyDocs.length === 1 ? 'document' : 'documents'}
          </span>
        </div>

        <form onSubmit={handleUploadDoc} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
          <div className="md:col-span-3">
            <label className="block text-xs font-semibold text-neutral-700 mb-1.5">Type</label>
            <select
              value={docType}
              onChange={(e) => {
                const next = e.target.value as DocumentType;
                setDocType(next);
                setDocTitle(`${company.companyName} — ${next}`);
              }}
              className="w-full h-10 px-3 rounded-xl surface-input text-[13px] outline-none"
            >
              {ADMIN_DOC_TYPES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
          <div className="md:col-span-4">
            <label className="block text-xs font-semibold text-neutral-700 mb-1.5">Title</label>
            <input
              type="text"
              required
              value={docTitle}
              onChange={(e) => setDocTitle(e.target.value)}
              className="w-full h-10 px-3.5 rounded-xl surface-input text-[13px] outline-none"
            />
          </div>
          <div className="md:col-span-3">
            <label className="block text-xs font-semibold text-neutral-700 mb-1.5">File (PDF / Image)</label>
            <input
              key={fileInputKey}
              type="file"
              required
              accept=".pdf,.png,.jpg,.jpeg,.webp"
              onChange={(e) => setDocFile(e.target.files?.[0] || null)}
              className="w-full text-xs text-neutral-600 file:mr-2 file:py-2 file:px-3 file:rounded-lg file:border-0 file:bg-[#F3EFFE] file:text-[#5B21B6] file:font-semibold"
            />
          </div>
          <div className="md:col-span-2">
            <button
              type="submit"
              disabled={uploadingDoc}
              className="w-full h-10 rounded-xl bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-[13px] font-semibold inline-flex items-center justify-center gap-1.5 disabled:opacity-60 cursor-pointer"
            >
              <FileUp className="w-4 h-4" />
              {uploadingDoc ? 'Uploading...' : 'Upload'}
            </button>
          </div>
        </form>

        {/* Uploaded Documents Table */}
        <div className="overflow-x-auto border border-[#F0F0F5] rounded-2xl">
          <table className="w-full text-left text-[13px]">
            <thead>
              <tr className="bg-[#FAFAFC] border-b border-[#F0F0F5] text-neutral-400 text-[12px]">
                <th className="py-3 px-4 font-medium">Title</th>
                <th className="py-3 px-4 font-medium">Type</th>
                <th className="py-3 px-4 font-medium">File</th>
                <th className="py-3 px-4 font-medium">Uploaded</th>
                <th className="py-3 px-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3F3F7]">
              {companyDocs.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-neutral-400 text-[13px]">
                    No documents uploaded for this LLC yet.
                  </td>
                </tr>
              ) : (
                companyDocs.map((doc) => (
                  <tr key={doc.id} className="hover:bg-[#FAFAFC]">
                    <td className="py-3 px-4 font-medium text-[#121117]">
                      <div className="flex items-center gap-2">
                        <FileText className="w-4 h-4 text-[#5B21B6] shrink-0" />
                        <span>{doc.title}</span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-neutral-600">{doc.type}</td>
                    <td className="py-3 px-4 text-neutral-500 text-[12px]">{doc.fileName}</td>
                    <td className="py-3 px-4 text-neutral-500 tabular-nums">{doc.uploadedAt}</td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => handleDownloadDoc(doc)}
                          className="p-1.5 rounded-lg bg-[#F4F5F9] hover:bg-[#EAEBF2] text-[#121117] cursor-pointer"
                          title="Preview / Download"
                        >
                          <Download className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => adminDeleteDocument(doc.id)}
                          className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 cursor-pointer"
                          title="Delete document"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* 4. Embedded Addresses & Mailroom Assignment Section */}
      <section className="surface-card p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <MapPin className="w-5 h-5 text-[#5B21B6]" />
            <div>
              <h3 className="text-[16px] font-semibold text-[#121117]">
                4. Addresses &amp; Mailroom Assignment
              </h3>
              <p className="text-[12.5px] text-neutral-500">
                Until saved here, the client’s My Addresses page shows “Pending Assignment”.
              </p>
            </div>
          </div>
          <span
            className={`px-3 py-1 rounded-full text-[12px] font-semibold ${
              (company.registeredAgentDetails && company.registeredAgentAddress) ||
              (company.virtualAddressDetails && company.virtualAddress)
                ? 'bg-emerald-50 text-emerald-700'
                : 'bg-amber-50 text-amber-700'
            }`}
          >
            {(company.registeredAgentDetails && company.registeredAgentAddress) ||
            (company.virtualAddressDetails && company.virtualAddress)
              ? 'Addresses Assigned'
              : 'Pending Assignment'}
          </span>
        </div>

        {((company.registeredAgentAddress && !company.registeredAgentDetails) ||
          (company.virtualAddress && !company.virtualAddressDetails)) && (
          <div className="mb-4 rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-[12.5px] text-amber-800 flex flex-wrap items-center justify-between gap-2">
            <span>
              Old auto-filled address data exists in Firestore for this legacy entity. It is hidden from the user portal — click <strong>Clear / Unassign</strong> or save new addresses below.
            </span>
          </div>
        )}

        <form onSubmit={handleSaveAddresses} className="space-y-5">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* Registered Agent Form */}
            <div className="rounded-2xl bg-[#F8F9FB] p-4 sm:p-5 space-y-3 border border-[#ECEDF4]">
              <h4 className="text-[14px] font-semibold text-[#121117]">Registered Agent Address</h4>
              <input
                type="text"
                value={raAgent.label || ''}
                onChange={(e) => setRaAgent({ ...raAgent, label: e.target.value })}
                placeholder="Agent Name (e.g. Foundpier Registered Agent Inc.)"
                className="w-full h-10 px-3 rounded-xl bg-white border border-[#E6E7F0] text-[13px] outline-none focus:border-[#5B21B6]"
              />
              <input
                type="text"
                value={raAgent.street}
                onChange={(e) => setRaAgent({ ...raAgent, street: e.target.value })}
                placeholder="Street Address"
                className="w-full h-10 px-3 rounded-xl bg-white border border-[#E6E7F0] text-[13px] outline-none focus:border-[#5B21B6]"
              />
              <div className="grid grid-cols-3 gap-2.5">
                <input
                  type="text"
                  value={raAgent.city}
                  onChange={(e) => setRaAgent({ ...raAgent, city: e.target.value })}
                  placeholder="City"
                  className="h-10 px-3 rounded-xl bg-white border border-[#E6E7F0] text-[13px] outline-none focus:border-[#5B21B6]"
                />
                <input
                  type="text"
                  value={raAgent.state}
                  onChange={(e) => setRaAgent({ ...raAgent, state: e.target.value })}
                  placeholder="State"
                  className="h-10 px-3 rounded-xl bg-white border border-[#E6E7F0] text-[13px] outline-none focus:border-[#5B21B6]"
                />
                <input
                  type="text"
                  value={raAgent.zip}
                  onChange={(e) => setRaAgent({ ...raAgent, zip: e.target.value })}
                  placeholder="ZIP"
                  className="h-10 px-3 rounded-xl bg-white border border-[#E6E7F0] text-[13px] tabular-nums outline-none focus:border-[#5B21B6]"
                />
              </div>
            </div>

            {/* Virtual Business Address Form */}
            <div className="rounded-2xl bg-[#F8F9FB] p-4 sm:p-5 space-y-3 border border-[#ECEDF4]">
              <h4 className="text-[14px] font-semibold text-[#121117]">US Virtual Business Address</h4>
              <input
                type="text"
                value={vaAddr.label || ''}
                onChange={(e) => setVaAddr({ ...vaAddr, label: e.target.value })}
                placeholder="Suite # (e.g. Suite 1200)"
                className="w-full h-10 px-3 rounded-xl bg-white border border-[#E6E7F0] text-[13px] outline-none focus:border-[#5B21B6]"
              />
              <input
                type="text"
                value={vaAddr.street}
                onChange={(e) => setVaAddr({ ...vaAddr, street: e.target.value })}
                placeholder="Street Address"
                className="w-full h-10 px-3 rounded-xl bg-white border border-[#E6E7F0] text-[13px] outline-none focus:border-[#5B21B6]"
              />
              <div className="grid grid-cols-3 gap-2.5">
                <input
                  type="text"
                  value={vaAddr.city}
                  onChange={(e) => setVaAddr({ ...vaAddr, city: e.target.value })}
                  placeholder="City"
                  className="h-10 px-3 rounded-xl bg-white border border-[#E6E7F0] text-[13px] outline-none focus:border-[#5B21B6]"
                />
                <input
                  type="text"
                  value={vaAddr.state}
                  onChange={(e) => setVaAddr({ ...vaAddr, state: e.target.value })}
                  placeholder="State"
                  className="h-10 px-3 rounded-xl bg-white border border-[#E6E7F0] text-[13px] outline-none focus:border-[#5B21B6]"
                />
                <input
                  type="text"
                  value={vaAddr.zip}
                  onChange={(e) => setVaAddr({ ...vaAddr, zip: e.target.value })}
                  placeholder="ZIP"
                  className="h-10 px-3 rounded-xl bg-white border border-[#E6E7F0] text-[13px] tabular-nums outline-none focus:border-[#5B21B6]"
                />
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={async () => {
                setRaAgent({ label: '', street: '', city: '', state: '', zip: '' });
                setVaAddr({ label: '', street: '', city: '', state: '', zip: '' });
                await adminSaveCompanyAddresses(company.id, null, null);
              }}
              className="h-10 px-4 rounded-xl bg-[#F2F2F6] hover:bg-red-50 hover:text-red-700 text-neutral-700 text-[13px] font-semibold cursor-pointer"
            >
              Clear / Unassign
            </button>
            <button
              type="submit"
              className="h-10 px-6 rounded-xl bg-[#121117] hover:bg-[#5B21B6] text-white text-[13px] font-semibold cursor-pointer inline-flex items-center gap-2"
            >
              <CheckCircle2 className="w-4 h-4" />
              Save Addresses
            </button>
          </div>
        </form>
      </section>

      {/* 5. Banking Details Section (Multiple Bank Accounts with + button) */}
      <section className="surface-card p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Landmark className="w-5 h-5 text-[#5B21B6]" />
            <div>
              <h3 className="text-[16px] font-semibold text-[#121117]">
                5. Banking Details &amp; Account Credentials
              </h3>
              <p className="text-[12.5px] text-neutral-500">
                Assign one or more bank accounts (select from banks configured in Admin → Settings).
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={openAddBankForm}
            className="inline-flex items-center gap-1.5 h-9 px-4 rounded-xl bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-[12.5px] font-semibold cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Bank Account
          </button>
        </div>

        {/* Add / Edit Bank Account Form */}
        {showAddBank && (
          <form
            onSubmit={handleSaveBankAccount}
            className="rounded-2xl bg-[#F8F9FB] border border-[#E2E4F0] p-4 sm:p-5 space-y-4"
          >
            <h4 className="text-[14px] font-semibold text-[#121117]">
              {editingBankId ? 'Edit Bank Account' : 'Add Bank Account'}
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">Bank</label>
                <select
                  value={bankSelectId}
                  onChange={(e) => setBankSelectId(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl bg-white border border-[#E2E3EC] text-[13px] outline-none"
                >
                  {availableBanks.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name} ({b.type})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">Login Email *</label>
                <input
                  type="email"
                  required
                  value={bankLoginEmail}
                  onChange={(e) => setBankLoginEmail(e.target.value)}
                  placeholder="founder@company.com"
                  className="w-full h-10 px-3 rounded-xl bg-white border border-[#E2E3EC] text-[13px] outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">Password</label>
                <input
                  type="text"
                  value={bankLoginPassword}
                  onChange={(e) => setBankLoginPassword(e.target.value)}
                  placeholder="Temporary or assigned password"
                  className="w-full h-10 px-3 rounded-xl bg-white border border-[#E2E3EC] text-[13px] outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">Status</label>
                <select
                  value={bankStatus}
                  onChange={(e) => setBankStatus(e.target.value as BankCredentialStatus)}
                  className="w-full h-10 px-3 rounded-xl bg-white border border-[#E2E3EC] text-[13px] outline-none"
                >
                  {BANK_CRED_STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">Notes</label>
              <input
                type="text"
                value={bankNotes}
                onChange={(e) => setBankNotes(e.target.value)}
                placeholder="Instructions, routing details, or onboarding status notes..."
                className="w-full h-10 px-3 rounded-xl bg-white border border-[#E2E3EC] text-[13px] outline-none"
              />
            </div>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowAddBank(false)}
                className="h-9 px-4 rounded-xl bg-white border border-[#E2E3EC] text-[12.5px] font-medium text-neutral-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-9 px-4 rounded-xl bg-[#121117] text-white text-[12.5px] font-semibold cursor-pointer"
              >
                Save Bank Account
              </button>
            </div>
          </form>
        )}

        {/* Bank Accounts List */}
        {companyBankAccounts.length === 0 ? (
          <div className="rounded-2xl bg-[#FAFAFC] p-8 text-center text-[13px] text-neutral-400">
            No bank accounts assigned yet. Click <strong>+ Add Bank Account</strong> to attach credentials.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {companyBankAccounts.map((acc) => {
              const revealed = Boolean(revealedBankIds[acc.id]);
              return (
                <div
                  key={acc.id}
                  className="rounded-2xl bg-[#F8F9FB] border border-[#ECEDF4] p-4 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-[15px] font-semibold text-[#121117]">
                        {acc.bankName}
                        <span className="ml-2 px-2 py-0.5 rounded-full bg-white text-[11px] font-semibold text-[#5B21B6]">
                          {acc.bankType}
                        </span>
                      </p>
                      <span className="text-[11.5px] font-semibold text-emerald-700">{acc.status}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => openEditBankForm(acc)}
                        className="px-2.5 py-1 rounded-lg bg-white text-[11.5px] font-semibold text-[#121117] hover:bg-[#EAEBF2] cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => adminDeleteBankAccount(acc.id)}
                        className="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 cursor-pointer"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="text-[12.5px] space-y-1">
                    <p className="text-neutral-600">
                      <span className="text-neutral-400">Email:</span> {acc.loginEmail}
                    </p>
                    <p className="text-neutral-600 flex items-center gap-2">
                      <span className="text-neutral-400">Password:</span>
                      <span>{revealed ? acc.loginPassword || '—' : '••••••••'}</span>
                      {acc.loginPassword && (
                        <button
                          onClick={() =>
                            setRevealedBankIds((p) => ({ ...p, [acc.id]: !p[acc.id] }))
                          }
                          className="text-neutral-400 hover:text-[#121117] cursor-pointer"
                        >
                          {revealed ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                        </button>
                      )}
                    </p>
                    {acc.notes && <p className="text-neutral-500 text-[12px] pt-1">{acc.notes}</p>}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
