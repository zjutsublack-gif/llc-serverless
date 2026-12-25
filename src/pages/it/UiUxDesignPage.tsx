import React, { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { LandingViewId, MEGA_MENU_IT } from '../../data/landingContent';

gsap.registerPlugin(ScrollTrigger);

interface UiUxDesignPageProps {
  onRequestQuote: () => void;
  onNavigate: (view: LandingViewId, anchor?: string) => void;
}

type PastelTone = 'peach' | 'mint' | 'sun' | 'lilac';
type RadiusKey = 'sharp' | 'balanced' | 'soft';
type DensityKey = 'compact' | 'airy';
type ComparisonMode = 'after' | 'before';

interface SwatchTheme {
  id: PastelTone;
  label: string;
  swatch: string;
  gradient: string;
  accentSoft: string;
}

const SWATCH_THEMES: SwatchTheme[] = [
  {
    id: 'peach',
    label: 'Peach',
    swatch: '#ffc9ba',
    gradient: 'linear-gradient(135deg, #ffc9ba, #fff 55%, #edc4fb)',
    accentSoft: 'rgba(255, 201, 186, 0.22)',
  },
  {
    id: 'mint',
    label: 'Mint',
    swatch: '#aef2d6',
    gradient: 'linear-gradient(135deg, #aef2d6, #fff 55%, #d6ccfc)',
    accentSoft: 'rgba(174, 242, 214, 0.22)',
  },
  {
    id: 'sun',
    label: 'Sun',
    swatch: '#fbe0ac',
    gradient: 'linear-gradient(135deg, #fbe0ac, #fff 55%, #ffc6cf)',
    accentSoft: 'rgba(251, 224, 172, 0.24)',
  },
  {
    id: 'lilac',
    label: 'Lilac',
    swatch: '#d9d0ff',
    gradient: 'linear-gradient(135deg, #d9d0ff, #fff 55%, #bdeee4)',
    accentSoft: 'rgba(217, 208, 255, 0.24)',
  },
];

const RADIUS_OPTIONS: Array<{ id: RadiusKey; label: string; px: number }> = [
  { id: 'sharp', label: '8px', px: 8 },
  { id: 'balanced', label: '16px', px: 16 },
  { id: 'soft', label: '24px', px: 24 },
];

const PROCESS_STEPS: Array<{
  num: string;
  title: string;
  duration: string;
  tone: PastelTone;
  text: string;
  outputs: string;
}> = [
  {
    num: '01',
    title: 'Research & user flows',
    duration: 'Week 1',
    tone: 'peach',
    text: 'We map every key screen, edge case, and conversion step before drawing a pixel—stripping out unnecessary fields, dead ends, and ambiguous copy.',
    outputs: 'Audit notes · User journeys · Information architecture',
  },
  {
    num: '02',
    title: 'Wireframes & hierarchy',
    duration: 'Week 1–2',
    tone: 'sun',
    text: 'Low-friction mobile-first wireframes establish layout rhythm, content priority, and clear call-to-action paths so stakeholders align early.',
    outputs: 'Clickable wireframes · Mobile & desktop layouts',
  },
  {
    num: '03',
    title: 'Visual direction & design system',
    duration: 'Weeks 2–4',
    tone: 'mint',
    text: 'Color tokens, type scales, component states, hover behaviors, and empty/error states packaged cleanly in Figma for effortless scaling.',
    outputs: 'Figma library · Design tokens · Component specs',
  },
  {
    num: '04',
    title: 'Interactive prototype & handoff',
    duration: 'Final week',
    tone: 'lilac',
    text: 'High-fidelity interactive prototypes tested across desktop and mobile viewports, handed over cleanly with redlines and developer walkthroughs.',
    outputs: 'Interactive prototype · Dev handoff · Asset export',
  },
];

const CAPABILITIES: Array<{
  index: string;
  kicker: string;
  title: string;
  body: string;
  meta: string;
  tone: PastelTone;
  span: string;
}> = [
  {
    index: '01',
    kicker: 'Web & Mobile Apps',
    title: 'SaaS & product interfaces',
    body: 'Dashboards, onboarding wizards, settings, billing screens, and dense data views distilled into calm interfaces your customers master on their first visit.',
    meta: 'Onboarding · Dashboards · Responsive states',
    tone: 'peach',
    span: 'lg:col-span-7',
  },
  {
    index: '02',
    kicker: 'Figma Libraries',
    title: 'Design systems & token kits',
    body: 'Reusable variables, variants, spacing rules, and accessible contrast pairs engineered so your product stays consistent as your team ships faster.',
    meta: 'Auto-layout · Tokens · Light & dark modes',
    tone: 'mint',
    span: 'lg:col-span-5',
  },
  {
    index: '03',
    kicker: 'Brand & Growth',
    title: 'High-converting marketing sites',
    body: 'Editorial hero layouts, pricing comparisons, and interactive storytelling designed to pass US bank reviews, impress enterprise buyers, and drive demos.',
    meta: 'Landing pages · Pricing UX · Mobile polish',
    tone: 'sun',
    span: 'lg:col-span-5',
  },
  {
    index: '04',
    kicker: 'Conversion & Clarity',
    title: 'UX audits & product redesigns',
    body: 'Screen-by-screen teardown of drop-off points, visual clutter, and accessibility gaps—followed by prioritized high-fidelity redesigns ready to ship.',
    meta: 'Heuristic review · WCAG checks · Redesign sprint',
    tone: 'lilac',
    span: 'lg:col-span-7',
  },
];

const PACKAGES: Array<{
  id: string;
  name: string;
  price: string;
  timing: string;
  summary: string;
  cta: string;
  featured?: boolean;
  items: string[];
}> = [
  {
    id: 'sprint',
    name: 'UX Audit Sprint',
    price: '$950',
    timing: '1–2 weeks',
    summary: 'Sharp teardown and redesign of your highest-impact flows.',
    cta: 'Book an audit',
    items: [
      'Up to 6 key screens reviewed',
      'Prioritized friction & UX report',
      'Redesigned primary flow in Figma',
      'Async walkthrough video',
    ],
  },
  {
    id: 'product',
    name: 'Product Design',
    price: '$2,400',
    timing: '3–5 weeks',
    summary: 'Complete UI/UX for a marketing site, MVP, or core feature set.',
    cta: 'Start product design',
    featured: true,
    items: [
      'User flows, wireframes & hi-fi UI',
      'Up to 15 responsive screens',
      'Reusable Figma component kit',
      'Interactive prototype & dev handoff',
    ],
  },
  {
    id: 'partner',
    name: 'Design Partner',
    price: 'Custom',
    timing: 'Monthly retainer',
    summary: 'Embedded senior product design for teams shipping continuously.',
    cta: 'Request retainer',
    items: [
      'Dedicated weekly design sprints',
      'Full design system governance',
      'Experiment & CRO variations',
      'Direct Slack & engineering sync',
    ],
  },
];

const OTHER_THEMES: PastelTone[] = ['lilac', 'mint', 'peach', 'sun', 'mint'];
const HEADLINE_WORDS = ['UI/UX', '&', 'Product', 'Design'];
const MARQUEE_TEXT =
  'Design Systems • User Flows • Interactive Prototypes • UX Audits • Figma Tokens • Conversion Redesigns • ';

export const UiUxDesignPage: React.FC<UiUxDesignPageProps> = ({
  onRequestQuote,
  onNavigate,
}) => {
  const pageRef = useRef<HTMLDivElement | null>(null);
  const playgroundRef = useRef<HTMLDivElement | null>(null);

  const [swatchId, setSwatchId] = useState<PastelTone>('peach');
  const [radiusKey, setRadiusKey] = useState<RadiusKey>('balanced');
  const [density, setDensity] = useState<DensityKey>('airy');
  const [comparison, setComparison] = useState<ComparisonMode>('after');

  const activeSwatch = SWATCH_THEMES.find((s) => s.id === swatchId) ?? SWATCH_THEMES[0];
  const activeRadius = RADIUS_OPTIONS.find((r) => r.id === radiusKey) ?? RADIUS_OPTIONS[1];
  const otherItServices = MEGA_MENU_IT.filter(
    (item) => item.label !== 'UI/UX & Product Design'
  );

  // Subtle pure-white spotlight on dark .wad-spotlight cards (reuses existing CSS)
  const handleCardPointerMove = useCallback((e: React.PointerEvent<HTMLElement>) => {
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    el.style.setProperty('--wad-x', `${x.toFixed(1)}%`);
    el.style.setProperty('--wad-y', `${y.toFixed(1)}%`);
  }, []);

  // Self-contained GSAP ScrollTrigger animations (guaranteed after lazy mount)
  useEffect(() => {
    const root = pageRef.current;
    if (!root) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const ctx = gsap.context(() => {
      // Gentle hero playground lift on scroll
      const hero = root.querySelector<HTMLElement>('header.uux-hero');
      const playground = playgroundRef.current;
      if (hero && playground) {
        gsap.fromTo(
          playground,
          { y: 12, rotateX: 4, scale: 0.99 },
          {
            y: -22,
            rotateX: 0,
            scale: 1.01,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: hero,
              start: 'top top',
              end: 'bottom top',
              scrub: 0.6,
              invalidateOnRefresh: true,
            },
          }
        );
      }

      gsap.utils.toArray<HTMLElement>('.uux-reveal', root).forEach((el) => {
        gsap.fromTo(
          el,
          { y: 32, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.72,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 86%',
              once: true,
            },
          }
        );
      });

      const processRows = gsap.utils.toArray<HTMLElement>('.uux-step', root);
      if (processRows.length > 0) {
        gsap.fromTo(
          processRows,
          { x: 24, opacity: 0 },
          {
            x: 0,
            opacity: 1,
            duration: 0.65,
            stagger: 0.09,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: '.uux-steps',
              start: 'top 84%',
              once: true,
            },
          }
        );
      }

      const capCards = gsap.utils.toArray<HTMLElement>('.uux-cap-card', root);
      if (capCards.length > 0) {
        gsap.fromTo(
          capCards,
          { y: 36, opacity: 0, scale: 0.98 },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 0.72,
            stagger: 0.08,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: '.uux-cap-grid',
              start: 'top 84%',
              once: true,
            },
          }
        );
      }

      const pkgCards = gsap.utils.toArray<HTMLElement>('.uux-pkg-card', root);
      if (pkgCards.length > 0) {
        gsap.fromTo(
          pkgCards,
          { y: 32, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.7,
            stagger: 0.09,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: '.uux-pkg-grid',
              start: 'top 84%',
              once: true,
            },
          }
        );
      }
    }, root);

    const refreshId = window.setTimeout(() => ScrollTrigger.refresh(), 120);
    return () => {
      window.clearTimeout(refreshId);
      ctx.revert();
    };
  }, []);

  const innerPad = density === 'airy' ? 'p-5 gap-4' : 'p-3.5 gap-2.5';
  const tileHeight = density === 'airy' ? 'h-16' : 'h-11';

  return (
    <div ref={pageRef} className="uux-page page bg-[#08090e] text-[#f4f5fa] overflow-x-clip">
      {/* 1. Hero — Luminous Peach Pastel Rounded Card */}
      <header
        data-light-bar="true"
        className="uux-hero peach relative text-[#12131a] rounded-b-[42px] px-[5vw] pt-[148px] pb-[84px] max-sm:pt-[122px] max-sm:pb-[56px] max-sm:rounded-b-[28px] shadow-[0_36px_80px_-30px_rgba(0,0,0,0.55)]"
      >
        <div className="w-[min(1200px,100%)] mx-auto grid grid-cols-1 lg:grid-cols-[1.06fr_0.94fr] gap-12 lg:gap-14 items-center">
          <div>
            <p className="inline-flex items-center gap-2 text-[13px] font-semibold text-[#454a5c] mb-4!">
              <span>IT Services</span>
              <span aria-hidden="true">·</span>
              <span>Product Design Studio</span>
            </p>
            <h1
              aria-label="UI/UX & Product Design"
              className="text-[clamp(2.75rem,5.4vw,4.9rem)]! font-bold leading-[0.98]! tracking-[-0.04em]! max-w-[11ch]! text-[#0d0d14] [text-wrap:balance]"
            >
              {HEADLINE_WORDS.map((word, idx) => (
                <span
                  key={`${word}-${idx}`}
                  className="inline-block mr-[0.22em] animate-[fl-rise_0.9s_cubic-bezier(0.2,0.8,0.2,1)_both]"
                  style={{ animationDelay: `${idx * 85}ms` }}
                >
                  {word}
                </span>
              ))}
            </h1>
            <p className="text-[clamp(1.05rem,1.45vw,1.2rem)] leading-[1.62] text-[#3f4456] max-w-[46ch] mt-6! mb-8!">
              Design systems, user flows, interactive prototypes, and high-converting
              interfaces crafted so every screen feels effortless from day one.
            </p>
            <div className="flex flex-wrap items-center gap-4 sm:gap-6">
              <button
                type="button"
                className="btn bg-[#0d0d14]! text-white! hover:bg-[#1b1d28]! hover:shadow-[0_18px_34px_-10px_rgba(13,13,20,0.38)]!"
                onClick={onRequestQuote}
              >
                Start a design sprint
              </button>
              <a
                href="#uux-capabilities"
                className="text-[15px] font-semibold text-[#12131a] py-2 border-b-[1.5px] border-[#12131a]/30 hover:border-[#0d0d14] transition-colors whitespace-nowrap"
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById('uux-capabilities')?.scrollIntoView({
                    behavior: 'smooth',
                  });
                }}
              >
                Explore deliverables ↓
              </a>
            </div>
            <dl className="grid grid-cols-2 sm:grid-cols-3 gap-5 mt-11! pt-6 border-t border-[#12131a]/15">
              <div>
                <dt className="text-[12.5px] font-medium text-[#454a5c] mb-1">Starting at</dt>
                <dd className="text-[1.4rem] font-bold tracking-[-0.025em] text-[#0d0d14] tabular-nums">
                  $950
                </dd>
              </div>
              <div>
                <dt className="text-[12.5px] font-medium text-[#454a5c] mb-1">Typical sprint</dt>
                <dd className="text-[1.4rem] font-bold tracking-[-0.025em] text-[#0d0d14] tabular-nums">
                  1–6 weeks
                </dd>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <dt className="text-[12.5px] font-medium text-[#454a5c] mb-1">Handover</dt>
                <dd className="text-[1.4rem] font-bold tracking-[-0.025em] text-[#0d0d14]">
                  Figma + tokens
                </dd>
              </div>
            </dl>
          </div>

          {/* Interactive Design System Playground */}
          <div className="[perspective:1400px]">
            <div
              ref={playgroundRef}
              className="rounded-[26px] bg-[#0d0e15] text-[#f4f5fa] border border-white/10 p-6 sm:p-7 shadow-[0_44px_86px_-24px_rgba(13,13,20,0.44),inset_0_1px_0_rgba(255,255,255,0.14)] flex flex-col gap-5 will-change-transform"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="text-[13px] font-medium text-[#a3a7b8]">
                  Live design system preview
                </span>
                <span className="text-[12px] font-semibold text-[#f4f5fa] tabular-nums">
                  {activeSwatch.label} · {activeRadius.label} ·{' '}
                  {density === 'airy' ? 'Airy' : 'Compact'}
                </span>
              </div>

              {/* Miniature Live-Themed Product Surface */}
              <div
                className={`bg-[#f7f7fb] text-[#0d0d14] flex flex-col transition-all duration-300 ${innerPad}`}
                style={{ borderRadius: `${activeRadius.px}px` }}
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="w-7 h-7 block transition-all duration-300 shrink-0"
                      style={{
                        borderRadius: `${Math.max(6, activeRadius.px - 6)}px`,
                        background: activeSwatch.gradient,
                      }}
                    />
                    <div className="leading-tight">
                      <div className="text-[12.5px] font-bold">Checkout Flow</div>
                      <div className="text-[11px] text-[#5c6175]">US entity workspace</div>
                    </div>
                  </div>
                  <span
                    className="text-[11px] font-bold px-2.5 py-1 transition-all duration-300 whitespace-nowrap"
                    style={{
                      borderRadius: `${Math.max(6, activeRadius.px - 6)}px`,
                      background: activeSwatch.gradient,
                    }}
                  >
                    Active token
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2.5">
                  {[
                    { k: 'Bounce', v: '−28%' },
                    { k: 'Task time', v: '18s' },
                    { k: 'Completion', v: '94%' },
                  ].map((item, idx) => (
                    <div
                      key={item.k}
                      className={`border border-[#12131a]/8 flex flex-col justify-between p-2.5 transition-all duration-300 ${tileHeight}`}
                      style={{
                        borderRadius: `${Math.max(6, activeRadius.px - 4)}px`,
                        background: idx === 2 ? activeSwatch.accentSoft : '#ffffff',
                      }}
                    >
                      <span className="text-[10.5px] font-medium text-[#5c6175]">
                        {item.k}
                      </span>
                      <span className="text-[13px] font-bold tabular-nums text-[#0d0d14]">
                        {item.v}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between gap-3 pt-1">
                  <div className="flex items-center gap-1.5 flex-1">
                    <span
                      className="h-2 flex-[3] rounded-full transition-all duration-300"
                      style={{ background: activeSwatch.swatch }}
                    />
                    <span className="h-2 flex-[2] rounded-full bg-[#e4e6ef]" />
                    <span className="h-2 flex-[1] rounded-full bg-[#e4e6ef]" />
                  </div>
                  <button
                    type="button"
                    onClick={onRequestQuote}
                    className="border-0 bg-[#0d0d14] text-white text-[11.5px] font-semibold px-3.5 py-2 cursor-pointer transition-all duration-300 whitespace-nowrap"
                    style={{ borderRadius: `${Math.max(6, activeRadius.px - 4)}px` }}
                  >
                    Continue
                  </button>
                </div>
              </div>

              {/* Interactive Controls */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-1">
                <div>
                  <div className="text-[11px] font-semibold text-[#a3a7b8] mb-2">
                    Surface tone
                  </div>
                  <div className="flex items-center gap-2">
                    {SWATCH_THEMES.map((s) => {
                      const active = s.id === swatchId;
                      return (
                        <button
                          key={s.id}
                          type="button"
                          aria-label={`Use ${s.label} palette`}
                          aria-pressed={active}
                          onClick={() => setSwatchId(s.id)}
                          className={`w-7 h-7 rounded-full border-2 cursor-pointer transition-transform ${
                            active
                              ? 'border-white scale-110'
                              : 'border-white/20 hover:scale-105'
                          }`}
                          style={{ background: s.swatch }}
                        />
                      );
                    })}
                  </div>
                </div>

                <div>
                  <div className="text-[11px] font-semibold text-[#a3a7b8] mb-2">
                    Corner radius
                  </div>
                  <div className="grid grid-cols-3 gap-1 p-1 rounded-[10px] bg-white/[0.07]">
                    {RADIUS_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={radiusKey === opt.id}
                        onClick={() => setRadiusKey(opt.id)}
                        className={`border-0 text-[11.5px] font-semibold py-1.5 rounded-[7px] cursor-pointer transition-colors ${
                          radiusKey === opt.id
                            ? 'bg-white text-[#0d0d14]'
                            : 'bg-transparent text-[#b7bac9] hover:text-white'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-[11px] font-semibold text-[#a3a7b8] mb-2">
                    Spacing
                  </div>
                  <div className="grid grid-cols-2 gap-1 p-1 rounded-[10px] bg-white/[0.07]">
                    {(['compact', 'airy'] as DensityKey[]).map((d) => (
                      <button
                        key={d}
                        type="button"
                        aria-pressed={density === d}
                        onClick={() => setDensity(d)}
                        className={`border-0 text-[11.5px] font-semibold py-1.5 rounded-[7px] cursor-pointer capitalize transition-colors ${
                          density === d
                            ? 'bg-white text-[#0d0d14]'
                            : 'bg-transparent text-[#b7bac9] hover:text-white'
                        }`}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Kinetic Marquee (Reuses existing .marquee) */}
      <div className="marquee" aria-hidden="true">
        <div>
          <span>{MARQUEE_TEXT}</span>
          <span>{MARQUEE_TEXT}</span>
        </div>
      </div>

      {/* 2. Process — Sticky Editorial Header + Vertical Chapters */}
      <section className="max-w-none! m-0! px-[5vw]! py-[96px]! max-sm:py-[68px]!">
        <div className="w-[min(1200px,100%)] mx-auto grid grid-cols-1 lg:grid-cols-[0.85fr_1.15fr] gap-12 lg:gap-16 items-start">
          <div className="uux-reveal lg:sticky lg:top-[116px]">
            <p className="text-[13px] font-semibold text-[#ffc9ba] mb-3.5!">
              Process &amp; Craft
            </p>
            <h2 className="text-[clamp(2.1rem,4vw,3.35rem)]! leading-[1.04]! tracking-[-0.032em]! text-white mb-5!">
              How we design products people actually keep
            </h2>
            <p className="text-[16.5px] leading-[1.65] text-[#b7bac9] max-w-[40ch]">
              Every project moves from structure to visual polish to dev-ready tokens—so
              engineering never has to guess spacing, states, or mobile behavior.
            </p>
          </div>

          <div className="uux-steps border-t border-white/15">
            {PROCESS_STEPS.map((step) => (
              <article
                key={step.num}
                className="uux-step py-8 border-b border-white/15 grid grid-cols-1 sm:grid-cols-[84px_1fr] gap-4 sm:gap-6 items-start"
              >
                <div className="flex sm:flex-col items-center sm:items-start gap-3">
                  <span
                    className={`inline-block w-11 h-1.5 rounded-full ${step.tone}`}
                    aria-hidden="true"
                  />
                  <span className="text-[13px] font-bold text-white tabular-nums">
                    {step.num} · <span className="font-medium text-[#a3a7b8]">{step.duration}</span>
                  </span>
                </div>
                <div>
                  <h3 className="text-[1.45rem] font-bold tracking-[-0.025em] text-white mb-2.5!">
                    {step.title}
                  </h3>
                  <p className="text-[15.5px] leading-[1.68] text-[#c5c8d6] mb-3!">
                    {step.text}
                  </p>
                  <p className="text-[13px] font-medium text-[#a3a7b8]">{step.outputs}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Interactive Before / After UX Transformation */}
      <section className="max-w-none! m-0! px-[5vw]! py-[88px]! max-sm:py-[64px]! border-t border-white/10">
        <div className="w-[min(1200px,100%)] mx-auto grid grid-cols-1 lg:grid-cols-[1.08fr_0.92fr] gap-12 lg:gap-14 items-center">
          <div className="uux-reveal">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
              <span className="text-[13px] font-semibold text-[#aef2d6]">
                Interactive comparison
              </span>
              <div
                className="inline-grid grid-cols-2 gap-1 p-1 rounded-full bg-white/[0.08]"
                role="tablist"
                aria-label="UX comparison toggle"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={comparison === 'before'}
                  onClick={() => setComparison('before')}
                  className={`border-0 px-4 py-2 rounded-full text-[13px] font-semibold cursor-pointer transition-all ${
                    comparison === 'before'
                      ? 'bg-white text-[#0d0d14]'
                      : 'bg-transparent text-[#b7bac9] hover:text-white'
                  }`}
                >
                  Before
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={comparison === 'after'}
                  onClick={() => setComparison('after')}
                  className={`border-0 px-4 py-2 rounded-full text-[13px] font-semibold cursor-pointer transition-all ${
                    comparison === 'after'
                      ? 'peach text-[#0d0d14]'
                      : 'bg-transparent text-[#b7bac9] hover:text-white'
                  }`}
                >
                  After redesign
                </button>
              </div>
            </div>

            <div className="rounded-[28px] bg-[#10121a] border border-white/12 p-6 sm:p-8 shadow-[0_32px_70px_-28px_rgba(0,0,0,0.7)]">
              {comparison === 'before' ? (
                <div className="rounded-[18px] bg-[#ebecf2] text-[#222430] p-5 flex flex-col gap-3">
                  <div className="flex flex-wrap gap-1.5 text-[10.5px] font-semibold text-[#5b5e70]">
                    <span className="bg-[#dadce6] px-2 py-0.5 rounded">STEP 1 OF 7</span>
                    <span className="bg-[#dadce6] px-2 py-0.5 rounded">REQUIRED</span>
                    <span className="bg-[#dadce6] px-2 py-0.5 rounded">FORM V2</span>
                    <span className="bg-[#dadce6] px-2 py-0.5 rounded">VERIFY</span>
                  </div>
                  <div className="text-[14px] font-bold">
                    Complete all mandatory organization &amp; billing records below
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {[
                      'Legal name*',
                      'DBA alias*',
                      'Alt phone*',
                      'Fax / Ext',
                      'Billing code*',
                      'Ref ID*',
                    ].map((label) => (
                      <div
                        key={label}
                        className="bg-white border border-[#c8cbd8] rounded px-2.5 py-2 text-[11px] text-[#6d7185]"
                      >
                        {label}
                      </div>
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-2 pt-2">
                    <span className="px-3 py-1.5 rounded bg-[#c8cbd8] text-[11px] font-semibold">
                      Save Draft
                    </span>
                    <span className="px-3 py-1.5 rounded bg-[#c8cbd8] text-[11px] font-semibold">
                      Reset Form
                    </span>
                    <span className="px-3 py-1.5 rounded bg-[#424557] text-white text-[11px] font-semibold">
                      Submit &amp; Continue
                    </span>
                    <span className="px-3 py-1.5 rounded border border-[#a9adc0] text-[11px] font-semibold">
                      Skip
                    </span>
                  </div>
                </div>
              ) : (
                <div className="rounded-[20px] bg-white text-[#0d0d14] p-6 flex flex-col gap-5">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-[12px] font-medium text-[#666b80] mb-1">
                        Step 1 of 2 · Company details
                      </p>
                      <div className="text-[18px] font-bold tracking-[-0.02em]">
                        Name your US company
                      </div>
                    </div>
                    <span className="mint px-3 py-1.5 rounded-full text-[12px] font-bold text-[#0d0d14]">
                      50% faster
                    </span>
                  </div>
                  <div className="rounded-[14px] border border-[#12131a]/15 bg-[#f7f7fb] px-4 py-3.5 text-[14px] text-[#0d0d14] font-medium">
                    Northstar Studio LLC
                  </div>
                  <div className="flex items-center justify-between gap-4 pt-1">
                    <span className="text-[12.5px] text-[#666b80]">
                      We check name availability automatically.
                    </span>
                    <button
                      type="button"
                      onClick={onRequestQuote}
                      className="border-0 rounded-full bg-[#0d0d14] text-white px-5 py-2.5 text-[13px] font-semibold cursor-pointer hover:bg-[#1f2130] transition-colors whitespace-nowrap"
                    >
                      Continue →
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="uux-reveal">
            <p className="text-[13px] font-semibold text-[#fbe0ac] mb-3.5!">
              Clarity drives conversion
            </p>
            <h2 className="text-[clamp(2rem,3.6vw,2.95rem)]! leading-[1.06]! tracking-[-0.03em]! text-white mb-5!">
              Less clutter, faster decisions
            </h2>
            <p className="text-[16px] leading-[1.7] text-[#b7bac9] max-w-[48ch] mb-7!">
              Most products lose users to crowded forms, competing buttons, and unclear
              hierarchy—not missing features. We trim every flow down to one obvious next
              step.
            </p>
            <ul className="list-none p-0 m-0 flex flex-col gap-3.5 text-[15px] text-[#e6e8f2]">
              {[
                'One primary action per viewport with measured contrast',
                'Progressive disclosure keeps advanced options out of the way',
                'Mobile-first spacing tested at real thumb reach',
              ].map((line) => (
                <li key={line} className="flex items-start gap-3">
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                    fill="none"
                    className="mt-1 text-[#aef2d6] shrink-0"
                    aria-hidden="true"
                  >
                    <path
                      d="M3.5 8.5L6.5 11.5L12.5 5"
                      stroke="currentColor"
                      strokeWidth="1.9"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  <span>{line}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 4. Asymmetric Pastel-Capped Capabilities Bento (Reuses .wad-spotlight) */}
      <section
        id="uux-capabilities"
        className="max-w-none! m-0! px-[5vw]! py-[96px]! max-sm:py-[68px]! border-t border-white/10"
      >
        <div className="w-[min(1200px,100%)] mx-auto">
          <div className="uux-reveal grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-end mb-12">
            <h2 className="text-[clamp(2.1rem,4vw,3.35rem)]! leading-[1.04]! tracking-[-0.032em]! text-white m-0!">
              What we design
            </h2>
            <p className="text-[16.5px] leading-[1.65] text-[#b7bac9] max-w-[52ch]">
              From a focused UX audit to an entire multi-platform design system, every
              deliverable ships cleanly in Figma ready for your engineers or ours.
            </p>
          </div>

          <div className="uux-cap-grid grid grid-cols-1 lg:grid-cols-12 gap-5">
            {CAPABILITIES.map((cap) => (
              <article
                key={cap.index}
                onPointerMove={handleCardPointerMove}
                className={`wad-spotlight uux-cap-card rounded-[26px] flex flex-col hover:-translate-y-1 ${cap.span}`}
              >
                <div className={`${cap.tone} px-7 py-6 flex items-baseline justify-between gap-4 text-[#0d0d14]`}>
                  <span className="text-[clamp(2.2rem,3.6vw,3rem)] font-bold leading-[0.9] tracking-[-0.04em] tabular-nums">
                    {cap.index}
                  </span>
                  <span className="text-[13.5px] font-bold text-[#2b2e3d] text-right">
                    {cap.kicker}
                  </span>
                </div>
                <div className="p-7 flex-1 flex flex-col gap-3.5">
                  <h3 className="text-[clamp(1.35rem,2.1vw,1.75rem)] font-bold tracking-[-0.025em] leading-[1.15] text-white">
                    {cap.title}
                  </h3>
                  <p className="text-[15.5px] leading-[1.68] text-[#c5c8d6] flex-1">
                    {cap.body}
                  </p>
                  <div className="mt-2 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
                    <span className="text-[12.5px] text-[#a3a7b8]">{cap.meta}</span>
                    <button
                      type="button"
                      onClick={onRequestQuote}
                      className="border-0 bg-transparent p-0 pb-1 text-[14px] font-semibold text-white border-b border-white/30 hover:text-[#ffc9ba] hover:border-[#ffc9ba] cursor-pointer transition-colors"
                    >
                      Scope this →
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 5. Design Packages — Dark Obsidian Trio w/ Featured Peach Card */}
      <section className="max-w-none! m-0! px-[5vw]! py-[92px]! max-sm:py-[64px]! border-t border-white/10">
        <div className="w-[min(1200px,100%)] mx-auto">
          <div className="uux-reveal flex flex-wrap items-end justify-between gap-6 mb-12">
            <div>
              <p className="text-[13px] font-semibold text-[#d9d0ff] mb-3!">
                Transparent starting points
              </p>
              <h2 className="text-[clamp(2rem,3.8vw,3.1rem)]! leading-[1.05]! tracking-[-0.03em]! text-white m-0!">
                Pick a design engagement
              </h2>
            </div>
            <p className="text-[15px] text-[#a3a7b8] max-w-[38ch]">
              Pair any package with Web &amp; App Development for a single unified handoff.
            </p>
          </div>

          <div className="uux-pkg-grid grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch">
            {PACKAGES.map((pkg) => (
              <article
                key={pkg.id}
                onPointerMove={pkg.featured ? undefined : handleCardPointerMove}
                className={`uux-pkg-card rounded-[28px] p-7 sm:p-8 flex flex-col gap-5 ${
                  pkg.featured
                    ? 'peach text-[#0d0d14] shadow-[0_32px_70px_-24px_rgba(255,201,186,0.28)]'
                    : 'wad-spotlight text-[#f4f5fa]'
                }`}
              >
                <div className="flex items-center justify-between gap-3">
                  <span
                    className={`text-[14px] font-bold ${
                      pkg.featured ? 'text-[#2b2e3d]' : 'text-[#d7dae6]'
                    }`}
                  >
                    {pkg.name}
                  </span>
                  <span
                    className={`text-[12.5px] font-medium ${
                      pkg.featured ? 'text-[#454a5c]' : 'text-[#a3a7b8]'
                    }`}
                  >
                    {pkg.timing}
                  </span>
                </div>

                <div className="text-[clamp(2.3rem,3.6vw,3rem)] font-bold leading-none tracking-[-0.04em] tabular-nums">
                  {pkg.price}
                </div>

                <p
                  className={`text-[14.5px] leading-[1.6] ${
                    pkg.featured ? 'text-[#3f4456]' : 'text-[#b7bac9]'
                  }`}
                >
                  {pkg.summary}
                </p>

                <ul
                  className={`list-none p-0 m-0 pt-5 border-t flex flex-col gap-3 flex-1 text-[14px] ${
                    pkg.featured
                      ? 'border-[#12131a]/15 text-[#12131a]'
                      : 'border-white/10 text-[#e6e8f2]'
                  }`}
                >
                  {pkg.items.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <svg
                        width="15"
                        height="15"
                        viewBox="0 0 16 16"
                        fill="none"
                        className={`mt-1 shrink-0 ${
                          pkg.featured ? 'text-[#0d0d14]' : 'text-[#aef2d6]'
                        }`}
                        aria-hidden="true"
                      >
                        <path
                          d="M3.5 8.5L6.5 11.5L12.5 5"
                          stroke="currentColor"
                          strokeWidth="1.9"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  onClick={onRequestQuote}
                  className={`btn w-full! text-center! mt-2 ${
                    pkg.featured
                      ? 'bg-[#0d0d14]! text-white! hover:bg-[#1b1d28]!'
                      : 'hover:shadow-[0_14px_30px_-6px_rgba(217,208,255,0.4)]!'
                  }`}
                >
                  {pkg.cta}
                </button>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Other IT Services (Reuses existing .wad-hover-list pastel wipe) */}
      <section className="max-w-none! m-0! px-[5vw]! pt-[88px]! pb-[24px]! border-t border-white/10">
        <div className="w-[min(1200px,100%)] mx-auto">
          <h2 className="uux-reveal text-[clamp(1.9rem,3.4vw,2.9rem)]! mb-8!">
            Other IT services
          </h2>
          <div className="wad-hover-list">
            {otherItServices.map((svc, idx) => {
              const theme = OTHER_THEMES[idx % OTHER_THEMES.length];
              return (
                <button
                  key={svc.label}
                  type="button"
                  className={theme}
                  onClick={() =>
                    svc.view === 'web-app-development'
                      ? onNavigate('web-app-development')
                      : onNavigate('services', 'it-services')
                  }
                >
                  <span>{svc.label}</span>
                  <small>{svc.description}</small>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <footer>
        <h2>Ready to sharpen your product?</h2>
        <button
          type="button"
          className="btn hover:shadow-[0_14px_30px_-6px_rgba(255,201,186,0.42)]!"
          onClick={onRequestQuote}
        >
          Start a design sprint
        </button>
        <div className="giant">Foundpier</div>
      </footer>
    </div>
  );
};

export default UiUxDesignPage;
