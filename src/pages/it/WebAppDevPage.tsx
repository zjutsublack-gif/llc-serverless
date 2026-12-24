import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { LandingViewId, MEGA_MENU_IT } from '../../data/landingContent';

gsap.registerPlugin(ScrollTrigger);

interface WebAppDevPageProps {
  onRequestQuote: () => void;
  onNavigate: (view: LandingViewId, anchor?: string) => void;
}

type ScopeKey = 'marketing' | 'saas' | 'mobile';
type TierKey = 'starter' | 'pro' | 'enterprise';
type PaletteTone = 'lilac' | 'mint' | 'peach' | 'sun';

interface ScopeAddon {
  id: string;
  label: string;
  priceDelta: number;
  weekDelta: number;
}

interface ScopePhase {
  name: string;
  span: number;
  tone: PaletteTone;
  detail: string;
}

interface ScopeSpec {
  id: ScopeKey;
  label: string;
  baseMinWeeks: number;
  baseMaxWeeks: number;
  basePrice: number;
  hasFromPrefix?: boolean;
  summary: string;
  deliverables: string[];
  addons: ScopeAddon[];
  phases: ScopePhase[];
}

const SCOPES: ScopeSpec[] = [
  {
    id: 'marketing',
    label: 'Marketing Site',
    baseMinWeeks: 2,
    baseMaxWeeks: 3,
    basePrice: 1200,
    summary:
      'Responsive multi-page website built for brand credibility, US bank account verification, and lead capture.',
    deliverables: [
      'Up to 5 custom responsive pages',
      'SEO structure & fast Core Web Vitals',
      'Contact/lead capture forms & analytics',
      'Custom domain, SSL & production deploy',
    ],
    addons: [
      { id: 'cms', label: 'Headless CMS', priceDelta: 450, weekDelta: 1 },
      { id: 'copy', label: 'Copywriting', priceDelta: 350, weekDelta: 1 },
      { id: 'booking', label: 'Booking / CRM', priceDelta: 400, weekDelta: 1 },
    ],
    phases: [
      {
        name: 'Discovery',
        span: 24,
        tone: 'sun',
        detail: 'Week 1: Sitemap, wireframes, visual direction, and copy outline.',
      },
      {
        name: 'UI & Frontend',
        span: 52,
        tone: 'lilac',
        detail: 'Weeks 1–2: Custom responsive pages, motion, and staging links.',
      },
      {
        name: 'Launch',
        span: 24,
        tone: 'mint',
        detail: 'Final QA, Core Web Vitals pass, domain/SSL deploy & handover.',
      },
    ],
  },
  {
    id: 'saas',
    label: 'SaaS MVP',
    baseMinWeeks: 4,
    baseMaxWeeks: 8,
    basePrice: 3800,
    hasFromPrefix: true,
    summary:
      'Full-stack web application with authentication, database architecture, subscription billing, and an admin view.',
    deliverables: [
      'User auth, roles & cloud database setup',
      'Stripe checkout, plans & invoice webhooks',
      'Responsive customer & admin dashboards',
      'Staging previews & full repo transfer',
    ],
    addons: [
      { id: 'sso', label: 'Team SSO / RBAC', priceDelta: 850, weekDelta: 1 },
      { id: 'api', label: 'Public API', priceDelta: 950, weekDelta: 2 },
      { id: 'emails', label: 'Lifecycle Emails', priceDelta: 400, weekDelta: 1 },
    ],
    phases: [
      {
        name: 'Specs',
        span: 18,
        tone: 'sun',
        detail: 'Architecture blueprint, database schema, and clickable user flows.',
      },
      {
        name: 'Frontend',
        span: 34,
        tone: 'lilac',
        detail: 'App shell, customer dashboard, onboarding & responsive states.',
      },
      {
        name: 'Backend',
        span: 32,
        tone: 'mint',
        detail: 'Auth, roles, Stripe billing webhooks, and API endpoints.',
      },
      {
        name: 'QA',
        span: 16,
        tone: 'peach',
        detail: 'End-to-end testing, production deploy, and full repo transfer.',
      },
    ],
  },
  {
    id: 'mobile',
    label: 'Mobile App',
    baseMinWeeks: 6,
    baseMaxWeeks: 12,
    basePrice: 5500,
    hasFromPrefix: true,
    summary:
      'Cross-platform iOS and Android product engineered with smooth navigation, API integration, and store readiness.',
    deliverables: [
      'iOS & Android shared native-feel build',
      'Push notifications & secure API sync',
      'Analytics, crash reporting & staging builds',
      'App Store & Play Store submission support',
    ],
    addons: [
      { id: 'offline', label: 'Offline Sync', priceDelta: 1100, weekDelta: 2 },
      { id: 'iap', label: 'In-App Billing', priceDelta: 750, weekDelta: 1 },
      { id: 'admin', label: 'Web Admin Panel', priceDelta: 1400, weekDelta: 2 },
    ],
    phases: [
      {
        name: 'UX',
        span: 18,
        tone: 'sun',
        detail: 'Screen flows, mobile-first wireframes, and interactive prototype.',
      },
      {
        name: 'App Build',
        span: 44,
        tone: 'lilac',
        detail: 'Cross-platform iOS & Android UI, gestures, and local state.',
      },
      {
        name: 'API & QA',
        span: 22,
        tone: 'mint',
        detail: 'Push notifications, secure sync, TestFlight & Play beta checks.',
      },
      {
        name: 'Stores',
        span: 16,
        tone: 'peach',
        detail: 'Screenshots, compliance review, and store submission support.',
      },
    ],
  },
];

interface BuildTier {
  id: TierKey;
  label: string;
  price: string;
  priceSuffix: string;
  scopeBadge: string;
  tagline: string;
  subtitle: string;
  timeline: string;
  productLabel: string;
  ctaLabel: string;
  features: string[];
}

const BUILD_TIERS: BuildTier[] = [
  {
    id: 'starter',
    label: 'Starter',
    price: '$1,200',
    priceSuffix: 'starting estimate',
    scopeBadge: 'fixed scope',
    tagline: 'For new brand launches.',
    subtitle: 'Marketing site ready for bank reviews.',
    timeline: '2–3 weeks',
    productLabel: 'Marketing Website',
    ctaLabel: 'Start Marketing Website',
    features: [
      'Up to 5 responsive pages',
      'Custom UI & mobile layout',
      'Contact form & basic SEO',
      'Domain, SSL & live deploy',
    ],
  },
  {
    id: 'pro',
    label: 'Pro',
    price: '$3,800',
    priceSuffix: 'starting estimate',
    scopeBadge: 'milestone billing',
    tagline: 'For growing SaaS & commerce.',
    subtitle: 'Full-stack web app built to take payments.',
    timeline: '4–8 weeks',
    productLabel: 'Full-Stack Web App / Shopify',
    ctaLabel: 'Start Pro Build',
    features: [
      'Auth, database & admin view',
      'Stripe checkout or Shopify setup',
      'Custom integrations & analytics',
      'Staging links & repo handover',
    ],
  },
  {
    id: 'enterprise',
    label: 'Enterprise',
    price: '$8,500',
    priceSuffix: 'custom quote',
    scopeBadge: 'dedicated squad',
    tagline: 'For multi-market platforms.',
    subtitle: 'Bespoke architecture, migrations & CRO.',
    timeline: '8–12+ weeks',
    productLabel: 'Custom Platform & Mobile',
    ctaLabel: 'Request Enterprise Scope',
    features: [
      'Web + mobile or Shopify Plus',
      'SEO-safe replatforming & ERP sync',
      'Security, speed & accessibility QA',
      'Ongoing retainer & CRO testing',
    ],
  },
];

const BUILD_TIMELINE: Array<{
  period: string;
  title: string;
  text: string;
  tone: PaletteTone;
}> = [
  {
    period: 'Week 1',
    title: 'Discovery & Wireframes',
    text: 'Lock sitemap, core flows, copy outline, and visual direction.',
    tone: 'lilac',
  },
  {
    period: 'Weeks 2–3',
    title: 'Frontend Build',
    text: 'Responsive pages, animations, and weekly staging preview links.',
    tone: 'mint',
  },
  {
    period: 'Weeks 4–6',
    title: 'Backend & Billing',
    text: 'Auth, database, Stripe checkout, and email notifications.',
    tone: 'peach',
  },
  {
    period: 'Launch',
    title: 'QA & Handover',
    text: 'Cross-device testing, domain/SSL deploy, and repo transfer.',
    tone: 'sun',
  },
];

const WEB_DEV_SERVICES: Array<{
  index: string;
  kicker: string;
  title: string;
  body: string;
  highlights: string[];
  tone: PaletteTone;
}> = [
  {
    index: '01',
    kicker: 'Custom Engineering',
    title: 'Bespoke website development',
    body: 'Templates are fine until you need the site to do something they weren’t made for, like taking bookings across forty venues or pulling live stock from your warehouse system. Bespoke web development means the site gets built around how your business actually runs, whether that’s a fully custom build, a headless CMS setup or a custom WordPress theme. Our developers write the front and back end in-house, so custom web development here doesn’t mean a pile of plugins nobody can maintain. And your team gets a site they can update without calling us every week.',
    highlights: ['Custom front & back end', 'Headless CMS & WordPress', 'Maintainable architecture'],
    tone: 'lilac',
  },
  {
    index: '02',
    kicker: 'Shopify & Plus',
    title: 'eCommerce development',
    body: 'Most of our eCommerce development happens on Shopify. It’s our go-to for brands that want a fast, secure shop their own team can run. For bigger catalogues, several markets or trade pricing, we work as a Shopify Plus agency. We also handle the fiddly parts that cause most launch-day problems: product data, delivery rules, payments and the link to your stock and CRM systems.',
    highlights: ['Shopify & Shopify Plus', 'Catalogues & multi-market', 'ERP, stock & CRM sync'],
    tone: 'mint',
  },
  {
    index: '03',
    kicker: 'SEO-Safe Moves',
    title: 'Replatforming and website migrations',
    body: 'Moving platform is when sites most often lose rankings, usually because old URLs don’t get mapped or content quietly goes missing. We map every URL, set up redirects, move your content and data across, then check it all again before the switch. Our SEO team is involved from week one, and as Optimizely partners we bring platform-specific experience to larger migrations. If you’re planning a rebuild, our guide to website redesign SEO covers what to watch out for.',
    highlights: ['Full URL & redirect mapping', 'SEO checks from week one', 'Optimizely migration support'],
    tone: 'peach',
  },
  {
    index: '04',
    kicker: 'Retainers & CRO',
    title: 'Ongoing optimisation and support',
    body: 'Most clients stay with us after launch on a monthly retainer. That covers updates, security, page speed and accessibility fixes, plus new features when you need them. Our CRO team runs A/B tests too, so changes are based on how people actually use the site rather than on guesswork. It also means someone who knows the build inside out is a message away when something breaks.',
    highlights: ['Speed, security & updates', 'CRO & A/B experimentation', 'Direct engineering access'],
    tone: 'sun',
  },
];

interface TechPartner {
  name: string;
  sub?: string;
  kind?: 'shopify' | 'wordpress' | 'stacked' | 'caps' | 'bold';
}

const TECH_PARTNERS: TechPartner[] = [
  { name: 'shopifyplus', kind: 'shopify' },
  { name: 'WordPress', kind: 'wordpress' },
  { name: 'Google', sub: 'Analytics', kind: 'stacked' },
  { name: 'aws', kind: 'bold' },
  { name: 'Shiji', kind: 'bold' },
  { name: 'zendesk', kind: 'bold' },
  { name: 'Microsoft', sub: 'Dynamics 365', kind: 'stacked' },
  { name: 'Bookatable', sub: 'by TheFork', kind: 'stacked' },
  { name: 'yotpo.', kind: 'bold' },
  { name: 'SEVENROOMS', kind: 'caps' },
  { name: 'klaviyo', kind: 'bold' },
  { name: 'Optimizely', kind: 'bold' },
  { name: 'Stripe', kind: 'bold' },
  { name: 'Vercel', kind: 'bold' },
  { name: 'HubSpot', kind: 'bold' },
  { name: 'Cloudflare', kind: 'bold' },
];

const OTHER_THEMES: PaletteTone[] = ['mint', 'peach', 'lilac', 'sun', 'mint'];
const HEADLINE_WORDS = ['Web', '&', 'App', 'Development'];
const MARQUEE_TEXT =
  'Marketing Sites • SaaS MVPs • Mobile Apps • Bespoke Builds • Shopify Plus • Migrations • CRO & Support • ';

function formatUsd(amount: number): string {
  return `$${amount.toLocaleString('en-US')}`;
}

export const WebAppDevPage: React.FC<WebAppDevPageProps> = ({
  onRequestQuote,
  onNavigate,
}) => {
  const pageRef = useRef<HTMLDivElement | null>(null);
  const previewSceneRef = useRef<HTMLDivElement | null>(null);
  const wireframeRef = useRef<HTMLDivElement | null>(null);

  const [selectedScope, setSelectedScope] = useState<ScopeKey>('marketing');
  const [selectedAddons, setSelectedAddons] = useState<Record<string, boolean>>({});
  const [activePhaseIdx, setActivePhaseIdx] = useState<number>(0);
  const [selectedTier, setSelectedTier] = useState<TierKey>('starter');

  const activeScope = SCOPES.find((s) => s.id === selectedScope) ?? SCOPES[0];
  const activeTier = BUILD_TIERS.find((t) => t.id === selectedTier) ?? BUILD_TIERS[0];
  const activePhase = activeScope.phases[activePhaseIdx] ?? activeScope.phases[0];

  const scopeEstimate = useMemo(() => {
    let price = activeScope.basePrice;
    let extraWeeks = 0;
    activeScope.addons.forEach((addon) => {
      if (selectedAddons[addon.id]) {
        price += addon.priceDelta;
        extraWeeks += addon.weekDelta;
      }
    });
    const minW = activeScope.baseMinWeeks + Math.floor(extraWeeks / 2);
    const maxW = activeScope.baseMaxWeeks + extraWeeks;
    return {
      priceLabel: `${activeScope.hasFromPrefix ? 'From ' : ''}${formatUsd(price)}`,
      timelineLabel: `${minW}–${maxW} weeks`,
      addonCount: activeScope.addons.filter((a) => selectedAddons[a.id]).length,
    };
  }, [activeScope, selectedAddons]);

  const handleSelectScope = useCallback((id: ScopeKey) => {
    setSelectedScope(id);
    setSelectedAddons({});
    setActivePhaseIdx(0);
  }, []);

  const toggleAddon = useCallback((id: string) => {
    setSelectedAddons((prev) => ({ ...prev, [id]: !prev[id] }));
  }, []);

  const otherItServices = MEGA_MENU_IT.filter(
    (item) => item.label !== 'Web & App Development'
  );

  // Subtle pure-white pointer spotlight glow on dark glass cards (matches Foundpier #faq)
  const handleCardPointerMove = useCallback((e: React.PointerEvent<HTMLElement>) => {
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    el.style.setProperty('--wad-x', `${x.toFixed(1)}%`);
    el.style.setProperty('--wad-y', `${y.toFixed(1)}%`);
  }, []);

  // Mouse-driven 3D tilt for the hero scope preview stage (matches homepage hero tilt)
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const onPointerMove = (e: PointerEvent) => {
      const scene = previewSceneRef.current;
      if (!scene) return;
      const mx = (e.clientX / window.innerWidth - 0.5) * 6;
      const my = (0.5 - e.clientY / window.innerHeight) * 4.5;
      scene.style.setProperty('--mx', `${mx.toFixed(2)}deg`);
      scene.style.setProperty('--my', `${my.toFixed(2)}deg`);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, []);

  // Self-contained GSAP ScrollTrigger choreography (runs cleanly after lazy mount)
  useEffect(() => {
    const root = pageRef.current;
    if (!root) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const ctx = gsap.context(() => {
      // 1) Hero scope preview sweeps upright smoothly on scroll
      const hero = root.querySelector<HTMLElement>('header.wad-hero');
      const previewScene = previewSceneRef.current;
      if (hero && previewScene) {
        gsap.fromTo(
          previewScene,
          { '--tilt-x': '5deg', '--tilt-y': '-5deg', '--preview-y': '0px', '--preview-scale': 0.99 } as gsap.TweenVars,
          {
            '--tilt-x': '0deg',
            '--tilt-y': '0deg',
            '--preview-y': '-18px',
            '--preview-scale': 1.02,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: hero,
              start: 'top top',
              end: 'bottom top',
              scrub: 0.65,
              invalidateOnRefresh: true,
            },
          } as gsap.TweenVars
        );
      }

      // 2) Section header reveals
      gsap.utils.toArray<HTMLElement>('.wad-reveal', root).forEach((el) => {
        gsap.fromTo(
          el,
          { y: 34, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.78,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 86%',
              once: true,
            },
          }
        );
      });

      // 3) Timeline cards stagger upward on scroll
      const timelineCards = gsap.utils.toArray<HTMLElement>('.wad-timeline-col', root);
      if (timelineCards.length > 0) {
        gsap.fromTo(
          timelineCards,
          { y: 40, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.72,
            stagger: 0.08,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: '.wad-timeline',
              start: 'top 84%',
              once: true,
            },
          }
        );
      }

      // 4) Service bento cards stagger in smoothly
      const serviceCards = gsap.utils.toArray<HTMLElement>('.wad-service-card', root);
      if (serviceCards.length > 0) {
        gsap.fromTo(
          serviceCards,
          { y: 42, opacity: 0, scale: 0.97 },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 0.74,
            stagger: 0.1,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: '.wad-service-grid',
              start: 'top 84%',
              once: true,
            },
          }
        );
      }

      // 5) Technology partner logos stagger gently
      const partnerItems = gsap.utils.toArray<HTMLElement>('.wad-partner-cell', root);
      if (partnerItems.length > 0) {
        gsap.fromTo(
          partnerItems,
          { y: 14, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.5,
            stagger: 0.03,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: '.wad-partners-grid',
              start: 'top 86%',
              once: true,
            },
          }
        );
      }

      // 6) Tier picker card rises gently
      const tierCard = root.querySelector<HTMLElement>('.wad-tier-shell');
      if (tierCard) {
        gsap.fromTo(
          tierCard,
          { y: 38, opacity: 0, scale: 0.98 },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 0.78,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: tierCard,
              start: 'top 86%',
              once: true,
            },
          }
        );
      }

      // 7) Wireframe mockup rises upright in 3D as you scroll into the UX section
      const wireframe = wireframeRef.current;
      if (wireframe) {
        gsap.fromTo(
          wireframe,
          { rotateX: 16, rotateY: 5, y: 38, scale: 0.93 },
          {
            rotateX: 0,
            rotateY: 0,
            y: 0,
            scale: 1,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: '.wad-ux-band',
              start: 'top 90%',
              end: 'center 52%',
              scrub: 0.65,
              invalidateOnRefresh: true,
            },
          }
        );
      }

      // 8) Other IT services hover-list rows subtle entrance
      const otherRows = gsap.utils.toArray<HTMLElement>('.wad-hover-list button', root);
      if (otherRows.length > 0) {
        gsap.fromTo(
          otherRows,
          { y: 18, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.55,
            stagger: 0.06,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: '.wad-hover-list',
              start: 'top 88%',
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

  return (
    <div ref={pageRef} className="page wad-page">
      {/* 1. Signature Business-Service Lilac Pastel Hero + Floating Obsidian Scope Card */}
      <header className="wad-hero lilac" data-light-bar="true">
        <div className="wad-hero-inner">
          <div className="wad-hero-copy">
            <p className="wad-eyebrow">
              <span>IT Services</span>
              <span aria-hidden="true">·</span>
              <span>Foundpier Engineering</span>
            </p>
            <h1 aria-label="Web & App Development">
              {HEADLINE_WORDS.map((word, idx) => (
                <span key={`${word}-${idx}`} style={{ '--w': idx } as React.CSSProperties}>
                  {word}
                </span>
              ))}
            </h1>
            <p className="wad-lead">
              Conversion-focused marketing sites, full-stack SaaS web apps, and mobile
              products engineered to launch cleanly alongside your US entity.
            </p>
            <div className="wad-hero-actions">
              <button type="button" className="btn wad-btn-dark" onClick={onRequestQuote}>
                Request a quote
              </button>
              <a
                href="#wad-services"
                className="wad-btn-ghost"
                onClick={(e) => {
                  e.preventDefault();
                  document.getElementById('wad-services')?.scrollIntoView({
                    behavior: 'smooth',
                  });
                }}
              >
                Explore capabilities ↓
              </a>
            </div>
            <dl className="wad-metrics">
              <div>
                <dt>Starting at</dt>
                <dd>$1,200</dd>
              </div>
              <div>
                <dt>Delivery</dt>
                <dd>2–12 weeks</dd>
              </div>
              <div>
                <dt>Ownership</dt>
                <dd>100% yours</dd>
              </div>
            </dl>
          </div>

          {/* Interactive 3D Floating Obsidian Scope Preview */}
          <div className="wad-stage">
            <div ref={previewSceneRef} className="wad-preview-scene">
              <aside className="wad-preview" aria-label="Interactive scope preview">
                <div className="wad-preview-head">
                  <span className="wad-preview-title">Interactive scope preview</span>
                  <span key={scopeEstimate.priceLabel} className="wad-preview-price">
                    {scopeEstimate.priceLabel}
                  </span>
                </div>

                <div className="wad-tabs" role="tablist" aria-label="Project scope options">
                  {SCOPES.map((scope) => {
                    const isActive = scope.id === selectedScope;
                    return (
                      <button
                        key={scope.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        className={`wad-tab${isActive ? ' is-active' : ''}`}
                        onClick={() => handleSelectScope(scope.id)}
                      >
                        {scope.label}
                      </button>
                    );
                  })}
                </div>

                <div key={activeScope.id} className="wad-preview-body" role="tabpanel">
                  <p className="wad-scope-meta">
                    <span>{activeScope.label}</span>
                    <span aria-hidden="true">·</span>
                    <span>{scopeEstimate.timelineLabel}</span>
                    {scopeEstimate.addonCount > 0 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>+{scopeEstimate.addonCount} add-on{scopeEstimate.addonCount > 1 ? 's' : ''}</span>
                      </>
                    )}
                  </p>
                  <p className="wad-scope-summary">{activeScope.summary}</p>

                  <ul className="wad-deliverables">
                    {activeScope.deliverables.map((item) => (
                      <li key={item}>
                        <svg
                          width="15"
                          height="15"
                          viewBox="0 0 16 16"
                          fill="none"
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

                  <div className="wad-addon-group">
                    <span className="wad-addon-label">Optional add-ons</span>
                    <div className="wad-addon-row">
                      {activeScope.addons.map((addon) => {
                        const on = Boolean(selectedAddons[addon.id]);
                        return (
                          <button
                            key={addon.id}
                            type="button"
                            aria-pressed={on}
                            className={`wad-addon-btn${on ? ' is-on' : ''}`}
                            onClick={() => toggleAddon(addon.id)}
                          >
                            <span>{on ? '✓' : '+'} {addon.label}</span>
                            <small>+${addon.priceDelta}</small>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="wad-phase-strip" role="group" aria-label="Build phases">
                    {activeScope.phases.map((phase, idx) => (
                      <button
                        key={phase.name}
                        type="button"
                        aria-pressed={idx === activePhaseIdx}
                        className={`wad-phase-bar ${phase.tone}${idx === activePhaseIdx ? ' is-selected' : ''}`}
                        style={{ width: `${phase.span}%` }}
                        onClick={() => setActivePhaseIdx(idx)}
                      >
                        <span>{phase.name}</span>
                      </button>
                    ))}
                  </div>
                  <p key={activePhase.name} className="wad-phase-detail">
                    {activePhase.detail}
                  </p>
                </div>

                <div className="wad-preview-foot">
                  <span>Full repo &amp; cloud handover included</span>
                  <button type="button" className="wad-link-btn" onClick={onRequestQuote}>
                    Scope this build →
                  </button>
                </div>
              </aside>
            </div>
          </div>
        </div>
      </header>

      {/* Kinetic Marquee (Foundpier Business Service Signature) */}
      <div className="marquee" aria-hidden="true">
        <div>
          <span>{MARQUEE_TEXT}</span>
          <span>{MARQUEE_TEXT}</span>
        </div>
      </div>

      {/* 2. Why Pair Web Development With US Formation + 4-Column Pastel Timeline */}
      <section className="wad-band">
        <div className="wad-container">
          <div className="wad-formation-split wad-reveal">
            <div>
              <p className="wad-kicker">Parallel Launch Track</p>
              <h2>Why pair web development with US formation</h2>
            </div>
            <p className="wad-formation-copy">
              US banks, payment processors like Stripe, and early enterprise clients
              routinely inspect your live website before approving an account or signing
              a contract. Foundpier builds your product in parallel with your LLC/C-Corp
              filing and EIN so your company is ready to sell immediately.
            </p>
          </div>

          <div className="wad-timeline">
            {BUILD_TIMELINE.map((step, idx) => (
              <article
                key={step.title}
                className="wad-timeline-col wad-spotlight"
                onPointerMove={handleCardPointerMove}
              >
                <div className={`wad-timeline-strip ${step.tone}`} aria-hidden="true" />
                <div className="wad-timeline-top">
                  <span className="wad-timeline-num">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <span className="wad-timeline-period">{step.period}</span>
                </div>
                <h3>{step.title}</h3>
                <p>{step.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Our Web Development Services (2x2 Pastel-Header Showcase Cards) */}
      <section id="wad-services" className="wad-band wad-services-band">
        <div className="wad-container">
          <div className="wad-services-head wad-reveal">
            <h2>Our web development services</h2>
            <p>
              As a website development agency, our front and back-end developers all work
              in-house. Whatever the size of your project, we’ll recommend and build what
              your business actually needs.
            </p>
          </div>

          <div className="wad-service-grid">
            {WEB_DEV_SERVICES.map((svc) => (
              <article
                key={svc.index}
                className="wad-service-card wad-spotlight"
                onPointerMove={handleCardPointerMove}
              >
                <div className={`wad-card-cap ${svc.tone}`}>
                  <span className="wad-cap-index">{svc.index}</span>
                  <span className="wad-cap-kicker">{svc.kicker}</span>
                </div>
                <div className="wad-card-body">
                  <h3>{svc.title}</h3>
                  <p>{svc.body}</p>
                  <div className="wad-card-foot">
                    <p className="wad-card-highlights">
                      {svc.highlights.join(' · ')}
                    </p>
                    <button
                      type="button"
                      className="wad-row-action"
                      onClick={onRequestQuote}
                    >
                      Discuss {svc.kicker.toLowerCase()} →
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Our Technology Partners (Dark Obsidian Card) */}
      <section className="wad-band wad-partners-band">
        <div className="wad-container">
          <div className="wad-partners-card wad-spotlight" onPointerMove={handleCardPointerMove}>
            <div className="wad-partners-copy wad-reveal">
              <h2>Our technology partners</h2>
              <p>
                Trusted commerce, cloud, booking, analytics, and CRM platforms we
                integrate and build on every day.
              </p>
            </div>
            <div className="wad-partners-grid" aria-label="Technology partners">
              {TECH_PARTNERS.map((partner) => (
                <div key={partner.name} className="wad-partner-cell">
                  {partner.kind === 'shopify' ? (
                    <span className="wad-partner-inline">
                      <svg width="16" height="18" viewBox="0 0 18 20" fill="none" aria-hidden="true">
                        <path
                          d="M4.2 6.5L3 18.2H15L13.8 6.5H4.2Z"
                          fill="currentColor"
                          fillOpacity="0.92"
                        />
                        <path
                          d="M6.4 6.5V4.8C6.4 3.3 7.5 2 9 2C10.5 2 11.6 3.3 11.6 4.8V6.5"
                          stroke="currentColor"
                          strokeWidth="1.6"
                          strokeLinecap="round"
                        />
                      </svg>
                      <span>{partner.name}</span>
                    </span>
                  ) : partner.kind === 'wordpress' ? (
                    <span className="wad-partner-inline">
                      <svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true">
                        <circle cx="10" cy="10" r="8.2" stroke="currentColor" strokeWidth="1.6" />
                        <path
                          d="M5.6 7.4L8.2 14.3L10 9.6L11.8 14.3L14.4 7.4"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                      <span>{partner.name}</span>
                    </span>
                  ) : partner.kind === 'stacked' ? (
                    <span className="wad-partner-stacked">
                      <strong>{partner.name}</strong>
                      <small>{partner.sub}</small>
                    </span>
                  ) : partner.kind === 'caps' ? (
                    <span className="wad-partner-caps">{partner.name}</span>
                  ) : (
                    <span className="wad-partner-word">{partner.name}</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 5. Pick a Build Tier (Luminous Soft Pastel Interactive Workspace Card) */}
      <section className="wad-band wad-tier-band">
        <div className="wad-container">
          <div className="wad-tier-shell">
            <div className="wad-tier-summary-wrap">
              <div className="wad-tier-backplate" aria-hidden="true" />
              <div key={activeTier.id} className="wad-tier-summary">
                <p className="wad-tier-label">{activeTier.label}</p>
                <div className="wad-tier-price-row">
                  <strong className="wad-tier-price">{activeTier.price}</strong>
                  <div className="wad-tier-price-meta">
                    <span>{activeTier.priceSuffix}</span>
                    <span className="wad-tier-scope-text">{activeTier.scopeBadge}</span>
                  </div>
                </div>
                <p className="wad-tier-tagline">{activeTier.tagline}</p>
                <p className="wad-tier-subtitle">{activeTier.subtitle}</p>
                <ul className="wad-tier-features">
                  {activeTier.features.map((feat) => (
                    <li key={feat}>
                      <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                        <path
                          d="M3.5 8.5L6.5 11.5L12.5 5"
                          stroke="currentColor"
                          strokeWidth="1.9"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="wad-tier-controls">
              <div className="wad-tier-brand">
                <span className="wad-tier-mono" aria-hidden="true">FP</span>
                <span>Web &amp; App workspace</span>
              </div>
              <h2>Pick a build tier</h2>

              <div className="wad-tier-switch" role="tablist" aria-label="Build tiers">
                {BUILD_TIERS.map((tier) => {
                  const isActive = tier.id === selectedTier;
                  return (
                    <button
                      key={tier.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      className={`wad-tier-tab${isActive ? ' is-active' : ''}`}
                      onClick={() => setSelectedTier(tier.id)}
                    >
                      {tier.label}
                    </button>
                  );
                })}
              </div>

              <dl className="wad-tier-table">
                <div>
                  <dt>Timeline / Cycle</dt>
                  <dd>{activeTier.timeline}</dd>
                </div>
                <div>
                  <dt>{activeTier.productLabel}</dt>
                  <dd>{activeTier.price}</dd>
                </div>
              </dl>

              <button
                type="button"
                className="btn wad-btn-dark wad-tier-cta"
                onClick={onRequestQuote}
              >
                {activeTier.ctaLabel}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 6. UX & 3D Pastel Wireframe Blueprint Split */}
      <section className="wad-band wad-ux-band">
        <div className="wad-container wad-ux-grid">
          <div className="wad-wf-stage">
            <div ref={wireframeRef} className="wad-wireframe" aria-hidden="true">
              <div className="wad-wf-glow lilac" />
              <div className="wad-wf-frame">
                <div className="wad-wf-bar">
                  <span />
                  <span />
                  <span />
                </div>
                <div className="wad-wf-canvas">
                  <div className="wad-wf-nav">
                    <i className="w-logo" />
                    <div className="w-links">
                      <i />
                      <i />
                      <i />
                    </div>
                  </div>
                  <div className="wad-wf-hero">
                    <div className="w-copy">
                      <b className="w-h1" />
                      <b className="w-h2" />
                      <i className="w-p" />
                      <i className="w-p short" />
                      <div className="w-cta" />
                    </div>
                    <div className="w-media lilac" />
                  </div>
                  <div className="wad-wf-cols">
                    <div className="mint" />
                    <div className="peach" />
                    <div className="sun" />
                  </div>
                </div>
              </div>
              <p className="wad-wf-caption">
                Mobile-first wireframe hierarchy before visual polish and code.
              </p>
            </div>
          </div>

          <div className="wad-ux-copy wad-reveal">
            <p className="wad-kicker">User Experience · Mobile-First Approach</p>
            <h2>How does great user experience impact your customers?</h2>
            <p>
              Impactful web design integrates aesthetics with functionality, enhancing the
              overall user experience. Working with your design resource, we collaborate
              for a mobile-first approach built on wireframes that define structure and
              hierarchy to make the end-to-end journey as smooth as possible for your
              customers. Our principles for effective wireframes explain how early layouts
              shape the finished site. Every website development project we deliver is
              shaped by this thinking, ensuring usability and business goals move forward
              together rather than in competition with one another.
            </p>
            <button type="button" className="btn" onClick={onRequestQuote}>
              Start a project brief
            </button>
          </div>
        </div>
      </section>

      {/* 7. Other IT Services (Exact Foundpier Pastel Hover-List Wipe) */}
      <section className="wad-band wad-other-band">
        <div className="wad-container">
          <h2 className="wad-reveal">Other IT services</h2>
          <div className="wad-hover-list">
            {otherItServices.map((svc, idx) => {
              const theme = OTHER_THEMES[idx % OTHER_THEMES.length];
              return (
                <button
                  key={svc.label}
                  type="button"
                  className={theme}
                  onClick={() =>
                    svc.view === 'ui-ux-design'
                      ? onNavigate('ui-ux-design')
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
        <h2>Ready to build alongside your US company?</h2>
        <button type="button" className="btn" onClick={onRequestQuote}>
          Request a quote
        </button>
        <div className="giant">Foundpier</div>
      </footer>
    </div>
  );
};

export default WebAppDevPage;
