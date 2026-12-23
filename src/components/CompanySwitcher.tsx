import React, { useEffect, useRef, useState } from 'react';
import { Check, ChevronsUpDown } from 'lucide-react';
import { useActiveCompany } from '../context/CompanyContext';
import { useApp } from '../context/AppContext';
import { getInitials } from '../lib/utils';

interface CompanySwitcherProps {
  isExpanded: boolean;
  onAction?: () => void;
}

export const CompanySwitcher: React.FC<CompanySwitcherProps> = ({ isExpanded, onAction }) => {
  const { companies, activeCompany, activeCompanyId, setActiveCompanyId, loading } =
    useActiveCompany();
  const { setActivePage, resetWizardDraft } = useApp();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open]);

  const handleSelectCompany = (id: string) => {
    setActiveCompanyId(id);
    setOpen(false);
    onAction?.();
  };

  const handleRegisterNew = () => {
    resetWizardDraft();
    setActivePage('register');
    setOpen(false);
    onAction?.();
  };

  return (
    <div ref={containerRef} className={`relative shrink-0 ${isExpanded ? 'px-3.5 pb-2' : 'px-2.5 pb-2'}`}>
      {/* Trigger Button — name only, no icon, no status, no entity type, no state */}
      {isExpanded ? (
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          aria-haspopup="listbox"
          aria-label="Switch active company workspace"
          className={`w-full h-11 rounded-2xl px-3.5 flex items-center justify-between gap-2 text-left transition-all cursor-pointer border ${
            open
              ? 'bg-white border-[#4F46E5]/35 ring-2 ring-[#4F46E5]/12 shadow-sm'
              : 'bg-[#F4F5F9] hover:bg-[#ECEEF4] border-[#E7E8F0]/80'
          }`}
        >
          {loading ? (
            <div className="h-3.5 w-24 rounded bg-neutral-200 animate-pulse" />
          ) : (
            <span className="text-[13px] font-semibold text-[#121117] truncate">
              {activeCompany ? activeCompany.companyName : 'No Company Yet'}
            </span>
          )}
          <ChevronsUpDown className="w-3.5 h-3.5 text-[#8A8D98] shrink-0" />
        </button>
      ) : (
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          aria-haspopup="listbox"
          title={activeCompany ? activeCompany.companyName : 'Switch company'}
          className={`w-11 h-11 mx-auto rounded-2xl flex items-center justify-center text-[12px] font-semibold cursor-pointer transition-all border ${
            open
              ? 'bg-[#121117] text-white border-[#121117] ring-2 ring-[#4F46E5]/25'
              : 'bg-[#F4F5F9] hover:bg-[#EAEBF3] text-[#121117] border-[#E7E8F0]'
          }`}
        >
          {activeCompany ? getInitials(activeCompany.companyName) : '—'}
        </button>
      )}

      {/* Dropdown Popover */}
      {open && (
        <div
          role="listbox"
          aria-label="Your companies"
          className={`z-50 bg-white rounded-2xl border border-[#EAEBF2] shadow-[0_18px_48px_-8px_rgba(18,17,23,0.18),0_4px_14px_-2px_rgba(79,70,229,0.08)] overflow-hidden ${
            isExpanded
              ? 'absolute left-3.5 right-3.5 top-[calc(100%-2px)]'
              : 'absolute left-[calc(100%+10px)] top-0 w-[236px]'
          }`}
        >
          <div className="max-h-[260px] overflow-y-auto p-1.5 space-y-0.5">
            {companies.length === 0 ? (
              <div className="px-3 py-4 text-center">
                <p className="text-[12.5px] font-medium text-[#6C707E]">No companies yet</p>
              </div>
            ) : (
              companies.map((c) => {
                const isSelected = c.id === activeCompanyId;
                return (
                  <button
                    key={c.id}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => handleSelectCompany(c.id)}
                    className={`w-full h-9.5 px-3 rounded-xl flex items-center justify-between gap-2 text-left cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-[#F3F1FE] text-[#121117]'
                        : 'hover:bg-[#F6F6FA] text-[#3F424F]'
                    }`}
                  >
                    <span className={`text-[13px] truncate ${isSelected ? 'font-semibold text-[#121117]' : 'font-medium'}`}>
                      {c.companyName}
                    </span>
                    {isSelected && (
                      <Check className="w-4 h-4 text-[#5B21B6] shrink-0" strokeWidth={2.4} />
                    )}
                  </button>
                );
              })
            )}
          </div>

          <div className="p-1.5 border-t border-[#F2F3F7] bg-[#FAFAFC]">
            <button
              type="button"
              onClick={handleRegisterNew}
              className="w-full h-9 px-3 rounded-xl text-left text-[12.5px] font-semibold text-[#5B21B6] hover:bg-[#F3EFFE] transition-colors cursor-pointer"
            >
              + Register New LLC
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
