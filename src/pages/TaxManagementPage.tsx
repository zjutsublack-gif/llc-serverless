import React, { useState } from 'react';
import { Bell, Calendar, CheckCircle2, AlertCircle, Clock, ReceiptText } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useActiveCompany } from '../context/CompanyContext';
import { TaxStatus } from '../types';
import { getStateCode } from '../lib/utils';

export const TaxManagementPage: React.FC = () => {
  const { userTaxDeadlines, toggleTaxReminder, currentUser, updateProfileSettings } = useApp();
  const { activeCompany } = useActiveCompany();
  const [filter, setFilter] = useState<'All' | TaxStatus>('All');

  const filtered = userTaxDeadlines.filter((t) => filter === 'All' || t.status === filter);

  return (
    <div className="space-y-4 sm:space-y-5">
      {/* Top Preference Card */}
      <section className="surface-card p-4 sm:p-6 flex flex-wrap items-center justify-between gap-3 sm:gap-4">
        <div className="flex items-start gap-3.5">
          <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] text-[#1D4ED8] flex items-center justify-center shrink-0">
            <Bell className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-[16px] font-semibold text-[#121117]">
              {activeCompany
                ? `Tax Deadlines — ${activeCompany.companyName} ${activeCompany.suffix} (${getStateCode(activeCompany.state)})`
                : 'Automated Tax Deadline Reminders'}
            </h2>
            <p className="text-[13px] text-neutral-500 mt-0.5">
              Alerts 60, 30, and 7 days before IRS Form 1120/5472, 1065, and state annual reports for this entity.
            </p>
          </div>
        </div>

        <button
          onClick={() =>
            updateProfileSettings({ taxRemindersEnabled: !currentUser?.taxRemindersEnabled })
          }
          className={`h-9 px-4 rounded-xl text-[12.5px] font-semibold cursor-pointer transition-colors whitespace-nowrap ${
            currentUser?.taxRemindersEnabled
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              : 'bg-[#F3F3F7] text-neutral-600'
          }`}
        >
          {currentUser?.taxRemindersEnabled ? 'Reminders On' : 'Reminders Off'}
        </button>
      </section>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto">
        {(['All', 'Action Required', 'Upcoming', 'Filed'] as const).map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`px-3.5 py-2 rounded-xl text-[12.5px] font-semibold cursor-pointer whitespace-nowrap ${
              filter === s
                ? 'bg-[#121117] text-white'
                : 'bg-white shadow-[0_1px_3px_rgba(17,16,21,0.04)] text-neutral-600 hover:bg-neutral-50'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {/* Deadlines Grid or Tailored Empty State */}
      {filtered.length === 0 ? (
        <section className="surface-card p-12 text-center">
          <ReceiptText className="w-10 h-10 text-neutral-300 mx-auto mb-3" />
          <p className="text-[15px] font-semibold text-[#121117]">
            {activeCompany
              ? userTaxDeadlines.length === 0
                ? `No tax deadlines scheduled for ${activeCompany.companyName} ${activeCompany.suffix} yet`
                : `No "${filter}" tax deadlines for this entity`
              : 'No active company selected'}
          </p>
          <p className="text-[13px] text-neutral-500 mt-1 max-w-md mx-auto">
            {activeCompany
              ? 'Federal Form 5472/1120 obligations and state franchise tax dates assigned to this entity will appear exclusively here.'
              : 'Select or register a US company in the sidebar switcher to view compliance deadlines.'}
          </p>
        </section>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((item) => {
            const StatusIcon =
              item.status === 'Filed'
                ? CheckCircle2
                : item.status === 'Action Required'
                ? AlertCircle
                : Clock;
            const statusColor =
              item.status === 'Filed'
                ? 'text-emerald-600'
                : item.status === 'Action Required'
                ? 'text-amber-600'
                : 'text-[#5B4CE6]';

            return (
              <div
                key={item.id}
                className="surface-card p-4 sm:p-6 flex flex-col justify-between gap-3 sm:gap-4"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-[12px] font-semibold text-neutral-500">
                      {item.form} · {item.jurisdiction}
                    </span>
                    <span className={`inline-flex items-center gap-1 text-[12px] font-semibold ${statusColor}`}>
                      <StatusIcon className="w-3.5 h-3.5" />
                      {item.status}
                    </span>
                  </div>
                  <h3 className="text-[16.5px] font-semibold text-[#121117]">{item.title}</h3>
                  <p className="text-[13px] text-neutral-500 mt-1.5 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="pt-4 border-t border-[#F0F0F5] flex items-center justify-between gap-2">
                  <div className="inline-flex items-center gap-1.5 text-[12.5px] font-mono text-[#121117] tabular-nums">
                    <Calendar className="w-3.5 h-3.5 text-neutral-400" />
                    Due {item.dueDate}
                  </div>
                  <button
                    onClick={() => toggleTaxReminder(item.id)}
                    className={`text-[12px] font-semibold cursor-pointer ${
                      item.reminderEnabled ? 'text-[#5B21B6]' : 'text-neutral-400 hover:text-neutral-700'
                    }`}
                  >
                    {item.reminderEnabled ? 'Alert active' : 'Enable alert'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
