import React, { useState } from 'react';
import {
  Building2,
  CheckCircle2,
  Database,
  FileText,
  Landmark,
  Layers,
  MapPin,
  Plus,
  Trash2,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  activeFirebaseConfig,
  clearCustomFirebaseConfig,
  saveCustomFirebaseConfig,
} from '../../lib/firebase';
import {
  BankAccountType,
  BankCatalogItem,
  PlanPricingConfig,
  StatePricingConfig,
} from '../../types';
import { generateId } from '../../lib/utils';

type SettingsTab = 'plans' | 'states' | 'services' | 'banks' | 'firebase';

export const AdminSettingsPage: React.FC = () => {
  const { platformSettings, savePlatformSettings, firebaseStatus, pushToast } = useApp();
  const [tab, setTab] = useState<SettingsTab>('plans');

  // Local editable drafts synced from platformSettings
  const [plans, setPlans] = useState<PlanPricingConfig[]>(platformSettings.plans);
  const [states, setStates] = useState<StatePricingConfig[]>(platformSettings.states);
  const [raFee, setRaFee] = useState(platformSettings.registeredAgentFee);
  const [einPrice, setEinPrice] = useState(platformSettings.einServicePrice);
  const [einDesc, setEinDesc] = useState(platformSettings.einServiceDescription);
  const [itinPrice, setItinPrice] = useState(platformSettings.itinServicePrice);
  const [itinDesc, setItinDesc] = useState(platformSettings.itinServiceDescription);
  const [banks, setBanks] = useState<BankCatalogItem[]>(platformSettings.banks);

  // Firebase config override
  const [projectId, setProjectId] = useState(activeFirebaseConfig.projectId || '');
  const [authDomain, setAuthDomain] = useState(activeFirebaseConfig.authDomain || '');
  const [apiKey, setApiKey] = useState(activeFirebaseConfig.apiKey || '');
  const [databaseId, setDatabaseId] = useState(activeFirebaseConfig.firestoreDatabaseId || '');

  const [saving, setSaving] = useState(false);

  const persistAll = async () => {
    setSaving(true);
    try {
      await savePlatformSettings({
        registeredAgentFee: Number(raFee) || 0,
        einServicePrice: Number(einPrice) || 0,
        einServiceDescription: einDesc.trim(),
        itinServicePrice: Number(itinPrice) || 0,
        itinServiceDescription: itinDesc.trim(),
        states,
        plans,
        banks,
        updatedAt: new Date().toISOString(),
      });
    } finally {
      setSaving(false);
    }
  };

  const addPlan = () => {
    setPlans((prev) => [
      ...prev,
      {
        id: generateId('plan'),
        name: 'Custom Plan',
        tagline: 'Describe who this plan is for',
        serviceFee: 299,
        enabled: true,
        recommended: false,
        turnaround: '2–3 business days',
        features: ['US state formation filing', 'Registered Agent included'],
      },
    ]);
  };

  const addState = () => {
    setStates((prev) => [
      ...prev,
      {
        state: 'Nevada',
        stateFee: 425,
        annualReportFee: '$350/yr',
        processingDays: '3–5 business days',
        description: 'Zero state income tax with strong corporate privacy.',
        enabled: true,
      },
    ]);
  };

  const addBank = () => {
    setBanks((prev) => [
      ...prev,
      {
        id: generateId('bank'),
        name: 'New US Bank',
        type: 'Virtual',
        price: 199,
        turnaround: '3–5 business days',
        description: 'Describe account benefits and eligibility.',
        enabled: true,
      },
    ]);
  };

  const handleSaveFirebaseConfig = (e: React.FormEvent) => {
    e.preventDefault();
    saveCustomFirebaseConfig({
      ...activeFirebaseConfig,
      projectId: projectId.trim(),
      authDomain: authDomain.trim(),
      apiKey: apiKey.trim(),
      firestoreDatabaseId: databaseId.trim(),
    });
    pushToast('Configuration saved', 'Reload the app to connect to your updated Firebase project.');
  };

  return (
    <div className="space-y-5">
      {/* Top Tabs + Save Button */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5 bg-white p-1 rounded-xl shadow-[0_1px_3px_rgba(17,16,21,0.04)]">
          {[
            { id: 'plans' as const, label: 'LLC Plans', icon: Layers },
            { id: 'states' as const, label: 'States & Fees', icon: MapPin },
            { id: 'services' as const, label: 'EIN / ITIN Pricing', icon: FileText },
            { id: 'banks' as const, label: 'US Banks Catalog', icon: Landmark },
            { id: 'firebase' as const, label: 'Firebase', icon: Database },
          ].map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-[12.5px] font-semibold cursor-pointer transition-colors ${
                  active ? 'bg-[#121117] text-white' : 'text-neutral-600 hover:bg-neutral-100'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {item.label}
              </button>
            );
          })}
        </div>

        {tab !== 'firebase' && (
          <button
            onClick={persistAll}
            disabled={saving}
            className="inline-flex items-center gap-2 h-10 px-5 rounded-xl bg-[#5B21B6] hover:bg-[#4C1D95] text-white text-[13px] font-semibold cursor-pointer disabled:opacity-60"
          >
            <CheckCircle2 className="w-4 h-4" />
            {saving ? 'Saving...' : 'Save All Changes'}
          </button>
        )}
      </div>

      {/* LLC REGISTRATION PLANS */}
      {tab === 'plans' && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-[13.5px] text-neutral-500">
              Changes appear instantly in the 5-step LLC / C-Corp formation wizard.
            </p>
            <button
              onClick={addPlan}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl bg-white shadow-sm text-[12.5px] font-semibold text-[#5B21B6] hover:bg-[#F3EFFE] cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add Plan
            </button>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {plans.map((plan, idx) => (
              <div key={plan.id} className="surface-card p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={plan.enabled}
                      onChange={(e) =>
                        setPlans((prev) =>
                          prev.map((p, i) => (i === idx ? { ...p, enabled: e.target.checked } : p))
                        )
                      }
                      className="accent-[#5B21B6]"
                    />
                    Enabled
                  </label>
                  <div className="flex items-center gap-2">
                    <label className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-500 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(plan.recommended)}
                        onChange={(e) =>
                          setPlans((prev) =>
                            prev.map((p, i) =>
                              i === idx ? { ...p, recommended: e.target.checked } : p
                            )
                          )
                        }
                        className="accent-[#5B21B6]"
                      />
                      Recommended
                    </label>
                    {plans.length > 1 && (
                      <button
                        onClick={() => setPlans((prev) => prev.filter((_, i) => i !== idx))}
                        className="p-1.5 rounded-lg bg-rose-50 text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    value={plan.name}
                    onChange={(e) =>
                      setPlans((prev) =>
                        prev.map((p, i) => (i === idx ? { ...p, name: e.target.value } : p))
                      )
                    }
                    placeholder="Plan Name"
                    className="h-10 px-3 rounded-xl surface-input text-sm font-semibold outline-none"
                  />
                  <input
                    type="number"
                    min={0}
                    value={plan.serviceFee}
                    onChange={(e) =>
                      setPlans((prev) =>
                        prev.map((p, i) =>
                          i === idx ? { ...p, serviceFee: Number(e.target.value) || 0 } : p
                        )
                      )
                    }
                    placeholder="Price ($)"
                    className="h-10 px-3 rounded-xl surface-input text-sm font-semibold tabular-nums outline-none"
                  />
                </div>
                <input
                  type="text"
                  value={plan.tagline}
                  onChange={(e) =>
                    setPlans((prev) =>
                      prev.map((p, i) => (i === idx ? { ...p, tagline: e.target.value } : p))
                    )
                  }
                  placeholder="Short tagline"
                  className="w-full h-9 px-3 rounded-xl surface-input text-[13px] outline-none"
                />
                <input
                  type="text"
                  value={plan.turnaround}
                  onChange={(e) =>
                    setPlans((prev) =>
                      prev.map((p, i) => (i === idx ? { ...p, turnaround: e.target.value } : p))
                    )
                  }
                  placeholder="Turnaround queue"
                  className="w-full h-9 px-3 rounded-xl surface-input text-[13px] outline-none"
                />
                <div>
                  <label className="block text-[11px] font-semibold text-neutral-500 mb-1">
                    Features (one per line)
                  </label>
                  <textarea
                    rows={4}
                    value={plan.features.join('\n')}
                    onChange={(e) =>
                      setPlans((prev) =>
                        prev.map((p, i) =>
                          i === idx
                            ? {
                                ...p,
                                features: e.target.value.split('\n').filter((line) => line.trim()),
                              }
                            : p
                        )
                      )
                    }
                    className="w-full p-3 rounded-xl surface-input text-[12.5px] outline-none resize-none"
                  />
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* STATES & FILING FEES */}
      {tab === 'states' && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3 bg-white px-4 py-2.5 rounded-xl shadow-sm">
              <span className="text-[13px] font-semibold text-[#121117]">
                Registered Agent Fee (1 yr):
              </span>
              <input
                type="number"
                min={0}
                value={raFee}
                onChange={(e) => setRaFee(Number(e.target.value) || 0)}
                className="w-24 h-9 px-3 rounded-lg surface-input text-sm font-semibold tabular-nums outline-none"
              />
            </div>
            <button
              onClick={addState}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl bg-white shadow-sm text-[12.5px] font-semibold text-[#5B21B6] hover:bg-[#F3EFFE] cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add State
            </button>
          </div>

          <div className="surface-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[13px]">
                <thead>
                  <tr className="bg-[#FAFAFC] border-b border-[#F0F0F5] text-neutral-400 text-[12px]">
                    <th className="py-3 px-4 font-medium">Enabled</th>
                    <th className="py-3 px-4 font-medium">State</th>
                    <th className="py-3 px-4 font-medium">State Fee ($)</th>
                    <th className="py-3 px-4 font-medium">Annual Report</th>
                    <th className="py-3 px-4 font-medium">Processing Days</th>
                    <th className="py-3 px-4 font-medium text-right">Remove</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F3F3F7]">
                  {states.map((st, idx) => (
                    <tr key={`${st.state}_${idx}`}>
                      <td className="py-3 px-4">
                        <input
                          type="checkbox"
                          checked={st.enabled}
                          onChange={(e) =>
                            setStates((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, enabled: e.target.checked } : item
                              )
                            )
                          }
                          className="accent-[#5B21B6]"
                        />
                      </td>
                      <td className="py-3 px-4">
                        <input
                          type="text"
                          value={st.state}
                          onChange={(e) =>
                            setStates((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, state: e.target.value } : item
                              )
                            )
                          }
                          className="w-36 h-9 px-2.5 rounded-lg surface-input text-[13px] font-semibold outline-none"
                        />
                      </td>
                      <td className="py-3 px-4">
                        <input
                          type="number"
                          min={0}
                          value={st.stateFee}
                          onChange={(e) =>
                            setStates((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, stateFee: Number(e.target.value) || 0 } : item
                              )
                            )
                          }
                          className="w-24 h-9 px-2.5 rounded-lg surface-input text-[13px] font-semibold tabular-nums outline-none"
                        />
                      </td>
                      <td className="py-3 px-4">
                        <input
                          type="text"
                          value={st.annualReportFee}
                          onChange={(e) =>
                            setStates((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, annualReportFee: e.target.value } : item
                              )
                            )
                          }
                          className="w-40 h-9 px-2.5 rounded-lg surface-input text-[12.5px] outline-none"
                        />
                      </td>
                      <td className="py-3 px-4">
                        <input
                          type="text"
                          value={st.processingDays}
                          onChange={(e) =>
                            setStates((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, processingDays: e.target.value } : item
                              )
                            )
                          }
                          className="w-40 h-9 px-2.5 rounded-lg surface-input text-[12.5px] outline-none"
                        />
                      </td>
                      <td className="py-3 px-4 text-right">
                        {states.length > 1 && (
                          <button
                            onClick={() => setStates((prev) => prev.filter((_, i) => i !== idx))}
                            className="p-1.5 rounded-lg bg-rose-50 text-rose-600 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* STANDALONE EIN / ITIN SERVICES */}
      {tab === 'services' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="surface-card p-6 space-y-4">
            <h3 className="text-[16px] font-semibold text-[#121117]">EIN Application (Form SS-4)</h3>
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">Price ($)</label>
              <input
                type="number"
                min={0}
                value={einPrice}
                onChange={(e) => setEinPrice(Number(e.target.value) || 0)}
                className="w-full h-11 px-3.5 rounded-xl surface-input text-base font-semibold tabular-nums outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">Description</label>
              <textarea
                rows={4}
                value={einDesc}
                onChange={(e) => setEinDesc(e.target.value)}
                className="w-full p-3.5 rounded-xl surface-input text-[13px] outline-none resize-none"
              />
            </div>
          </div>

          <div className="surface-card p-6 space-y-4">
            <h3 className="text-[16px] font-semibold text-[#121117]">ITIN Application (Form W-7)</h3>
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">Price ($)</label>
              <input
                type="number"
                min={0}
                value={itinPrice}
                onChange={(e) => setItinPrice(Number(e.target.value) || 0)}
                className="w-full h-11 px-3.5 rounded-xl surface-input text-base font-semibold tabular-nums outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-neutral-700 mb-1">Description</label>
              <textarea
                rows={4}
                value={itinDesc}
                onChange={(e) => setItinDesc(e.target.value)}
                className="w-full p-3.5 rounded-xl surface-input text-[13px] outline-none resize-none"
              />
            </div>
          </div>
        </div>
      )}

      {/* US BANKS CATALOG (Physical & Virtual) */}
      {tab === 'banks' && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-[13.5px] text-neutral-500">
              Available banks &amp; prices shown in the user’s Banking page, Register modal, and Formation Detail dropdown.
            </p>
            <button
              onClick={addBank}
              className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-xl bg-white shadow-sm text-[12.5px] font-semibold text-[#5B21B6] hover:bg-[#F3EFFE] cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Add Bank
            </button>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {banks.map((bank, idx) => (
              <div key={bank.id} className="surface-card p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    {bank.type === 'Physical' ? (
                      <Building2 className="w-4 h-4 text-[#5B21B6]" />
                    ) : (
                      <Landmark className="w-4 h-4 text-[#5B21B6]" />
                    )}
                    <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-neutral-600 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={bank.enabled}
                        onChange={(e) =>
                          setBanks((prev) =>
                            prev.map((b, i) => (i === idx ? { ...b, enabled: e.target.checked } : b))
                          )
                        }
                        className="accent-[#5B21B6]"
                      />
                      Enabled
                    </label>
                  </div>
                  <button
                    onClick={() => setBanks((prev) => prev.filter((_, i) => i !== idx))}
                    className="p-1.5 rounded-lg bg-rose-50 text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-3 gap-2.5">
                  <input
                    type="text"
                    value={bank.name}
                    onChange={(e) =>
                      setBanks((prev) =>
                        prev.map((b, i) => (i === idx ? { ...b, name: e.target.value } : b))
                      )
                    }
                    placeholder="Bank Name"
                    className="col-span-2 h-10 px-3 rounded-xl surface-input text-sm font-semibold outline-none"
                  />
                  <input
                    type="number"
                    min={0}
                    value={bank.price}
                    onChange={(e) =>
                      setBanks((prev) =>
                        prev.map((b, i) =>
                          i === idx ? { ...b, price: Number(e.target.value) || 0 } : b
                        )
                      )
                    }
                    placeholder="Price ($)"
                    className="h-10 px-3 rounded-xl surface-input text-sm font-semibold tabular-nums outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <select
                    value={bank.type}
                    onChange={(e) =>
                      setBanks((prev) =>
                        prev.map((b, i) =>
                          i === idx ? { ...b, type: e.target.value as BankAccountType } : b
                        )
                      )
                    }
                    className="h-9 px-3 rounded-xl surface-input text-[13px] font-medium outline-none"
                  >
                    <option value="Virtual">Virtual Bank</option>
                    <option value="Physical">Physical Bank</option>
                  </select>
                  <input
                    type="text"
                    value={bank.turnaround}
                    onChange={(e) =>
                      setBanks((prev) =>
                        prev.map((b, i) => (i === idx ? { ...b, turnaround: e.target.value } : b))
                      )
                    }
                    placeholder="Turnaround (e.g. 2–5 days)"
                    className="h-9 px-3 rounded-xl surface-input text-[13px] outline-none"
                  />
                </div>

                <textarea
                  rows={2}
                  value={bank.description}
                  onChange={(e) =>
                    setBanks((prev) =>
                      prev.map((b, i) => (i === idx ? { ...b, description: e.target.value } : b))
                    )
                  }
                  placeholder="Bank description"
                  className="w-full p-2.5 rounded-xl surface-input text-[12.5px] outline-none resize-none"
                />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* FIREBASE CONFIGURATION */}
      {tab === 'firebase' && (
        <div className="space-y-5 max-w-3xl">
          <div className="velvet-hero-card rounded-[22px] p-6 text-white">
            <p className="text-[12px] text-white/65">Connection Status</p>
            <h2 className="text-[20px] font-semibold mt-1 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
              Live Firebase Connected
            </h2>
            <p className="text-[12.5px] text-white/65 mt-1">
              Project: {activeFirebaseConfig.projectId} · Status: {firebaseStatus}
            </p>
          </div>

          <form onSubmit={handleSaveFirebaseConfig} className="surface-card p-6 space-y-4">
            <h3 className="text-[16px] font-semibold text-[#121117]">Project Credentials Override</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">Project ID</label>
                <input type="text" value={projectId} onChange={(e) => setProjectId(e.target.value)} className="w-full h-10 px-3 rounded-xl surface-input text-xs" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">Auth Domain</label>
                <input type="text" value={authDomain} onChange={(e) => setAuthDomain(e.target.value)} className="w-full h-10 px-3 rounded-xl surface-input text-xs" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">Firestore Database ID</label>
                <input type="text" value={databaseId} onChange={(e) => setDatabaseId(e.target.value)} className="w-full h-10 px-3 rounded-xl surface-input text-xs" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1">Web API Key</label>
                <input type="password" value={apiKey} onChange={(e) => setApiKey(e.target.value)} className="w-full h-10 px-3 rounded-xl surface-input text-xs" />
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#F0F0F5]">
              <button
                type="button"
                onClick={() => {
                  clearCustomFirebaseConfig();
                  pushToast('Override cleared', 'Reload to restore default Firebase configuration.', 'info');
                }}
                className="text-xs font-semibold text-neutral-500 hover:text-[#121117] cursor-pointer"
              >
                Restore defaults
              </button>
              <button type="submit" className="h-10 px-5 rounded-xl bg-[#5B21B6] text-white text-sm font-semibold cursor-pointer">
                Save configuration
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
