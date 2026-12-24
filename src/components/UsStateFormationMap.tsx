import React, { useEffect, useMemo, useState } from 'react';
import { geoPath } from 'd3-geo';
import { feature } from 'topojson-client';
import type { Topology, GeometryCollection } from 'topojson-specification';

interface UsStateFormationMapProps {
  onStartFormation: (stateName: string) => void;
}

type BadgeType = 'pop' | 'low' | 'std';
type StateEntry = [
  filingFee: number,
  annualLabel: string,
  due: string,
  badgeType: BadgeType,
  badgeText: string,
  tagline: string,
];

interface MapShape {
  name: string;
  d: string;
}

const FOUNDPIER_BASE = 348;

const POPULAR_STATES = new Set([
  'Delaware',
  'Wyoming',
  'New Mexico',
  'Florida',
  'Texas',
  'California',
]);

const QUICK_STATES: Array<{ code: string; name: string }> = [
  { code: 'DE', name: 'Delaware' },
  { code: 'WY', name: 'Wyoming' },
  { code: 'NM', name: 'New Mexico' },
  { code: 'FL', name: 'Florida' },
  { code: 'TX', name: 'Texas' },
  { code: 'CA', name: 'California' },
];

// 2026 LLC state filing & annual fee reference
const STATE_DATA: Record<string, StateEntry> = {
  Alabama: [200, '$50 min/yr', 'Annual · Apr 15', 'std', 'Standard', 'Register locally if operating in Alabama.'],
  Alaska: [250, '$100 / 2 yrs', 'Biennial', 'std', 'Standard', 'Biennial report keeps your LLC in good standing.'],
  Arizona: [50, '$0/yr', 'No annual report', 'low', 'Low Cost', 'Low $50 filing fee with no recurring annual report.'],
  Arkansas: [45, '$150/yr', 'Annual · May 1', 'std', 'Standard', 'Low upfront filing fee with annual franchise tax.'],
  California: [70, '$800 + $20/2 yrs', 'Annual tax + SOI', 'std', 'Popular', 'Required if you operate or have nexus in California.'],
  Colorado: [50, '$25/yr', 'Anniversary window', 'low', 'Low Cost', 'Affordable $50 setup and $25 periodic report.'],
  Connecticut: [120, '$80/yr', 'Annual · Mar 31', 'std', 'Standard', 'Straightforward annual report filing.'],
  Delaware: [110, '$400/yr', 'Annual · June 1', 'pop', 'Popular', 'Standard for startups raising venture capital and issuing equity.'],
  Florida: [125, '$138.75/yr', 'Annual · May 1', 'pop', 'Popular', 'Popular hub for e-commerce, agencies, and international founders.'],
  Georgia: [110, '$60/yr', 'Annual · Apr 1', 'std', 'Standard', 'Balanced filing and annual renewal fees.'],
  Hawaii: [50, '$15/yr', 'Anniversary quarter', 'low', 'Low Cost', 'Low formation and renewal costs.'],
  Idaho: [100, '$0/yr', 'Annual report', 'std', 'Standard', 'Free annual information report.'],
  Illinois: [150, '$75/yr', 'Anniversary month', 'std', 'Standard', 'Major Midwest business hub.'],
  Indiana: [95, '$31 / 2 yrs', 'Biennial', 'low', 'Low Cost', 'Low biennial reporting fee.'],
  Iowa: [50, '$30 / 2 yrs', 'Biennial · Apr 1', 'low', 'Low Cost', 'Economical setup with biennial report.'],
  Kansas: [85, '$90 / 2 yrs', 'Biennial', 'std', 'Standard', 'Predictable biennial report schedule.'],
  Kentucky: [40, '$15/yr', 'Annual', 'low', 'Low Cost', 'One of the lowest LLC filing fees in the US.'],
  Louisiana: [125, '$35/yr', 'Annual', 'std', 'Standard', 'Low annual renewal fee.'],
  Maine: [175, '$85/yr', 'Annual · June 1', 'std', 'Standard', 'Annual report due June 1.'],
  Maryland: [100, '$300/yr', 'Annual · Apr 15', 'std', 'Standard', 'Personal property return due April 15.'],
  Massachusetts: [500, '$500/yr', 'Annual', 'std', 'Standard', 'Higher state fees for local operations.'],
  Michigan: [50, '$25/yr', 'Annual', 'low', 'Low Cost', 'Low startup cost and modest annual fee.'],
  Minnesota: [155, '$0/yr', 'Annual · Dec 31', 'std', 'Standard', 'Free annual renewal report.'],
  Mississippi: [50, '$0/yr', 'Annual · Apr 15', 'low', 'Low Cost', 'Low $50 filing with $0 annual report fee.'],
  Missouri: [50, '$0/yr', 'No annual report', 'low', 'Low Cost', 'Low filing fee and no annual report required.'],
  Montana: [35, '$20/yr', 'Annual', 'low', 'Low Cost', 'Lowest initial LLC filing fee in the US ($35).'],
  Nebraska: [100, '$13 / 2 yrs', 'Biennial', 'std', 'Standard', 'Low biennial fee.'],
  Nevada: [425, '$350/yr', 'Anniversary month', 'std', 'Standard', 'Strong privacy rules with higher annual fees.'],
  'New Hampshire': [100, '$100/yr', 'Annual', 'std', 'Standard', 'Simple annual report cadence.'],
  'New Jersey': [100, '$75/yr', 'Anniversary month', 'std', 'Standard', 'Accessible Northeast hub.'],
  'New Mexico': [50, '$0/yr', 'No annual report', 'low', 'Best Value', 'Cheapest overall option: $50 once and $0 annual fees.'],
  'New York': [200, '$9 / 2 yrs', 'Biennial', 'std', 'Standard', 'Global commercial center with low biennial report fee.'],
  'North Carolina': [125, '$200/yr', 'Annual', 'std', 'Standard', 'Growing East Coast tech and business corridor.'],
  'North Dakota': [135, '$50/yr', 'Annual · Nov 15', 'std', 'Standard', 'Annual report due November 15.'],
  Ohio: [99, '$0/yr', 'No annual report', 'low', 'Low Cost', 'One-time $99 filing with no recurring annual report.'],
  Oklahoma: [100, '$25/yr', 'Anniversary month', 'std', 'Standard', 'Low annual renewal fee.'],
  Oregon: [100, '$100/yr', 'Anniversary month', 'std', 'Standard', 'Simple annual filing schedule.'],
  Pennsylvania: [125, '$7/yr', 'Annual', 'std', 'Standard', 'Very low annual report fee.'],
  'Rhode Island': [150, '$50/yr', 'Annual · Feb–May', 'std', 'Standard', 'Modest annual renewal fee.'],
  'South Carolina': [110, '$0/yr', 'No LLC report', 'low', 'Low Cost', 'No annual report for standard LLCs.'],
  'South Dakota': [150, '$55/yr', 'Anniversary month', 'std', 'Standard', 'Straightforward annual reporting.'],
  Tennessee: [300, '$300 min/yr', 'Annual · Apr 1', 'std', 'Standard', 'Higher upfront and minimum annual fee.'],
  Texas: [300, '$0/yr', 'Annual · May 15 (PIR)', 'pop', 'Popular', 'Huge US market with $0 annual fee for most LLCs (PIR required).'],
  Utah: [59, '$18/yr', 'Anniversary month', 'low', 'Low Cost', 'Low upfront filing and annual renewal.'],
  Vermont: [155, '$45/yr', 'Annual', 'std', 'Standard', 'Simple annual report fee.'],
  Virginia: [100, '$50/yr', 'Anniversary month', 'std', 'Standard', 'Low recurring annual fee.'],
  Washington: [200, '$70/yr', 'Anniversary month', 'std', 'Standard', 'Key Pacific Northwest tech hub.'],
  'West Virginia': [100, '$25/yr', 'Annual', 'std', 'Standard', 'Low annual renewal fee.'],
  Wisconsin: [130, '$25/yr', 'Anniversary quarter', 'std', 'Standard', 'Low annual report fee.'],
  Wyoming: [100, '$60 min/yr', 'Anniversary month', 'pop', 'Popular', 'Founder favorite for low annual costs and strong privacy.'],
};

const STATE_NAMES = Object.keys(STATE_DATA).sort();

export const UsStateFormationMap: React.FC<UsStateFormationMapProps> = ({
  onStartFormation,
}) => {
  const [selectedState, setSelectedState] = useState<string>('Delaware');
  const [lockedState, setLockedState] = useState<string>('Delaware');
  const [shapes, setShapes] = useState<MapShape[]>([]);
  const [mapError, setMapError] = useState(false);

  // Dynamically load bundled Albers USA TopoJSON so initial landing payload stays lean
  useEffect(() => {
    let active = true;
    import('us-atlas/states-albers-10m.json')
      .then((mod) => {
        if (!active) return;
        const topology = (mod.default ?? mod) as unknown as Topology<{
          states: GeometryCollection<{ name: string }>;
        }>;
        const fc = feature(topology, topology.objects.states);
        const pathGenerator = geoPath();
        const computed: MapShape[] = [];
        for (const f of fc.features) {
          const name = f.properties?.name;
          if (!name || !STATE_DATA[name]) continue;
          const d = pathGenerator(f);
          if (d) computed.push({ name, d });
        }
        setShapes(computed);
      })
      .catch(() => {
        if (active) setMapError(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const entry = useMemo(
    () => STATE_DATA[selectedState] ?? STATE_DATA.Delaware,
    [selectedState]
  );
  const [filingFee, annualLabel, due, badgeType, badgeText, tagline] = entry;
  const estTotal = FOUNDPIER_BASE + filingFee;

  const badgeClass =
    badgeType === 'low'
      ? 'bg-[#3b82f6]/15 text-[#1e3a8a]'
      : badgeType === 'std'
        ? 'bg-[#e8ecf4] text-[#334155]'
        : 'bg-[#ff8b3d]/20 text-[#9a3412]';

  const handleSelect = (name: string, lock = false) => {
    if (!STATE_DATA[name]) return;
    setSelectedState(name);
    if (lock) setLockedState(name);
  };

  return (
    <section
      id="state-fees"
      aria-label="Interactive US state LLC fee explorer"
      className="max-w-[1200px]! mx-auto! px-[5vw]! pt-0! pb-[96px]! max-sm:pb-[64px]!"
    >
      <div
        className="w-full rounded-[36px] max-sm:rounded-[26px] p-[clamp(22px,4vw,48px)] border border-[#e2e6f0] shadow-[0_28px_70px_rgba(6,12,26,0.22)] grid grid-cols-1 lg:grid-cols-[1.18fr_0.82fr] gap-[clamp(24px,4vw,48px)] items-center text-[#121117]"
        style={{
          background:
            'radial-gradient(ellipse 46% 65% at 10% 10%, rgba(59,130,246,0.14), transparent 65%), radial-gradient(ellipse 42% 60% at 92% 90%, rgba(255,139,61,0.13), transparent 65%), #ffffff',
        }}
      >
        {/* Left: Heading, Dropdown & Real D3 US Map */}
        <div>
          <div className="flex flex-wrap justify-between items-end gap-4 mb-5">
            <div>
              <p className="inline-flex items-center gap-2 text-[12px] font-bold uppercase tracking-[0.07em] text-[#1e3a8a] mb-2!">
                <span className="w-[7px] h-[7px] rounded-full bg-[#ff8b3d]" aria-hidden="true" />
                <span>Form in all 50 states</span>
              </p>
              <h2 className="text-[clamp(1.7rem,3vw,2.4rem)]! leading-[1.06]! tracking-[-0.035em]! text-[#121117] m-0!">
                Pick your US state
              </h2>
            </div>

            <div className="relative min-w-[205px] max-sm:w-full">
              <label
                htmlFor="foundpier-state-select"
                className="block text-[11px] font-bold tracking-[0.05em] uppercase text-[#555769] mb-1.5"
              >
                Selected state
              </label>
              <select
                id="foundpier-state-select"
                aria-label="Select a US state"
                value={selectedState}
                onChange={(e) => handleSelect(e.target.value, true)}
                className="w-full appearance-none rounded-[14px] border border-[#d7dceb] bg-[#f4f5f9] px-3.5 py-[11px] pr-9 text-[14.5px] font-semibold leading-[1.2] text-[#121117] cursor-pointer transition-all focus-visible:outline-none focus-visible:border-[#3b82f6] focus-visible:ring-3 focus-visible:ring-[#3b82f6]/20"
                style={{
                  backgroundImage:
                    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='14' viewBox='0 0 16 16' fill='none' stroke='%23121117' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M4 6l4 4 4-4'/%3E%3C/svg%3E\")",
                  backgroundRepeat: 'no-repeat',
                  backgroundPosition: 'right 14px center',
                }}
              >
                {STATE_NAMES.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div
            className="relative rounded-[24px] bg-[#f4f5f9] border border-[#e4e7f1] px-3.5 pt-4 pb-3"
            onMouseLeave={() => setSelectedState(lockedState)}
          >
            <div className="pointer-events-none absolute top-3 left-3.5 z-10 text-[11.5px] font-semibold text-[#555769] bg-white/90 px-2.5 py-1 rounded-full border border-[#e4e7f1]">
              {mapError
                ? 'Map unavailable — use dropdown'
                : `${selectedState} · $${filingFee} filing`}
            </div>
            <svg
              viewBox="0 0 975 610"
              role="img"
              aria-label="Interactive map of US states"
              className="w-full h-auto block overflow-visible mt-4"
            >
              {shapes.map((shape) => {
                const isSelected = shape.name === selectedState;
                const isPopular = POPULAR_STATES.has(shape.name);
                const fillColor = isSelected
                  ? '#ff8b3d'
                  : isPopular
                    ? '#bfd5fb'
                    : '#dde3f0';
                return (
                  <path
                    key={shape.name}
                    d={shape.d}
                    role="button"
                    tabIndex={0}
                    aria-label={`${shape.name}, $${STATE_DATA[shape.name][0]} LLC filing fee`}
                    onMouseEnter={() => handleSelect(shape.name)}
                    onClick={() => handleSelect(shape.name, true)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleSelect(shape.name, true);
                      }
                    }}
                    fill={fillColor}
                    stroke={isSelected ? '#060c1a' : '#ffffff'}
                    strokeWidth={isSelected ? 1.6 : 1.2}
                    className="cursor-pointer transition-colors duration-150 hover:fill-[#60a5fa] focus:outline-none focus-visible:stroke-[#060c1a] focus-visible:stroke-[2]"
                  />
                );
              })}
            </svg>
          </div>

          <div className="flex flex-wrap justify-between items-center gap-3 mt-3.5">
            <div className="flex flex-wrap gap-1.5" aria-label="Popular states">
              {QUICK_STATES.map((q) => {
                const active = selectedState === q.name;
                return (
                  <button
                    key={q.code}
                    type="button"
                    onClick={() => handleSelect(q.name, true)}
                    className={`cursor-pointer rounded-full px-3 py-[7px] text-[12px] font-semibold leading-none border transition-colors ${
                      active
                        ? 'bg-[#060c1a] border-[#060c1a] text-white'
                        : 'bg-[#f4f5f9] border-[#dce1ee] text-[#121117] hover:border-[#3b82f6] hover:text-[#1e3a8a]'
                    }`}
                  >
                    {q.code}
                  </button>
                );
              })}
            </div>
            <div
              className="inline-flex items-center gap-3 text-[12px] text-[#555769]"
              aria-hidden="true"
            >
              <span className="inline-flex items-center gap-1.5">
                <i className="w-2.5 h-2.5 rounded-[3px] inline-block bg-[#bfd5fb]" />
                Popular
              </span>
              <span className="inline-flex items-center gap-1.5">
                <i className="w-2.5 h-2.5 rounded-[3px] inline-block bg-[#ff8b3d]" />
                Selected
              </span>
            </div>
          </div>

          <p className="mt-2.5! text-[11.5px] text-[#6b7280]">
            2026 LLC state filing &amp; annual fee reference (excludes optional state-specific
            tax adjustments).
          </p>
        </div>

        {/* Right: Stacked Summary Card */}
        <div className="relative grid place-items-center py-3.5 px-4 max-lg:p-0">
          <div
            aria-hidden="true"
            className="hidden lg:block absolute top-7 bottom-7 left-0 w-[88%] -translate-x-1 rounded-[26px] bg-[#f4f5f9]/85 border border-[#121117]/[0.06]"
          />
          <div
            aria-hidden="true"
            className="hidden lg:block absolute top-7 bottom-7 right-0 w-[88%] translate-x-1 rounded-[26px] bg-[#f4f5f9]/85 border border-[#121117]/[0.06]"
          />

          <div
            aria-live="polite"
            className="relative z-10 w-full rounded-[28px] p-7 max-sm:p-6 bg-white text-[#121117] border border-[#121117]/[0.07] shadow-[0_24px_60px_rgba(6,12,26,0.12),0_2px_10px_rgba(6,12,26,0.04)]"
          >
            <span
              className={`inline-block text-[12px] font-bold px-3 py-1 rounded-full mb-5 ${badgeClass}`}
            >
              {badgeText}
            </span>

            <div className="flex items-center gap-3.5 mb-4">
              <div className="text-[clamp(2.3rem,3.6vw,3rem)] font-bold tracking-[-0.045em] leading-none tabular-nums">
                ${filingFee}
              </div>
              <div className="text-[12.5px] leading-[1.35] text-[#555769]">
                <div>state filing fee</div>
                <b className="inline-block bg-[#3b82f6]/15 text-[#1e3a8a] font-semibold px-1.5 py-0.5 rounded-[6px] mt-0.5">
                  Annual: {annualLabel}
                </b>
              </div>
            </div>

            <p className="text-[14px] leading-[1.48] text-[#3f4354] mb-5!">
              <strong className="block text-[1.15rem] text-[#121117] tracking-[-0.02em] mb-0.5">
                {selectedState}
              </strong>
              <span>{tagline}</span>
            </p>

            <ul className="list-none p-0! m-0! grid gap-2.5 text-[14px] text-[#1c1e26] pt-4 border-t border-[#eceef5] mb-5!">
              {[
                `One-time state filing fee: $${filingFee}`,
                `Recurring annual fee: ${annualLabel}`,
                'Foundpier registered agent included',
                'Remote filing — no US visit or SSN',
              ].map((feat) => (
                <li key={feat} className="flex items-baseline gap-2.5">
                  <span className="font-bold text-[#3b82f6] shrink-0" aria-hidden="true">
                    ✓
                  </span>
                  <span>{feat}</span>
                </li>
              ))}
            </ul>

            <div className="rounded-[14px] border border-[#e2e6f0] bg-[#f8f9fc] overflow-hidden mb-4">
              <div className="flex justify-between items-center gap-2.5 px-3.5 py-2.5 text-[13px] text-[#555769]">
                <span>Report / tax due</span>
                <b className="text-[#121117] font-semibold text-right">{due}</b>
              </div>
              <div className="flex justify-between items-center gap-2.5 px-3.5 py-2.5 text-[13px] text-[#555769] border-t border-[#e2e6f0]">
                <span>Foundpier service + state</span>
                <b className="text-[#121117] font-semibold tabular-nums text-right">
                  ${estTotal} est.
                </b>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onStartFormation(selectedState)}
              className="w-full flex justify-center items-center py-3.5 px-5 rounded-full border-0 bg-[#060c1a] text-white font-semibold text-[14.5px] cursor-pointer transition-all hover:-translate-y-0.5 hover:bg-[#15213d] focus-visible:outline-2 focus-visible:outline-[#3b82f6] focus-visible:outline-offset-2"
            >
              Form LLC in {selectedState}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default UsStateFormationMap;
