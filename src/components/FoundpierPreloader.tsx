import React, { useCallback, useEffect, useRef, useState } from 'react';

const TOTAL_MS = 1850;
const SETTLE_MS = 100;
const EXIT_MS = 680;

const TAGLINE_WORDS = ['Form,', 'bank', '&', 'build', 'without', 'borders.'];

interface PreloaderCard {
  num: string;
  label: string;
  sub: string;
  bgClass: string;
  glyph: React.ReactNode;
}

const PRELOADER_CARDS: PreloaderCard[] = [
  {
    num: '01',
    label: 'US LLC & Corp',
    sub: 'From $348 · 1–3 days',
    bgClass: 'bg-[linear-gradient(155deg,#10234d_0%,#1d4ed8_55%,#3b82f6_100%)]',
    glyph: (
      <svg
        className="pointer-events-none absolute -right-3 top-1/2 h-auto w-[110%] -translate-y-1/2 opacity-25"
        viewBox="0 0 120 120"
        fill="none"
      >
        <circle cx="60" cy="60" r="46" stroke="white" strokeWidth="1.5" />
        <circle cx="60" cy="60" r="26" stroke="white" strokeWidth="1.5" />
      </svg>
    ),
  },
  {
    num: '02',
    label: 'US Banking',
    sub: 'From $129 · Global',
    bgClass: 'bg-[linear-gradient(155deg,#0f172a_0%,#1e293b_52%,#ff8b3d_140%)]',
    glyph: (
      <svg
        className="pointer-events-none absolute -right-3 top-1/2 h-auto w-[110%] -translate-y-1/2 opacity-25"
        viewBox="0 0 120 120"
        fill="none"
      >
        <rect x="18" y="34" width="84" height="52" rx="10" stroke="white" strokeWidth="1.5" />
        <line x1="18" y1="52" x2="102" y2="52" stroke="white" strokeWidth="1.5" />
      </svg>
    ),
  },
  {
    num: '03',
    label: 'Web & App Dev',
    sub: 'Bespoke · Shopify Plus',
    bgClass: 'bg-[linear-gradient(155deg,#172554_0%,#3b82f6_65%,#60a5fa_120%)]',
    glyph: (
      <svg
        className="pointer-events-none absolute -right-3 top-1/2 h-auto w-[110%] -translate-y-1/2 opacity-25"
        viewBox="0 0 120 120"
        fill="none"
      >
        <path
          d="M20 82L48 54L68 72L100 36"
          stroke="white"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <circle cx="100" cy="36" r="5" fill="white" />
      </svg>
    ),
  },
  {
    num: '04',
    label: 'AI & Automation',
    sub: 'Workflows · Agents',
    bgClass: 'bg-[linear-gradient(155deg,#1e1b24_0%,#2b1c18_45%,#ff8b3d_100%)]',
    glyph: (
      <svg
        className="pointer-events-none absolute -right-3 top-1/2 h-auto w-[110%] -translate-y-1/2 opacity-25"
        viewBox="0 0 120 120"
        fill="none"
      >
        <polygon points="60,16 102,40 102,80 60,104 18,80 18,40" stroke="white" strokeWidth="1.5" />
        <circle cx="60" cy="60" r="10" fill="white" />
      </svg>
    ),
  },
  {
    num: '05',
    label: 'Cloud & DevOps',
    sub: 'AWS · Edge · CI/CD',
    bgClass: 'bg-[linear-gradient(155deg,#060c1a_0%,#1e3a8a_60%,#93c5fd_135%)]',
    glyph: (
      <svg
        className="pointer-events-none absolute -right-3 top-1/2 h-auto w-[110%] -translate-y-1/2 opacity-25"
        viewBox="0 0 120 120"
        fill="none"
      >
        <ellipse cx="60" cy="40" rx="38" ry="14" stroke="white" strokeWidth="1.5" />
        <path d="M22 40v40c0 8 17 14 38 14s38-6 38-14V40" stroke="white" strokeWidth="1.5" />
      </svg>
    ),
  },
  {
    num: '06',
    label: 'Security',
    sub: 'Audits · 24/7 Support',
    bgClass: 'bg-[linear-gradient(155deg,#121117_0%,#334155_58%,#fb923c_135%)]',
    glyph: (
      <svg
        className="pointer-events-none absolute -right-3 top-1/2 h-auto w-[110%] -translate-y-1/2 opacity-25"
        viewBox="0 0 120 120"
        fill="none"
      >
        <path
          d="M60 18l34 14v28c0 22-14 36-34 44-20-8-34-22-34-44V32l34-14z"
          stroke="white"
          strokeWidth="1.5"
        />
      </svg>
    ),
  },
];

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const easeOutExpo = (t: number) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));
const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

export interface FoundpierPreloaderProps {
  /** Signals when the underlying app/auth state is ready for the curtains to part. */
  ready?: boolean;
  /** When true (e.g. used as a React Suspense fallback), stays visible until unmounted by React. */
  hold?: boolean;
}

export const FoundpierPreloader: React.FC<FoundpierPreloaderProps> = ({
  ready = true,
  hold = false,
}) => {
  const [mounted, setMounted] = useState(true);
  const [exiting, setExiting] = useState(false);

  const barRef = useRef<HTMLElement | null>(null);
  const statusRef = useRef<HTMLSpanElement | null>(null);
  const taglineRef = useRef<HTMLDivElement | null>(null);
  const brandRef = useRef<HTMLDivElement | null>(null);
  const wordRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const rafRef = useRef<number | null>(null);
  const settleTimerRef = useRef<number | null>(null);
  const exitTimerRef = useRef<number | null>(null);
  const exitingRef = useRef(false);
  const readyRef = useRef(ready);
  const timelineDoneRef = useRef(false);

  useEffect(() => {
    readyRef.current = ready;
  }, [ready]);

  const triggerExit = useCallback(() => {
    if (hold || exitingRef.current || !readyRef.current) return;
    exitingRef.current = true;
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (settleTimerRef.current !== null) {
      window.clearTimeout(settleTimerRef.current);
      settleTimerRef.current = null;
    }
    if (barRef.current) {
      barRef.current.style.width = '100%';
    }
    if (statusRef.current) {
      statusRef.current.textContent = 'Ready';
    }
    setExiting(true);
    exitTimerRef.current = window.setTimeout(() => {
      setMounted(false);
    }, EXIT_MS);
  }, [hold]);

  // If the animation already finished while waiting for auth/app readiness, exit the moment it becomes ready.
  useEffect(() => {
    if (!hold && ready && timelineDoneRef.current && !exitingRef.current) {
      settleTimerRef.current = window.setTimeout(() => {
        triggerExit();
      }, SETTLE_MS);
    }
  }, [hold, ready, triggerExit]);

  useEffect(() => {
    if (!mounted) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      if (taglineRef.current) taglineRef.current.style.opacity = '0';
      if (brandRef.current) {
        brandRef.current.style.opacity = '1';
        brandRef.current.style.transform = 'scale(1) translate3d(0, 0, 0)';
      }
      if (barRef.current) {
        barRef.current.style.width = readyRef.current ? '100%' : '82%';
      }
      if (statusRef.current) {
        statusRef.current.textContent = readyRef.current ? 'Ready' : 'Preparing';
      }
      timelineDoneRef.current = true;
      if (!hold && readyRef.current) {
        settleTimerRef.current = window.setTimeout(() => {
          triggerExit();
        }, 180);
      }
      return () => {
        if (settleTimerRef.current !== null) window.clearTimeout(settleTimerRef.current);
        if (exitTimerRef.current !== null) window.clearTimeout(exitTimerRef.current);
      };
    }

    const start = performance.now();
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const radiusX = Math.min(vw * 0.36, 400);
    const radiusY = Math.min(vh * 0.25, 190);
    const n = PRELOADER_CARDS.length;
    let lastStatus = '';

    const tick = (now: number) => {
      const rawT = clamp((now - start) / TOTAL_MS);
      const t = rawT;

      if (barRef.current) {
        const barProgress =
          !hold && readyRef.current ? easeInOutCubic(t) : Math.min(0.92, easeInOutCubic(t));
        barRef.current.style.width = `${(barProgress * 100).toFixed(1)}%`;
      }

      // 1. Tagline word-by-word masked reveal
      const tagOut = easeInOutCubic(clamp((t - 0.62) / 0.16));
      if (taglineRef.current) {
        taglineRef.current.style.opacity = String(1 - tagOut);
      }
      wordRefs.current.forEach((el, i) => {
        if (!el) return;
        const inStart = 0.04 + i * 0.04;
        const inP = easeOutExpo(clamp((t - inStart) / 0.16));
        const y = (1 - inP) * 115 - tagOut * 115;
        el.style.transform = `translate3d(0, ${y.toFixed(1)}%, 0)`;
        el.style.opacity = (inP * (1 - tagOut)).toFixed(3);
      });

      // 2. Portrait cards moving along curved fan arc -> converging into stack
      cardRefs.current.forEach((card, i) => {
        if (!card) return;
        const norm = i / (n - 1);
        const enterStart = 0.14 + i * 0.045;
        const enterP = easeOutExpo(clamp((t - enterStart) / 0.3));
        const gatherP = easeInOutCubic(clamp((t - 0.6) / 0.28));

        const angle = (-1.15 + norm * 2.3) * (Math.PI / 3);
        const fanX = Math.sin(angle) * radiusX * 1.15;
        const fanY = (1 - Math.cos(angle)) * radiusY * 1.45 - radiusY * 0.45 + 18;
        const fanRot = (norm - 0.5) * 26;

        const stackX = (norm - 0.5) * 24;
        const stackY = (norm - 0.5) * 10;
        const stackRot = (norm - 0.5) * 12;

        const x = fanX + (stackX - fanX) * gatherP;
        const y = (1 - enterP) * (vh * 0.42) + fanY + (stackY - fanY) * gatherP;
        const rot = fanRot + (stackRot - fanRot) * gatherP;
        const scale = (0.72 + 0.28 * enterP) * (1 - 0.26 * gatherP);
        const op = enterP * (1 - Math.max(0, (t - 0.8) / 0.16));

        card.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
        card.style.opacity = op.toFixed(3);
      });

      // 3. Brand logo lockup reveal
      if (brandRef.current) {
        const brandIn = easeOutExpo(clamp((t - 0.54) / 0.24));
        const brandScale = 0.82 + 0.18 * brandIn;
        const brandY = (1 - brandIn) * 18;
        brandRef.current.style.opacity = brandIn.toFixed(3);
        brandRef.current.style.transform = `scale(${brandScale.toFixed(3)}) translate3d(0, ${brandY.toFixed(1)}px, 0)`;
      }

      const nextStatus =
        t < 0.35
          ? 'Setting the stage'
          : t < 0.68
            ? 'Curating services'
            : hold || !readyRef.current
              ? 'Preparing workspace'
              : 'Ready';
      if (nextStatus !== lastStatus && statusRef.current) {
        lastStatus = nextStatus;
        statusRef.current.textContent = nextStatus;
      }

      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
        timelineDoneRef.current = true;
        if (!hold && readyRef.current) {
          settleTimerRef.current = window.setTimeout(() => {
            triggerExit();
          }, SETTLE_MS);
        }
      }
    };

    rafRef.current = requestAnimationFrame(tick);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') triggerExit();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      if (settleTimerRef.current !== null) window.clearTimeout(settleTimerRef.current);
      if (exitTimerRef.current !== null) window.clearTimeout(exitTimerRef.current);
    };
  }, [hold, mounted, triggerExit]);

  if (!mounted) return null;

  const panelBgClass =
    'bg-[#f4f5f9] bg-[radial-gradient(ellipse_90%_120%_at_18%_15%,rgba(59,130,246,0.12),transparent_62%),radial-gradient(ellipse_80%_120%_at_84%_85%,rgba(255,139,61,0.10),transparent_62%)]';

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading Foundpier"
      onClick={!hold && ready ? triggerExit : undefined}
      className={`fixed inset-0 z-[9999] grid place-items-center overflow-hidden font-['DM_Sans',-apple-system,BlinkMacSystemFont,'Segoe_UI',sans-serif] text-[#0b1120] ${
        exiting
          ? 'pointer-events-none'
          : !hold && ready
            ? 'pointer-events-auto cursor-pointer'
            : 'pointer-events-auto'
      }`}
    >
      {/* Split Dual Curtain Backdrop */}
      <div className="pointer-events-none absolute inset-0 z-0" aria-hidden="true">
        <div
          className={`absolute left-0 right-0 top-0 h-[50.5%] will-change-transform transition-transform duration-[680ms] ease-[cubic-bezier(.76,0,.24,1)] ${panelBgClass} ${
            exiting ? '-translate-y-[102%]' : 'translate-y-0'
          }`}
        />
        <div
          className={`absolute bottom-0 left-0 right-0 h-[50.5%] will-change-transform transition-transform duration-[680ms] ease-[cubic-bezier(.76,0,.24,1)] ${panelBgClass} ${
            exiting ? 'translate-y-[102%]' : 'translate-y-0'
          }`}
        />
      </div>

      {/* Ambient Chrome Frame */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-[clamp(18px,3.2vw,34px)] z-[4] flex flex-col justify-between transition-opacity duration-300 ease-out ${
          exiting ? 'opacity-0' : 'opacity-100'
        }`}
      >
        <div className="flex items-center justify-between text-[12.5px] font-semibold uppercase tracking-[0.04em] text-[#0b1120]/62">
          <span>Foundpier</span>
          <span />
        </div>
        <div className="flex items-center justify-between text-[12.5px] font-semibold uppercase tracking-[0.04em] text-[#0b1120]/62">
          <span ref={statusRef}>Initializing</span>
          <div className="relative h-[2px] w-[clamp(100px,16vw,180px)] overflow-hidden rounded-full bg-[#0b1120]/14">
            <i
              ref={barRef}
              className="absolute inset-y-0 left-0 w-0 bg-[linear-gradient(90deg,#3b82f6,#ff8b3d)]"
            />
          </div>
        </div>
      </div>

      {/* Portrait Image Cards Layer */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[2] grid place-items-center [perspective:1200px]"
      >
        {PRELOADER_CARDS.map((card, i) => (
          <div
            key={card.num}
            ref={(el) => {
              cardRefs.current[i] = el;
            }}
            className={`absolute flex aspect-[3/4] w-[clamp(132px,14vw,196px)] flex-col justify-between overflow-hidden rounded-[18px] border border-[#060c1a]/10 p-3.5 text-white opacity-0 shadow-[0_24px_50px_rgba(6,12,26,0.16)] [backface-visibility:hidden] [transform:translate3d(0,0,0)_scale(0.6)] will-change-[transform,opacity] after:pointer-events-none after:absolute after:inset-0 after:bg-[linear-gradient(180deg,rgba(6,12,26,0.06)_0%,rgba(6,12,26,0.52)_100%)] after:content-[''] max-sm:w-[118px] max-sm:rounded-[14px] max-sm:p-2.5 ${card.bgClass}`}
          >
            <span className="relative z-[1] text-[11px] font-bold tracking-[0.08em] opacity-78">
              {card.num}
            </span>
            {card.glyph}
            <div className="relative z-[1]">
              <div className="text-[13.5px] font-semibold leading-[1.2] tracking-[-0.02em]">
                {card.label}
              </div>
              <div className="mt-0.5 text-[10.5px] opacity-76">{card.sub}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Center Tagline + Logo */}
      <div
        className={`relative z-[3] flex flex-col items-center gap-3.5 px-6 text-center transition-[opacity,transform] duration-[560ms] ease-[cubic-bezier(.76,0,.24,1)] ${
          exiting ? '-translate-y-3.5 scale-[0.94] opacity-0' : 'translate-y-0 scale-100 opacity-100'
        }`}
      >
        <div
          ref={taglineRef}
          className="inline-flex min-h-[1.3em] flex-wrap justify-center gap-x-[0.28em] rounded-full border border-[#0b1120]/[0.08] bg-white/[0.86] px-[22px] py-[10px] text-[clamp(1.25rem,2.6vw,2.1rem)] font-semibold leading-[1.15] tracking-[-0.03em] text-[#0b1120] shadow-[0_14px_36px_rgba(6,12,26,0.12)] backdrop-blur-[14px]"
        >
          {TAGLINE_WORDS.map((word, i) => (
            <span key={word} className="inline-block overflow-hidden pb-[3px]">
              <span
                ref={(el) => {
                  wordRefs.current[i] = el;
                }}
                className="inline-block opacity-0 [transform:translate3d(0,115%,0)] will-change-[transform,opacity]"
              >
                {word}
              </span>
            </span>
          ))}
        </div>

        <div
          ref={brandRef}
          className="inline-flex items-center gap-[clamp(10px,1.5vw,16px)] rounded-full border border-[#0b1120]/10 bg-white/[0.88] px-[22px] py-[10px] opacity-0 shadow-[0_18px_42px_rgba(6,12,26,0.14)] backdrop-blur-[14px] [transform:scale(0.82)_translate3d(0,16px,0)] will-change-[transform,opacity]"
        >
          <span className="grid h-[clamp(28px,3.2vw,40px)] w-[clamp(28px,3.2vw,40px)] place-items-center rounded-[12px] bg-[linear-gradient(135deg,#3b82f6,#ff8b3d)] text-[clamp(16px,1.9vw,22px)] font-bold text-white">
            ✱
          </span>
          <span className="text-[clamp(1.65rem,3.8vw,3rem)] font-bold leading-none tracking-[-0.045em] text-[#0b1120]">
            Foundpier
          </span>
        </div>
      </div>
    </div>
  );
};
