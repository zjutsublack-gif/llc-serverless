import React, { useMemo, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  FileText,
  Landmark,
  ShieldCheck,
  Upload,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useActiveCompany } from '../context/CompanyContext';
import { COUNTRIES } from '../data/constants';
import { BankAccountType } from '../types';
import { formatCurrency } from '../lib/utils';

interface ModalBaseProps {
  onClose: () => void;
}

const ModalShell: React.FC<{
  title: string;
  subtitle: string;
  price?: number;
  icon: React.ReactNode;
  onClose: () => void;
  children: React.ReactNode;
}> = ({ title, subtitle, price, icon, onClose, children }) => (
  <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6">
    <div
      className="fixed inset-0 bg-black/45 backdrop-blur-[2px]"
      onClick={onClose}
      aria-hidden="true"
    />
    <div className="relative bg-white w-full max-w-xl max-h-[90dvh] overflow-y-auto rounded-[24px] shadow-2xl z-10 p-5 sm:p-7 space-y-5">
      <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#F0F0F5]">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#F3EFFE] text-[#5B21B6] flex items-center justify-center shrink-0">
            {icon}
          </div>
          <div>
            <h2 className="text-[18px] sm:text-[20px] font-semibold text-[#121117] leading-tight">
              {title}
            </h2>
            <p className="text-[12.5px] text-neutral-500 mt-0.5">{subtitle}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {price !== undefined && (
            <span className="px-2.5 py-1 rounded-full bg-[#F3EFFE] text-[#5B21B6] text-[12.5px] font-semibold tabular-nums">
              {formatCurrency(price)}
            </span>
          )}
          <button
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-xl text-neutral-400 hover:bg-neutral-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>
      {children}
    </div>
  </div>
);

export const EinApplicationModal: React.FC<ModalBaseProps> = ({ onClose }) => {
  const { currentUser, platformSettings, submitServiceRequest } = useApp();
  const { companies, activeCompany, activeCompanyId } = useActiveCompany();

  const [selectedCompanyId, setSelectedCompanyId] = useState(activeCompanyId || 'custom');
  const [customCompanyName, setCustomCompanyName] = useState('');
  const [responsibleParty, setResponsibleParty] = useState(currentUser?.fullName || '');
  const [taxIdStatus, setTaxIdStatus] = useState<'No SSN / ITIN (Foreign)' | 'Has SSN' | 'Has ITIN'>(
    'No SSN / ITIN (Foreign)'
  );
  const [businessStartDate, setBusinessStartDate] = useState('');
  const [primaryActivity, setPrimaryActivity] = useState('Software & SaaS');
  const [mailingAddress, setMailingAddress] = useState(
    activeCompany?.virtualAddressDetails && activeCompany?.virtualAddress
      ? activeCompany.virtualAddress
      : ''
  );
  const [submitting, setSubmitting] = useState(false);

  const resolvedCompanyName =
    selectedCompanyId === 'custom'
      ? customCompanyName.trim()
      : (() => {
          const c = companies.find((item) => item.id === selectedCompanyId);
          return c ? `${c.companyName} ${c.suffix}` : '';
        })();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resolvedCompanyName || !responsibleParty.trim()) return;
    setSubmitting(true);
    try {
      await submitServiceRequest({
        type: 'ein',
        companyId: selectedCompanyId === 'custom' ? 'pending' : selectedCompanyId,
        companyName: resolvedCompanyName,
        price: platformSettings.einServicePrice,
        formFields: {
          responsibleParty: responsibleParty.trim(),
          taxIdStatus,
          businessStartDate,
          primaryActivity: primaryActivity.trim(),
          mailingAddress: mailingAddress.trim(),
        },
      });
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ModalShell
      title="Apply for EIN (Form SS-4)"
      subtitle="Obtain your official IRS Employer Identification Number."
      price={platformSettings.einServicePrice}
      icon={<FileText className="w-5 h-5" />}
      onClose={onClose}
    >
      <p className="text-[12.5px] text-neutral-600 bg-[#F8F9FB] rounded-xl p-3.5 leading-relaxed">
        {platformSettings.einServiceDescription}
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
            Select Company
          </label>
          <select
            value={selectedCompanyId}
            onChange={(e) => setSelectedCompanyId(e.target.value)}
            className="w-full h-11 px-3.5 rounded-xl surface-input text-sm outline-none"
          >
            {companies.map((c) => (
              <option key={c.id} value={c.id}>
                {c.companyName} {c.suffix} ({c.state})
              </option>
            ))}
            <option value="custom">Other / Existing US LLC</option>
          </select>
        </div>

        {selectedCompanyId === 'custom' && (
          <div>
            <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
              Existing US LLC Name *
            </label>
            <input
              type="text"
              required
              value={customCompanyName}
              onChange={(e) => setCustomCompanyName(e.target.value)}
              placeholder="Acme Holdings LLC"
              className="w-full h-11 px-3.5 rounded-xl surface-input text-sm outline-none"
            />
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
              Responsible Party Full Name *
            </label>
            <input
              type="text"
              required
              value={responsibleParty}
              onChange={(e) => setResponsibleParty(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl surface-input text-sm outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
              Passport / SSN / ITIN Status
            </label>
            <select
              value={taxIdStatus}
              onChange={(e) =>
                setTaxIdStatus(e.target.value as 'No SSN / ITIN (Foreign)' | 'Has SSN' | 'Has ITIN')
              }
              className="w-full h-11 px-3.5 rounded-xl surface-input text-sm outline-none"
            >
              <option value="No SSN / ITIN (Foreign)">No SSN / ITIN (Foreign)</option>
              <option value="Has SSN">Has SSN</option>
              <option value="Has ITIN">Has ITIN</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
              Business Start Date *
            </label>
            <input
              type="date"
              required
              value={businessStartDate}
              onChange={(e) => setBusinessStartDate(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl surface-input text-sm outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
              Primary Activity *
            </label>
            <input
              type="text"
              required
              value={primaryActivity}
              onChange={(e) => setPrimaryActivity(e.target.value)}
              placeholder="e.g. Software & SaaS, E-Commerce"
              className="w-full h-11 px-3.5 rounded-xl surface-input text-sm outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
            Mailing Address *
          </label>
          <input
            type="text"
            required
            value={mailingAddress}
            onChange={(e) => setMailingAddress(e.target.value)}
            placeholder="Street, City, State / Country, Postal Code"
            className="w-full h-11 px-3.5 rounded-xl surface-input text-sm outline-none"
          />
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#F0F0F5]">
          <button
            type="button"
            onClick={onClose}
            className="h-10 px-4 rounded-xl bg-[#F2F3F7] text-sm font-medium text-neutral-700 hover:bg-[#E7E8F0] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="h-10 px-5 rounded-xl bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-sm font-semibold cursor-pointer disabled:opacity-60 tabular-nums"
          >
            {submitting
              ? 'Submitting...'
              : `Submit EIN Request · ${formatCurrency(platformSettings.einServicePrice)}`}
          </button>
        </div>
      </form>
    </ModalShell>
  );
};

export const ItinApplicationModal: React.FC<ModalBaseProps> = ({ onClose }) => {
  const { currentUser, platformSettings, submitServiceRequest } = useApp();
  const { activeCompany, activeCompanyId } = useActiveCompany();

  const [fullLegalName, setFullLegalName] = useState(currentUser?.fullName || '');
  const [citizenship, setCitizenship] = useState(currentUser?.country || 'United Kingdom');
  const [dob, setDob] = useState('');
  const [foreignAddress, setForeignAddress] = useState('');
  const [reason, setReason] = useState('US LLC Owner (Form 5472 / Tax Compliance)');
  const [passportFile, setPassportFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullLegalName.trim() || !foreignAddress.trim()) return;
    setSubmitting(true);
    try {
      await submitServiceRequest({
        type: 'itin',
        companyId: activeCompanyId || 'pending',
        companyName: activeCompany
          ? `${activeCompany.companyName} ${activeCompany.suffix}`
          : fullLegalName.trim(),
        price: platformSettings.itinServicePrice,
        formFields: {
          fullLegalName: fullLegalName.trim(),
          citizenship,
          dob,
          foreignAddress: foreignAddress.trim(),
          reason,
        },
        attachmentFile: passportFile,
      });
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ModalShell
      title="Apply for ITIN (Form W-7)"
      subtitle="Certified IRS Individual Taxpayer Identification Number application."
      price={platformSettings.itinServicePrice}
      icon={<ShieldCheck className="w-5 h-5" />}
      onClose={onClose}
    >
      <p className="text-[12.5px] text-neutral-600 bg-[#F8F9FB] rounded-xl p-3.5 leading-relaxed">
        {platformSettings.itinServiceDescription}
      </p>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
              Full Legal Name *
            </label>
            <input
              type="text"
              required
              value={fullLegalName}
              onChange={(e) => setFullLegalName(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl surface-input text-sm outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
              Country of Citizenship *
            </label>
            <select
              value={citizenship}
              onChange={(e) => setCitizenship(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl surface-input text-sm outline-none"
            >
              {COUNTRIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
              Date of Birth *
            </label>
            <input
              type="date"
              required
              value={dob}
              onChange={(e) => setDob(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl surface-input text-sm outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
              Reason for ITIN *
            </label>
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full h-11 px-3.5 rounded-xl surface-input text-sm outline-none"
            >
              <option value="US LLC Owner (Form 5472 / Tax Compliance)">
                US LLC Owner (Form 5472 / Tax Compliance)
              </option>
              <option value="Tax Treaty Benefit">Tax Treaty Benefit</option>
              <option value="US Tax Return Filing">US Tax Return Filing</option>
              <option value="Stripe / Payment Processor Verification">
                Payment Processor Verification
              </option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
            Foreign Residential Address *
          </label>
          <input
            type="text"
            required
            value={foreignAddress}
            onChange={(e) => setForeignAddress(e.target.value)}
            placeholder="Street, City, Province, Postal Code, Country"
            className="w-full h-11 px-3.5 rounded-xl surface-input text-sm outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
            Passport Copy Upload (PDF / Image)
          </label>
          <label className="flex items-center justify-center gap-2.5 h-12 px-4 rounded-xl border border-dashed border-[#C7C9D6] bg-[#F8F9FB] hover:bg-[#F3EFFE] hover:border-[#5B21B6] text-[13px] font-medium text-neutral-600 cursor-pointer transition-colors">
            <Upload className="w-4 h-4 text-[#5B21B6]" />
            <span className="truncate">
              {passportFile ? passportFile.name : 'Choose passport scan (PDF, JPG, PNG)'}
            </span>
            <input
              type="file"
              accept=".pdf,.png,.jpg,.jpeg,.webp"
              className="hidden"
              onChange={(e) => setPassportFile(e.target.files?.[0] || null)}
            />
          </label>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#F0F0F5]">
          <button
            type="button"
            onClick={onClose}
            className="h-10 px-4 rounded-xl bg-[#F2F3F7] text-sm font-medium text-neutral-700 hover:bg-[#E7E8F0] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="h-10 px-5 rounded-xl bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-sm font-semibold cursor-pointer disabled:opacity-60 tabular-nums"
          >
            {submitting
              ? 'Submitting...'
              : `Submit ITIN Request · ${formatCurrency(platformSettings.itinServicePrice)}`}
          </button>
        </div>
      </form>
    </ModalShell>
  );
};

export const BankingApplicationModal: React.FC<ModalBaseProps & { initialBankId?: string }> = ({
  onClose,
  initialBankId,
}) => {
  const { currentUser, platformSettings, submitServiceRequest } = useApp();
  const { companies, activeCompany, activeCompanyId } = useActiveCompany();

  const enabledBanks = useMemo(
    () => platformSettings.banks.filter((b) => b.enabled),
    [platformSettings.banks]
  );

  const defaultBank =
    enabledBanks.find((b) => b.id === initialBankId) ||
    enabledBanks.find((b) => b.type === 'Virtual') ||
    enabledBanks[0];

  const [selectedCompanyId, setSelectedCompanyId] = useState(activeCompanyId || '');
  const [bankType, setBankType] = useState<BankAccountType>(defaultBank?.type || 'Virtual');
  const banksForType = useMemo(
    () => enabledBanks.filter((b) => b.type === bankType),
    [bankType, enabledBanks]
  );
  const [selectedBankId, setSelectedBankId] = useState(defaultBank?.id || '');

  const currentBank =
    banksForType.find((b) => b.id === selectedBankId) || banksForType[0] || null;

  const [founderName, setFounderName] = useState(currentUser?.fullName || '');
  const [countryOfResidence, setCountryOfResidence] = useState(
    currentUser?.country || 'United Kingdom'
  );
  const [websiteOrDescription, setWebsiteOrDescription] = useState(
    activeCompany?.description || ''
  );
  const [submitting, setSubmitting] = useState(false);

  const handleToggleType = (nextType: BankAccountType) => {
    setBankType(nextType);
    const first = enabledBanks.find((b) => b.type === nextType);
    setSelectedBankId(first?.id || '');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentBank) return;
    const comp = companies.find((c) => c.id === selectedCompanyId) || activeCompany;
    if (!comp) return;
    setSubmitting(true);
    try {
      await submitServiceRequest({
        type: 'banking',
        companyId: comp.id,
        companyName: `${comp.companyName} ${comp.suffix}`,
        price: currentBank.price,
        bankType: currentBank.type,
        bankName: currentBank.name,
        formFields: {
          founderName: founderName.trim(),
          countryOfResidence,
          websiteOrDescription: websiteOrDescription.trim(),
          bankTurnaround: currentBank.turnaround,
        },
      });
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ModalShell
      title="Apply for US Business Bank"
      subtitle="Open a US checking account tailored to your company."
      price={currentBank?.price}
      icon={<Landmark className="w-5 h-5" />}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {companies.length === 0 ? (
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-[13px] text-amber-800">
            Please register a US LLC or C-Corp first before applying for business banking.
          </div>
        ) : (
          <>
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                Select Company *
              </label>
              <select
                value={selectedCompanyId || activeCompany?.id || ''}
                onChange={(e) => setSelectedCompanyId(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl surface-input text-sm outline-none"
              >
                {companies.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.companyName} {c.suffix} ({c.state})
                  </option>
                ))}
              </select>
            </div>

            {/* Physical vs Virtual Bank Toggle */}
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                Bank Type
              </label>
              <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-[#F2F3F7]">
                {(['Virtual', 'Physical'] as BankAccountType[]).map((t) => {
                  const active = bankType === t;
                  return (
                    <button
                      key={t}
                      type="button"
                      onClick={() => handleToggleType(t)}
                      className={`h-10 rounded-lg text-[13px] font-semibold flex items-center justify-center gap-2 cursor-pointer transition-all ${
                        active
                          ? 'bg-white text-[#121117] shadow-sm'
                          : 'text-neutral-500 hover:text-[#121117]'
                      }`}
                    >
                      {t === 'Physical' ? (
                        <Building2 className="w-4 h-4 text-[#5B21B6]" />
                      ) : (
                        <Landmark className="w-4 h-4 text-[#5B21B6]" />
                      )}
                      US {t} Bank
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Dynamic Bank Dropdown */}
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                Selected Bank *
              </label>
              {banksForType.length === 0 ? (
                <p className="text-[13px] text-neutral-500 bg-[#F8F9FB] rounded-xl p-3.5">
                  No US {bankType} Banks are currently enabled. Contact support or check the other type.
                </p>
              ) : (
                <>
                  <select
                    value={currentBank?.id || ''}
                    onChange={(e) => setSelectedBankId(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl surface-input text-sm font-medium outline-none"
                  >
                    {banksForType.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.name} — {formatCurrency(b.price)} ({b.turnaround})
                      </option>
                    ))}
                  </select>
                  {currentBank && (
                    <div className="mt-2 rounded-xl bg-[#F8F9FB] p-3 flex items-start justify-between gap-3">
                      <p className="text-[12px] text-neutral-600 leading-relaxed">
                        {currentBank.description}
                      </p>
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 shrink-0">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        {currentBank.turnaround}
                      </span>
                    </div>
                  )}
                </>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                  Founder Name *
                </label>
                <input
                  type="text"
                  required
                  value={founderName}
                  onChange={(e) => setFounderName(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl surface-input text-sm outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                  Country of Residence *
                </label>
                <select
                  value={countryOfResidence}
                  onChange={(e) => setCountryOfResidence(e.target.value)}
                  className="w-full h-11 px-3.5 rounded-xl surface-input text-sm outline-none"
                >
                  {COUNTRIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                Website / Business Description *
              </label>
              <textarea
                rows={3}
                required
                value={websiteOrDescription}
                onChange={(e) => setWebsiteOrDescription(e.target.value)}
                placeholder="Share your website URL and briefly explain what your company sells..."
                className="w-full p-3.5 rounded-xl surface-input text-sm outline-none resize-none"
              />
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#F0F0F5]">
              <button
                type="button"
                onClick={onClose}
                className="h-10 px-4 rounded-xl bg-[#F2F3F7] text-sm font-medium text-neutral-700 hover:bg-[#E7E8F0] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting || !currentBank}
                className="h-10 px-5 rounded-xl bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-sm font-semibold cursor-pointer disabled:opacity-60 tabular-nums"
              >
                {submitting
                  ? 'Submitting...'
                  : `Submit Bank Request${currentBank ? ` · ${formatCurrency(currentBank.price)}` : ''}`}
              </button>
            </div>
          </>
        )}
      </form>
    </ModalShell>
  );
};
