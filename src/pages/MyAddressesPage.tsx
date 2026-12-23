import React, { useState } from 'react';
import { Check, Clock, Copy, Mail, MapPin, Send, ScanLine } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useActiveCompany } from '../context/CompanyContext';
import { copyToClipboard, getStateCode } from '../lib/utils';

export const MyAddressesPage: React.FC = () => {
  const { userMailItems, requestMailAction, pushToast } = useApp();
  const { activeCompany } = useActiveCompany();
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCopy = async (key: string, value: string) => {
    const ok = await copyToClipboard(value);
    if (ok) {
      setCopiedKey(key);
      pushToast('Address copied', value);
      window.setTimeout(() => setCopiedKey(null), 1800);
    }
  };

  if (!activeCompany) {
    return (
      <section className="surface-card p-12 text-center max-w-xl mx-auto mt-6">
        <MapPin className="w-10 h-10 text-neutral-300 mx-auto mb-3" />
        <p className="text-[16px] font-semibold text-[#121117]">No active company selected</p>
        <p className="text-[13px] text-neutral-500 mt-1">
          Register or choose a US entity in the sidebar switcher to view its Registered Agent address and mailroom inbox.
        </p>
      </section>
    );
  }

  const raAddress =
    activeCompany.registeredAgentDetails && activeCompany.registeredAgentAddress
      ? activeCompany.registeredAgentAddress
      : null;
  const virtualAddress =
    activeCompany.virtualAddressDetails && activeCompany.virtualAddress
      ? activeCompany.virtualAddress
      : null;
  const noneAssigned = !raAddress && !virtualAddress;

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Unassigned Empty State — never show hardcoded placeholder addresses */}
      {noneAssigned ? (
        <section className="surface-card p-8 sm:p-12 text-center">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center mx-auto mb-4">
            <Clock className="w-6 h-6" />
          </div>
          <h2 className="text-[18px] sm:text-[20px] font-semibold text-[#121117]">
            Pending Assignment
          </h2>
          <p className="text-[13.5px] text-neutral-500 mt-2 max-w-md mx-auto leading-relaxed">
            Your US Virtual Business Address and Registered Agent will appear here once assigned by our team.
          </p>
        </section>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-5">
          {/* Registered Agent Card */}
          {raAddress ? (
            <section className="velvet-hero-card rounded-[18px] sm:rounded-[22px] p-4 sm:p-6 text-white flex flex-col justify-between gap-4 sm:gap-5">
              <div>
                <div className="flex items-center gap-2 text-white/70 text-[12px] sm:text-[12.5px] font-medium">
                  <MapPin className="w-4 h-4 text-violet-300" />
                  Registered Agent · {activeCompany.companyName} ({getStateCode(activeCompany.state)})
                </div>
                <h2 className="text-[16px] sm:text-[19px] font-semibold mt-1.5 sm:mt-2 leading-snug">
                  {raAddress}
                </h2>
                <p className="text-[12.5px] text-white/65 mt-1.5">
                  Official street address for Secretary of State notices, tax letters, and legal service of process.
                </p>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-white/12">
                <span className="text-[12px] text-emerald-400 font-semibold">Assigned · Active</span>
                <button
                  onClick={() => handleCopy('ra', raAddress)}
                  className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl bg-white text-[#121117] text-[12.5px] font-semibold hover:bg-violet-50 cursor-pointer"
                >
                  {copiedKey === 'ra' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedKey === 'ra' ? 'Copied' : 'Copy address'}
                </button>
              </div>
            </section>
          ) : (
            <section className="surface-card p-6 flex flex-col items-center justify-center text-center gap-2">
              <Clock className="w-6 h-6 text-amber-500" />
              <h3 className="text-[15px] font-semibold text-[#121117]">Registered Agent — Pending Assignment</h3>
              <p className="text-[12.5px] text-neutral-500 max-w-xs">
                Will appear here once assigned by our team.
              </p>
            </section>
          )}

          {/* Virtual Business Address Card */}
          {virtualAddress ? (
            <section className="surface-card p-4 sm:p-6 flex flex-col justify-between gap-4 sm:gap-5">
              <div>
                <div className="flex items-center gap-2 text-neutral-500 text-[12px] sm:text-[12.5px] font-medium">
                  <Mail className="w-4 h-4 text-[#5B21B6]" />
                  US Virtual Business Address · {activeCompany.suffix}
                </div>
                <h2 className="text-[16px] sm:text-[19px] font-semibold text-[#121117] mt-1.5 sm:mt-2 leading-snug">
                  {virtualAddress}
                </h2>
                <p className="text-[12.5px] text-neutral-500 mt-1.5">
                  Use for US business banking applications, payment processors, vendor invoices, and client mail.
                </p>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-[#F0F0F5]">
                <span className="text-[12px] text-[#5B4CE6] font-semibold">Assigned · Mail intake active</span>
                <button
                  onClick={() => handleCopy('va', virtualAddress)}
                  className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl bg-[#121117] text-white text-[12.5px] font-semibold hover:bg-[#23212E] cursor-pointer"
                >
                  {copiedKey === 'va' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedKey === 'va' ? 'Copied' : 'Copy address'}
                </button>
              </div>
            </section>
          ) : (
            <section className="surface-card p-6 flex flex-col items-center justify-center text-center gap-2">
              <Clock className="w-6 h-6 text-amber-500" />
              <h3 className="text-[15px] font-semibold text-[#121117]">US Virtual Address — Pending Assignment</h3>
              <p className="text-[12.5px] text-neutral-500 max-w-xs">
                Will appear here once assigned by our team.
              </p>
            </section>
          )}
        </div>
      )}

      {/* Mailroom Inbox */}
      <section className="surface-card overflow-hidden">
        <div className="p-5 sm:px-6 border-b border-[#F0F0F5] flex items-center justify-between">
          <div>
            <h3 className="text-[16px] font-semibold text-[#121117]">
              Mailroom &amp; Forwarding — {activeCompany.companyName} {activeCompany.suffix}
            </h3>
            <p className="text-[12.5px] text-neutral-500 mt-0.5">
              Request high-resolution PDF scans or international courier forwarding on items delivered to this entity.
            </p>
          </div>
          <span className="text-[12px] text-neutral-400 tabular-nums">
            {userMailItems.length} {userMailItems.length === 1 ? 'item' : 'items'}
          </span>
        </div>

        <div className="divide-y divide-[#F3F3F7]">
          {userMailItems.length === 0 ? (
            <div className="p-12 text-center">
              <Mail className="w-10 h-10 text-neutral-300 mx-auto mb-3" />
              <p className="text-[14.5px] font-semibold text-[#121117]">
                No incoming mail for {activeCompany.companyName} {activeCompany.suffix} yet
              </p>
              <p className="text-[13px] text-neutral-500 mt-1">
                Physical letters sent to this entity will appear here automatically once received.
              </p>
            </div>
          ) : (
            userMailItems.map((item) => (
              <div
                key={item.id}
                className="p-4 sm:px-6 flex flex-wrap items-center justify-between gap-3 sm:gap-4 hover:bg-[#FAFAFC] transition-colors"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-[12px] text-neutral-500">
                    <span className="font-semibold text-[#121117]">{item.sender}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{item.receivedDate}</span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={`font-semibold ${
                        item.status === 'Scanned' || item.status === 'Forwarded'
                          ? 'text-emerald-600'
                          : item.status === 'Unopened'
                          ? 'text-[#5B4CE6]'
                          : 'text-amber-600'
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>
                  <p className="text-[14px] font-medium text-[#121117] mt-1">{item.subject}</p>
                  {item.adminNotes && (
                    <p className="text-[12px] text-neutral-500 mt-1">Note: {item.adminNotes}</p>
                  )}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => requestMailAction(item.id, 'Scan Requested')}
                    disabled={item.status === 'Scanned' || item.status === 'Scan Requested'}
                    className="inline-flex items-center gap-1.5 h-9 px-3 rounded-xl bg-[#F2F2F6] hover:bg-[#E8E8EF] text-[12.5px] font-semibold text-[#121117] disabled:opacity-45 cursor-pointer"
                  >
                    <ScanLine className="w-3.5 h-3.5" />
                    Request Scan
                  </button>
                  <button
                    onClick={() => requestMailAction(item.id, 'Forward Requested')}
                    disabled={item.status === 'Forwarded' || item.status === 'Forward Requested'}
                    className="inline-flex items-center gap-1.5 h-9 px-3 rounded-xl bg-[#121117] text-white text-[12.5px] font-semibold hover:bg-[#23212E] disabled:opacity-45 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    Forward Mail
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
};
