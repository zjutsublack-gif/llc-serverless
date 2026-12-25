import React, { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import {
  ALL_SERVICE_LINKS,
  FaqCategory,
  HOME_FAQS,
  HOME_TOOLS,
  LandingViewId,
  MEGA_MENU_BUSINESS,
  MEGA_MENU_IT,
  MENU_SECTIONS,
  PARALLEL_STEPS,
  SEQUENTIAL_STEPS,
  SERVICE_PAGES,
  STACKING_SERVICE_CARDS,
  ServiceDetailPageData,
  TimelineStep,
} from '../data/landingContent';
import { ServiceCardDeck } from './ServiceCardDeck';
import { UsStateFormationMap } from './UsStateFormationMap';

const WebAppDevPage = lazy(() => import('../pages/it/WebAppDevPage'));
const UiUxDesignPage = lazy(() => import('../pages/it/UiUxDesignPage'));

gsap.registerPlugin(ScrollTrigger);

interface LandingPageProps {
  onOpenAuth: (mode: 'login' | 'signup') => void;
  onPreloadAuth?: () => void;
}

function parseHash(): { view: LandingViewId; anchor: string } {
  const h = window.location.hash.slice(1);
  if (h.startsWith('p-')) {
    const candidate = h.slice(2) as LandingViewId;
    if (
      candidate === 'services' ||
      candidate === 'web-app-development' ||
      candidate === 'ui-ux-design' ||
      candidate in SERVICE_PAGES
    ) {
      return { view: candidate, anchor: '' };
    }
  }
  return { view: 'index', anchor: h };
}

const THEME_STORAGE_KEY = 'fp_theme';

function readInitialTheme(): 'dark' | 'light' {
  if (typeof window === 'undefined') return 'dark';
  try {
    return window.localStorage.getItem(THEME_STORAGE_KEY) === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

export const LandingPage: React.FC<LandingPageProps> = ({ onOpenAuth, onPreloadAuth }) => {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<HTMLDivElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const megaRef = useRef<HTMLDivElement | null>(null);
  const lenisRef = useRef<Lenis | null>(null);

  const [activeView, setActiveView] = useState<LandingViewId>(() => parseHash().view);
  const [menuOpen, setMenuOpen] = useState(false);
  const [megaOpen, setMegaOpen] = useState(false);
  const [menuSubKey, setMenuSubKey] = useState<'Services' | 'Company' | null>(null);
  const [openSteps, setOpenSteps] = useState<Record<string, boolean>>({});
  const [faqFilter, setFaqFilter] = useState<'All' | FaqCategory>('All');
  const [openFaqId, setOpenFaqId] = useState<string | null>(null);
  const [theme, setTheme] = useState<'dark' | 'light'>(() => readInitialTheme());
  const [onLightBar, setOnLightBar] = useState(false);
  const isLight = theme === 'light';

  const filteredFaqs =
    faqFilter === 'All'
      ? HOME_FAQS
      : HOME_FAQS.filter((item) => item.category === faqFilter);

  const handleFaqPointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    el.style.setProperty('--faq-x', `${x.toFixed(1)}%`);
    el.style.setProperty('--faq-y', `${y.toFixed(1)}%`);
  }, []);

  const anyOverlayOpen = menuOpen || megaOpen;
  const isServicesWide = menuOpen && menuSubKey === 'Services';
  const totalMegaServices = MEGA_MENU_BUSINESS.length + MEGA_MENU_IT.length;

  // Switch transparent frosted bar text color when hovering over white/pastel bands
  useEffect(() => {
    const checkSurface = () => {
      const root = rootRef.current;
      if (!root) return;
      const barY = 44; // midpoint of the floating header pill
      const lightTargets = root.querySelectorAll(
        '.deck-showcase, header.svc, [data-light-bar="true"]'
      );
      let isLight = false;
      lightTargets.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top <= barY && rect.bottom >= barY) {
          isLight = true;
        }
      });
      setOnLightBar(isLight);
    };
    checkSurface();
    window.addEventListener('scroll', checkSurface, { passive: true });
    window.addEventListener('resize', checkSurface, { passive: true });
    return () => {
      window.removeEventListener('scroll', checkSurface);
      window.removeEventListener('resize', checkSurface);
    };
  }, [activeView]);

  // Sync inert attribute on drawer & standalone mega menu when closed
  useEffect(() => {
    const el = menuRef.current;
    if (el) {
      if (menuOpen) {
        el.removeAttribute('inert');
      } else {
        el.setAttribute('inert', '');
      }
    }
    const megaEl = megaRef.current;
    if (megaEl) {
      if (megaOpen) {
        megaEl.removeAttribute('inert');
      } else {
        megaEl.setAttribute('inert', '');
      }
    }
  }, [menuOpen, megaOpen]);

  // Persist theme preference
  useEffect(() => {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage restrictions
    }
  }, [theme]);

  // Close menus on Escape
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        setMegaOpen(false);
        setMenuSubKey(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Dynamically sync page title & meta description for SEO on view switches
  useEffect(() => {
    let title = 'Foundpier — US LLC & C-Corp Formation, Banking & IT';
    let desc =
      'Form your US LLC or C-Corp remotely with Foundpier. Get EIN, ITIN, registered agent, US banking, tax compliance, and custom IT engineering in one workspace.';
    if (activeView === 'services') {
      title = 'Business & IT Services — Foundpier';
      desc =
        'Explore Foundpier Business formation, EIN, ITIN, registered agent, banking, and custom IT engineering services.';
    } else if (activeView === 'web-app-development') {
      title = 'Web & App Development — Foundpier';
      desc =
        'Conversion-focused marketing sites, full-stack SaaS web apps, and mobile products engineered to launch cleanly alongside your US entity. Starting at $1,200.';
    } else if (activeView === 'ui-ux-design') {
      title = 'UI/UX & Product Design — Foundpier';
      desc =
        'Design systems, user flows, interactive prototypes, and high-converting interfaces crafted for your US company. Starting at $950.';
    } else if (activeView !== 'index') {
      const page = SERVICE_PAGES[activeView];
      if (page) {
        title = `${page.headlineWords.join(' ')} — Foundpier`;
        desc = `${page.lead} Starting at ${page.price}.`;
      }
    }
    document.title = title;
    const setMeta = (selector: string, content: string) => {
      const el = document.querySelector<HTMLMetaElement>(selector);
      if (el) el.setAttribute('content', content);
    };
    setMeta('meta[name="description"]', desc);
    setMeta('meta[property="og:title"]', title);
    setMeta('meta[property="og:description"]', desc);
    setMeta('meta[name="twitter:title"]', title);
    setMeta('meta[name="twitter:description"]', desc);
  }, [activeView]);

  // Sync hash changes (browser back/forward)
  useEffect(() => {
    const onHashChange = () => {
      const { view, anchor } = parseHash();
      setActiveView(view);
      setMenuOpen(false);
      setMegaOpen(false);
      setMenuSubKey(null);
      window.setTimeout(() => {
        if (view === 'index' && anchor) {
          const target = document.getElementById(anchor);
          if (target) {
            if (lenisRef.current) {
              lenisRef.current.scrollTo(target, { immediate: true });
            } else {
              target.scrollIntoView();
            }
          }
        } else if (lenisRef.current) {
          lenisRef.current.scrollTo(0, { immediate: true });
        } else {
          window.scrollTo(0, 0);
        }
        ScrollTrigger.refresh();
      }, 20);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigateTo = useCallback((view: LandingViewId, anchor?: string) => {
    setMenuOpen(false);
    setMegaOpen(false);
    setMenuSubKey(null);
    setActiveView(view);

    window.setTimeout(() => {
      if (anchor && anchor !== 'top') {
        const el = document.getElementById(anchor);
        if (el) {
          if (lenisRef.current) {
            lenisRef.current.scrollTo(el);
          } else {
            el.scrollIntoView({ behavior: 'smooth' });
          }
          ScrollTrigger.refresh();
          return;
        }
      }
      if (lenisRef.current) {
        lenisRef.current.scrollTo(0, { immediate: true });
      } else {
        window.scrollTo(0, 0);
      }
      ScrollTrigger.refresh();
    }, 30);
  }, []);

  const closeMenu = useCallback(() => {
    setMenuOpen(false);
    setMegaOpen(false);
    setMenuSubKey(null);
  }, []);

  const toggleStep = useCallback((id: string) => {
    setOpenSteps((prev) => ({ ...prev, [id]: !prev[id] }));
  }, []);

  // Mouse-driven 3D hero tilt (composes seamlessly with scroll-driven --tilt)
  useEffect(() => {
    if (activeView !== 'index') return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const onPointerMove = (e: PointerEvent) => {
      if (!sceneRef.current) return;
      sceneRef.current.style.setProperty('--mx', `${(e.clientX / window.innerWidth - 0.5) * 10}deg`);
      sceneRef.current.style.setProperty('--my', `${(0.5 - e.clientY / window.innerHeight) * 6}deg`);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, [activeView]);

  // Lenis smooth scroll + GSAP ScrollTrigger + reveal observer
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Reveal observer for service pages
    const revealEls = Array.from(root.querySelectorAll('.reveal'));
    let io: IntersectionObserver | null = null;
    if (reduced) {
      revealEls.forEach((el) => el.classList.add('in'));
    } else if (revealEls.length > 0) {
      io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('in');
            }
          });
        },
        { threshold: 0.15 }
      );
      revealEls.forEach((el) => {
        el.classList.remove('in');
        io?.observe(el);
      });
    }

    if (reduced) {
      return () => {
        io?.disconnect();
      };
    }

    const lenis = new Lenis({ lerp: 0.08, anchors: false });
    lenisRef.current = lenis;
    lenis.on('scroll', () => {
      ScrollTrigger.update();
    });
    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    const ctx = gsap.context(() => {
      if (activeView === 'index') {
        // --- HERO 3D SCROLL CHOREOGRAPHY ---
        const hero = root.querySelector<HTMLElement>('header.hero');
        const scene = sceneRef.current;
        if (hero && scene) {
          // 1) Sweep the 3D dashboard stage upright, forward, then gently away
          const heroTl = gsap.timeline({
            scrollTrigger: {
              trigger: hero,
              start: 'top top',
              end: 'bottom top',
              scrub: 0.65,
              invalidateOnRefresh: true,
            },
          });

          heroTl
            .fromTo(
              scene,
              { '--tilt': '22deg', '--hero-scale': 0.95, '--hero-y': '0px' } as gsap.TweenVars,
              {
                '--tilt': '0deg',
                '--hero-scale': 1.04,
                '--hero-y': '-24px',
                ease: 'power2.out',
                duration: 0.52,
              } as gsap.TweenVars
            )
            .to(scene, {
              '--tilt': '-10deg',
              '--hero-scale': 0.93,
              '--hero-y': '42px',
              ease: 'power2.in',
              duration: 0.48,
            } as gsap.TweenVars);

          // 2) Ambient atmospheric glows drift smoothly in depth
          const orbA = hero.querySelector('.orb.a');
          const orbB = hero.querySelector('.orb.b');
          const orbC = hero.querySelector('.orb.c');
          if (orbA) {
            gsap.fromTo(
              orbA,
              { y: 0, scale: 1 },
              {
                y: -110,
                scale: 1.12,
                ease: 'none',
                scrollTrigger: {
                  trigger: hero,
                  start: 'top top',
                  end: 'bottom top',
                  scrub: 0.9,
                  invalidateOnRefresh: true,
                },
              }
            );
          }
          if (orbB) {
            gsap.fromTo(
              orbB,
              { y: 0, scale: 1 },
              {
                y: 95,
                scale: 0.92,
                ease: 'none',
                scrollTrigger: {
                  trigger: hero,
                  start: 'top top',
                  end: 'bottom top',
                  scrub: 0.9,
                  invalidateOnRefresh: true,
                },
              }
            );
          }
          if (orbC) {
            gsap.fromTo(
              orbC,
              { y: 0 },
              {
                y: -140,
                ease: 'none',
                scrollTrigger: {
                  trigger: hero,
                  start: 'top top',
                  end: 'bottom top',
                  scrub: 0.9,
                  invalidateOnRefresh: true,
                },
              }
            );
          }

          // 3) Headline, subtitle & CTA gently drift upward on scroll
          //    Explicit fromTo starting at opacity: 1 ensures returning to top ALWAYS restores visibility.
          const heroCopy = hero.querySelector<HTMLElement>('.hero-copy');
          if (heroCopy) {
            gsap.fromTo(
              heroCopy,
              { y: 0, scale: 1, opacity: 1 },
              {
                y: -64,
                scale: 0.94,
                opacity: 0.14,
                ease: 'power1.in',
                scrollTrigger: {
                  trigger: hero,
                  start: 'top top',
                  end: '52% top',
                  scrub: 0.5,
                  invalidateOnRefresh: true,
                  onLeaveBack: () => {
                    gsap.set(heroCopy, { y: 0, scale: 1, opacity: 1 });
                  },
                },
              }
            );
          }

          // 4) Floating price chips lift and drift outward in real 3D Z-space
          const chipOne = hero.querySelector('.chip.one');
          const chipTwo = hero.querySelector('.chip.two');
          const chipThree = hero.querySelector('.chip.three');
          if (chipOne) {
            gsap.fromTo(
              chipOne,
              { x: 0, y: 0, z: 90 },
              {
                x: -44,
                y: -56,
                z: 145,
                ease: 'none',
                scrollTrigger: {
                  trigger: hero,
                  start: 'top top',
                  end: 'bottom top',
                  scrub: 0.65,
                  invalidateOnRefresh: true,
                },
              }
            );
          }
          if (chipTwo) {
            gsap.fromTo(
              chipTwo,
              { x: 0, y: 0, z: 140 },
              {
                x: 48,
                y: -78,
                z: 190,
                ease: 'none',
                scrollTrigger: {
                  trigger: hero,
                  start: 'top top',
                  end: 'bottom top',
                  scrub: 0.65,
                  invalidateOnRefresh: true,
                },
              }
            );
          }
          if (chipThree) {
            gsap.fromTo(
              chipThree,
              { x: 0, y: 0, z: 110 },
              {
                x: 28,
                y: 40,
                z: 155,
                ease: 'none',
                scrollTrigger: {
                  trigger: hero,
                  start: 'top top',
                  end: 'bottom top',
                  scrub: 0.65,
                  invalidateOnRefresh: true,
                },
              }
            );
          }
        }

        // --- SECOND SECTION (PINNED SCROLL-SWIPE CARD DECK) ---
        const deckTrack = root.querySelector<HTMLElement>('.deck-scroll-track');
        const deckSection = root.querySelector<HTMLElement>('section.deck-showcase');
        const deckStage = root.querySelector<HTMLElement>('.deck-stage');
        const deckCards = gsap.utils.toArray<HTMLElement>('[data-deck-card]', root);
        const progressFill = root.querySelector<HTMLElement>('.deck-progress-fill');

        if (deckTrack && deckSection && deckStage && deckCards.length > 0) {
          // 1) White band top corners smoothly flatten as it rises over the dark hero
          gsap.fromTo(
            deckSection,
            { '--deck-radius': '44px' } as gsap.TweenVars,
            {
              '--deck-radius': '0px',
              ease: 'power2.out',
              scrollTrigger: {
                trigger: deckTrack,
                start: 'top bottom',
                end: 'top 10%',
                scrub: 0.6,
                invalidateOnRefresh: true,
              },
            } as gsap.TweenVars
          );

          // 2) Stage pitches upright as the section slides into place, then holds crisp while swiping
          gsap.fromTo(
            deckStage,
            {
              '--deck-rx': '20deg',
              '--deck-ry': '-6deg',
              '--deck-y': '72px',
              '--deck-scale': 0.88,
            } as gsap.TweenVars,
            {
              '--deck-rx': '0deg',
              '--deck-ry': '0deg',
              '--deck-y': '0px',
              '--deck-scale': 1,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: deckTrack,
                start: 'top 95%',
                end: 'top 8%',
                scrub: 0.6,
                invalidateOnRefresh: true,
              },
            } as gsap.TweenVars
          );

          // 3) Background faint marquee rows glide in opposite directions across the full pinned swipe
          const parallaxRows = gsap.utils.toArray<HTMLElement>('.deck-bg-parallax', deckSection);
          parallaxRows.forEach((row, idx) => {
            const fromX = idx === 1 ? -16 : 16;
            const toX = idx === 1 ? 16 : -16;
            gsap.fromTo(
              row,
              { xPercent: fromX },
              {
                xPercent: toX,
                ease: 'none',
                scrollTrigger: {
                  trigger: deckTrack,
                  start: 'top bottom',
                  end: 'bottom top',
                  scrub: 0.5,
                  invalidateOnRefresh: true,
                },
              }
            );
          });

          // 4) Continuous card-swipe stack interpolation with dwell pauses for each card
          const count = deckCards.length;
          // Depth slot keyframes: [xPx, yPx, zPx, rotZDeg, scale, opacity]
          const SLOTS: Array<[number, number, number, number, number, number]> = [
            [0, 0, 30, -1.6, 1, 1],
            [22, 18, -26, 2.8, 0.96, 0.95],
            [-18, 34, -74, -3.8, 0.92, 0.78],
            [10, 48, -120, 4.4, 0.87, 0.42],
          ];
          const SLOT_BG = [
            [6, 12, 20], // #060c14
            [21, 29, 43], // #151d2b
            [30, 40, 56], // #1e2838
            [40, 50, 68], // #283244
          ];

          const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
          const easeInOut = (t: number) =>
            t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

          // Piecewise progress -> active card index with gentle reading dwells at 0, 1, 2, 3
          const mapProgressToDeckIndex = (p: number): number => {
            const clamped = Math.max(0, Math.min(1, p));
            // 3 transitions: [0.05..0.29], [0.38..0.62], [0.71..0.95]
            const segments: Array<[number, number]> = [
              [0.05, 0.29],
              [0.38, 0.62],
              [0.71, 0.95],
            ];
            let acc = 0;
            for (let s = 0; s < segments.length; s++) {
              const [a, b] = segments[s];
              if (clamped <= a) return acc;
              if (clamped < b) {
                return acc + easeInOut((clamped - a) / (b - a));
              }
              acc += 1;
            }
            return count - 1;
          };

          let lastReportedIndex = -1;

          const applyDeckProgress = (rawProgress: number) => {
            const t = mapProgressToDeckIndex(rawProgress);
            const active = Math.max(0, Math.min(count - 1, Math.round(t)));

            if (progressFill) {
              progressFill.style.transform = `scaleX(${Math.max(0.06, Math.min(1, (t + 1) / count))})`;
            }

            if (active !== lastReportedIndex) {
              lastReportedIndex = active;
              deckTrack.dispatchEvent(
                new CustomEvent<number>('deckindex', { detail: active })
              );
            }

            deckCards.forEach((card, idx) => {
              const rel = idx - t;

              if (rel < 0) {
                // Card swiping off the front stack to the left with a 3D arc
                const exit = Math.min(1, -rel);
                const easedExit = Math.pow(exit, 1.12);
                const dir = idx % 2 === 0 ? -1 : 1;
                const xPct = dir * easedExit * 124;
                const yPx = -easedExit * 34 + easedExit * easedExit * 72;
                const zPx = 30 + easedExit * 95;
                const rotZ = -1.6 + dir * easedExit * 18;
                const rotY = dir * easedExit * -22;
                const scale = lerp(1, 0.92, easedExit);
                const opacity = exit < 0.18 ? 1 : Math.max(0, 1 - (exit - 0.18) / 0.62);

                card.style.zIndex = String(20 - idx);
                card.style.opacity = opacity.toFixed(3);
                card.style.pointerEvents = exit < 0.25 ? 'auto' : 'none';
                card.style.backgroundColor = 'rgb(6, 12, 20)';
                card.style.transform = `translate3d(${xPct.toFixed(2)}%, ${yPx.toFixed(1)}px, ${zPx.toFixed(1)}px) rotateZ(${rotZ.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
              } else {
                // Card resting or advancing smoothly through the 3D stack
                const depth = Math.min(SLOTS.length - 1, rel);
                const lo = Math.floor(depth);
                const hi = Math.min(SLOTS.length - 1, lo + 1);
                const f = depth - lo;

                const s0 = SLOTS[lo];
                const s1 = SLOTS[hi];
                const c0 = SLOT_BG[lo];
                const c1 = SLOT_BG[hi];

                const xPx = lerp(s0[0], s1[0], f);
                const yPx = lerp(s0[1], s1[1], f);
                const zPx = lerp(s0[2], s1[2], f);
                const rotZ = lerp(s0[3], s1[3], f);
                const scale = lerp(s0[4], s1[4], f);
                const opacity = lerp(s0[5], s1[5], f);

                const r = Math.round(lerp(c0[0], c1[0], f));
                const g = Math.round(lerp(c0[1], c1[1], f));
                const b = Math.round(lerp(c0[2], c1[2], f));

                card.style.zIndex = String(10 - Math.round(depth));
                card.style.opacity = opacity.toFixed(3);
                card.style.pointerEvents = rel < 2.2 ? 'auto' : 'none';
                card.style.backgroundColor = `rgb(${r}, ${g}, ${b})`;
                card.style.transform = `translate3d(${xPx.toFixed(1)}px, ${yPx.toFixed(1)}px, ${zPx.toFixed(1)}px) rotateZ(${rotZ.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
              }
            });
          };

          // Paint initial deck state immediately so frame 0 matches scroll top
          applyDeckProgress(0);

          ScrollTrigger.create({
            trigger: deckTrack,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.35,
            invalidateOnRefresh: true,
            onUpdate: (self) => {
              applyDeckProgress(self.progress);
            },
          });
        }

        // Remaining sections glide in cleanly
        gsap.utils
          .toArray<HTMLElement>(
            'section h2, .lead, .bank, .step, .tools li, details',
            root
          )
          .forEach((el) => {
            gsap.from(el, {
              y: 70,
              opacity: 0,
              ease: 'power2.out',
              scrollTrigger: {
                trigger: el,
                start: 'top 95%',
                end: 'top 70%',
                scrub: 1,
              },
            });
          });

        const cards = gsap.utils.toArray<HTMLElement>('.card', root);
        cards.slice(0, -1).forEach((card, i) => {
          gsap.to(card, {
            scale: 0.9,
            transformOrigin: 'center top',
            ease: 'none',
            scrollTrigger: {
              trigger: cards[i + 1],
              start: 'top bottom',
              end: 'top 25%',
              scrub: true,
            },
          });
        });
      }

      const giant = root.querySelector('.giant');
      const footer = root.querySelector('footer');
      if (giant && footer) {
        gsap.fromTo(
          giant,
          { yPercent: 40 },
          {
            yPercent: 0,
            ease: 'none',
            scrollTrigger: {
              trigger: footer,
              start: 'top bottom',
              end: 'bottom bottom',
              scrub: 1,
            },
          }
        );
      }
    }, root);

    ScrollTrigger.refresh();

    return () => {
      io?.disconnect();
      ctx.revert();
      gsap.ticker.remove(raf);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [activeView]);

  const renderTimelineStep = (step: TimelineStep) => {
    const isOpen = Boolean(openSteps[step.id]);
    return (
      <div className={`step${isOpen ? ' open' : ''}`} key={step.id}>
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls={step.id}
          onClick={() => toggleStep(step.id)}
        >
          <span className="num">{step.num}</span>
          <span className="t">
            <b>{step.title}</b>
            {step.subtitle}
          </span>
          <span className="time">
            {step.time}
            <small>{step.range}</small>
          </span>
        </button>
        <div
          className="more"
          id={step.id}
          onTransitionEnd={() => ScrollTrigger.refresh()}
        >
          <div>
            <p>{step.description}</p>
            <ul>
              {step.bullets.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    );
  };

  const renderServiceDetail = (data: ServiceDetailPageData) => {
    const otherServices = ALL_SERVICE_LINKS.filter((s) => s.id !== data.id);
    return (
      <div className="page" key={data.id}>
        <header className={`svc ${data.theme}`}>
          <h1>
            {data.headlineWords.map((word, idx) => (
              <span key={`${word}-${idx}`} style={{ '--w': idx } as React.CSSProperties}>
                {word}
              </span>
            ))}
          </h1>
          <p className="lead">{data.lead}</p>
          <div className="price">
            <button type="button" className="btn" onClick={() => onOpenAuth('signup')}>
              Get started
            </button>
          </div>
          <dl>
            <div>
              <dt>Price</dt>
              <dd>{data.price}</dd>
            </div>
            <div>
              <dt>Timing</dt>
              <dd>{data.timing}</dd>
            </div>
          </dl>
        </header>

        <div className="marquee" aria-hidden="true">
          <div>
            <span>{data.marqueeText}</span>
            <span>{data.marqueeText}</span>
          </div>
        </div>

        <section className="row reveal">
          <h2>Overview</h2>
          <div>
            <p className="big">{data.overview}</p>
          </div>
        </section>

        <section className="row reveal">
          <h2>What we do</h2>
          <div>
            <ul>
              {data.whatWeDo.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </section>

        <section className="row reveal">
          <h2>What you need</h2>
          <div>
            <ul>
              {data.whatYouNeed.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </section>

        <section className="row reveal">
          <h2>How it works</h2>
          <div>
            <ol>
              {data.howItWorks.map((step) => (
                <li key={step.title}>
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="row reveal">
          <h2>In detail</h2>
          <div>
            <ul>
              {data.inDetail.map((item) => (
                <li key={item.title}>
                  <h3>{item.title}</h3>
                  <p>{item.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="row reveal">
          <h2>Good to know</h2>
          <div>
            <ul>
              {data.goodToKnow.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </section>

        <section className="row reveal">
          <h2>Questions</h2>
          <div>
            {data.faqs.map((faq) => (
              <details key={faq.q}>
                <summary>{faq.q}</summary>
                <p>{faq.a}</p>
              </details>
            ))}
          </div>
        </section>

        <section className="hover-list reveal">
          <h2>Other services</h2>
          {otherServices.map((svc) => (
            <a
              key={svc.id}
              className={svc.theme}
              href={`#p-${svc.id}`}
              onClick={(e) => {
                e.preventDefault();
                navigateTo(svc.id);
              }}
            >
              {svc.label}
              <small>{svc.price}</small>
            </a>
          ))}
        </section>

        <footer>
          <h2>Ready when you are.</h2>
          <button type="button" className="btn" onClick={() => onOpenAuth('signup')}>
            Get started
          </button>
          <div className="giant">Foundpier</div>
        </footer>
      </div>
    );
  };

  const renderServicesMegaContent = (showBack: boolean) => (
    <div className="mega-inner">
      {showBack && (
        <button
          type="button"
          className="mega-back"
          onClick={() => setMenuSubKey(null)}
        >
          ← Back
        </button>
      )}
      <div className="mega-grid">
        <div className="mega-col">
          <div className="mega-heading">Business</div>
          <ul className="mega-list">
            {MEGA_MENU_BUSINESS.map((item) => (
              <li key={item.label}>
                <a
                  className="mega-link"
                  href={item.href}
                  onClick={(e) => {
                    e.preventDefault();
                    navigateTo(item.view, item.anchor);
                  }}
                >
                  <span className="mega-label">{item.label}</span>
                  <span className="mega-price">{item.price}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className="mega-col">
          <div className="mega-heading">IT Services</div>
          <ul className="mega-list">
            {MEGA_MENU_IT.map((item) => (
              <li key={item.label}>
                <a
                  className="mega-link"
                  href={item.href}
                  onClick={(e) => {
                    e.preventDefault();
                    navigateTo(item.view, item.anchor);
                  }}
                >
                  <span className="mega-label">{item.label}</span>
                  <span className="mega-price">{item.price}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="mega-footer">
        <span className="mega-count">{totalMegaServices} services across Business &amp; IT</span>
        <a
          className="mega-all"
          href="#p-services"
          onClick={(e) => {
            e.preventDefault();
            navigateTo('services');
          }}
        >
          View all services →
        </a>
      </div>
      <p className="mega-tagline">US company formation, banking &amp; IT engineering.</p>
    </div>
  );

  return (
    <div
      ref={rootRef}
      className={`foundra-landing${isLight ? ' theme-light' : ''}${anyOverlayOpen ? ' menu-open' : ''}${megaOpen ? ' mega-open' : ''}`}
    >
      {/* Floating glass top bar */}
      <div className={`bar${onLightBar || isLight ? ' on-light' : ''}`}>
        <a
          className="logo"
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            navigateTo('index', 'top');
          }}
        >
          ✱ Foundpier
        </a>
        <button
          type="button"
          role="switch"
          aria-checked={isLight}
          aria-label={isLight ? 'Switch to dark mode' : 'Switch to light mode'}
          title={isLight ? 'Switch to dark mode' : 'Switch to light mode'}
          className={`theme-toggle${isLight ? ' is-light' : ''}`}
          onClick={() => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'))}
        >
          <span className="theme-toggle-track" aria-hidden="true">
            <svg className="theme-icon is-sun" viewBox="0 0 16 16" fill="none">
              <circle cx="8" cy="8" r="3" stroke="currentColor" strokeWidth="1.4" />
              <path
                d="M8 1.75v1.5M8 12.75v1.5M1.75 8h1.5M12.75 8h1.5M3.58 3.58l1.06 1.06M11.36 11.36l1.06 1.06M12.42 3.58l-1.06 1.06M4.64 11.36l-1.06 1.06"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
            </svg>
            <svg className="theme-icon is-moon" viewBox="0 0 16 16" fill="none">
              <path
                d="M13.2 9.6A5.5 5.5 0 0 1 6.4 2.8a5.5 5.5 0 1 0 6.8 6.8Z"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinejoin="round"
              />
            </svg>
            <span className="theme-toggle-thumb" />
          </span>
        </button>
        <button
          type="button"
          className={`services-trigger${megaOpen ? ' is-open' : ''}`}
          aria-expanded={megaOpen}
          aria-controls="foundra-services-mega"
          onClick={() => {
            setMenuOpen(false);
            setMenuSubKey(null);
            setMegaOpen((prev) => !prev);
          }}
        >
          <span>Services ({totalMegaServices})</span>
          <svg
            width="12"
            height="12"
            viewBox="0 0 12 12"
            fill="none"
            aria-hidden="true"
            className="services-chevron"
          >
            <path
              d="M2.5 4.5L6 8L9.5 4.5"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
        <button
          type="button"
          className="signin-link"
          onPointerEnter={onPreloadAuth}
          onFocus={onPreloadAuth}
          onClick={() => {
            closeMenu();
            onOpenAuth('login');
          }}
        >
          Sign in
        </button>
        <button
          type="button"
          className="btn"
          onPointerEnter={onPreloadAuth}
          onFocus={onPreloadAuth}
          onClick={() => {
            closeMenu();
            onOpenAuth('signup');
          }}
        >
          Get started
        </button>
        <button
          type="button"
          className="burger"
          aria-expanded={menuOpen}
          aria-controls="foundra-landing-menu"
          onPointerEnter={onPreloadAuth}
          onClick={() => {
            setMegaOpen(false);
            if (menuOpen) {
              closeMenu();
            } else {
              setMenuOpen(true);
            }
          }}
        >
          {menuOpen ? 'Close' : 'Menu'}
        </button>
      </div>

      {/* Menu backdrop */}
      <div className="shade" onClick={closeMenu} />

      {/* Standalone two-column lavender Services mega menu */}
      <div
        ref={megaRef}
        id="foundra-services-mega"
        className={`mega-menu${megaOpen ? ' is-open' : ''}`}
        role="dialog"
        aria-label="Services menu"
        data-lenis-prevent
      >
        {renderServicesMegaContent(false)}
      </div>

      {/* Sliding drawer menu */}
      <div
        ref={menuRef}
        className={`menu${menuOpen ? ' is-open' : ''}${menuSubKey ? ' deep' : ''}${isServicesWide ? ' deep-wide' : ''}`}
        id="foundra-landing-menu"
        data-lenis-prevent
      >
        <div className="views">
          <div className="view root">
            <a
              href="#top"
              onClick={(e) => {
                e.preventDefault();
                navigateTo('index', 'top');
              }}
            >
              Home
            </a>
            {(['Services', 'Company'] as const).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setMenuSubKey(key)}
              >
                {key}
                <i>+</i>
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                closeMenu();
                onOpenAuth('login');
              }}
            >
              Sign in
            </button>
            <button
              type="button"
              onClick={() => {
                closeMenu();
                onOpenAuth('signup');
              }}
            >
              Get started
            </button>
          </div>
          <div className={`view sub${menuSubKey === 'Services' ? ' is-services' : ''}`}>
            {menuSubKey === 'Services' ? (
              renderServicesMegaContent(true)
            ) : (
              <>
                <button
                  type="button"
                  className="back"
                  onClick={() => setMenuSubKey(null)}
                >
                  ← Back
                </button>
                <div className="list">
                  {menuSubKey &&
                    MENU_SECTIONS[menuSubKey].map((item) => (
                      <a
                        key={item.label}
                        href={item.href}
                        onClick={(e) => {
                          e.preventDefault();
                          navigateTo(item.view || 'index', item.anchor);
                        }}
                      >
                        {item.label}
                      </a>
                    ))}
                </div>
              </>
            )}
          </div>
        </div>
        {!isServicesWide && <p>US company formation and banking, from anywhere.</p>}
      </div>

      {/* Main Landing Page */}
      {activeView === 'index' && (
        <div className="page">
          <header className="hero" id="top" data-light-bar="true">
            <div className="orb a" />
            <div className="orb b" />
            <div className="orb c" />
            <div className="hero-copy">
              <h1>Your US company, built from <em className="hero-serif">anywhere</em>.</h1>
              <p>Form, register and bank your US company from one place.</p>
              <button
                type="button"
                className="btn"
                onPointerEnter={onPreloadAuth}
                onFocus={onPreloadAuth}
                onClick={() => onOpenAuth('signup')}
              >
                Start your company
              </button>
            </div>
            <div className="stage">
              <div className="scene" ref={sceneRef}>
                <div className="panel">
                  <aside>
                    <b>✱ Foundpier</b>
                    <span>Dashboard</span>
                    <span className="on">Register</span>
                    <span>My Company</span>
                    <span>Banking</span>
                    <span>Documents</span>
                    <span>Tax Center</span>
                  </aside>
                  <main>
                    <h3>Launch &amp; Compliance Services</h3>
                    <div className="tiles">
                      <i className="peach">Register LLC / C-Corp</i>
                      <i className="mint">Apply for EIN</i>
                      <i className="sun">Apply for ITIN</i>
                      <i className="sky">US Banking</i>
                    </div>
                  </main>
                </div>
                <div className="chip one">
                  LLC / C-Corp <b>from $348</b>
                </div>
                <div className="chip two">
                  EIN <b>$99</b>
                </div>
                <div className="chip three">
                  US banking <b>from $129</b>
                </div>
              </div>
            </div>
          </header>

          <ServiceCardDeck
            onNavigate={(view, anchor) => navigateTo(view, anchor)}
            onScrollTo={(y) => {
              if (lenisRef.current) {
                lenisRef.current.scrollTo(y);
              } else {
                window.scrollTo({ top: y, behavior: 'smooth' });
              }
            }}
          />

          <section id="formation" className="split">
            <div>
              <h2>Company Formation in the US</h2>
              <div className="ui" aria-hidden="true">
                <div className="win">
                  <b>Your formation</b>
                  <span className="done">Choose LLC or C-Corp</span>
                  <span className="done">Pick your state</span>
                  <span>Get your EIN</span>
                  <span>Open banking</span>
                  <i />
                </div>
              </div>
            </div>
            <div>
              <p className="lead">
                End-to-end solutions for starting a company in the US, managing your
                financial processes, and growing your business.
              </p>
              <p>
                Foundpier offers a wide selection of business-related services in the US,
                from company formation to tax return preparation, business mailing address
                acquisition, and EIN &amp; ITIN applications.
              </p>
              <a
                className="btn"
                href="#p-formation"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo('formation');
                }}
              >
                Learn how to form a company in the US
              </a>
            </div>
          </section>

          <UsStateFormationMap onStartFormation={() => onOpenAuth('signup')} />

          <section id="services" className="stack">
            <h2>Everything you need to launch</h2>
            {STACKING_SERVICE_CARDS.map((card, i) => {
              const target = card.target;
              return (
                <article
                  key={card.title}
                  className={`card ${card.theme}`}
                  style={{ '--i': i } as React.CSSProperties}
                >
                  <div>
                    <h3>{card.title}</h3>
                    <p>{card.description}</p>
                    {target === 'signup' ? (
                      <button
                        type="button"
                        className="btn"
                        onClick={() => onOpenAuth('signup')}
                      >
                        {card.cta}
                      </button>
                    ) : (
                      <a
                        className="btn"
                        href={`#p-${target}`}
                        onClick={(e) => {
                          e.preventDefault();
                          navigateTo(target);
                        }}
                      >
                        {card.cta}
                      </a>
                    )}
                  </div>
                  <strong>
                    {card.pricePrefix && <small>{card.pricePrefix}</small>}
                    {card.price}
                  </strong>
                </article>
              );
            })}
          </section>

          <section id="banking">
            <h2>Banking Accounts in the USA</h2>
            <div className="ui wide" aria-hidden="true">
              <div className="plastic">
                <b>✱ Foundpier</b>
                <em />
                <span>•••• •••• •••• ••••</span>
                <small>Your company name</small>
              </div>
            </div>
            <p className="lead">
              Choose the kind of US business account that suits how you work. Apply from
              the same place you formed your company.
            </p>
            <div className="banks">
              <div className="bank sky">
                <h3>US virtual banks</h3>
                <p>An online account option you manage from your browser.</p>
              </div>
              <div className="bank peach">
                <h3>US physical banks</h3>
                <p>An account option with a traditional bank that has branches.</p>
              </div>
            </div>
            <p className="note">
              Banking applications start from $129. Approval and requirements depend on
              the bank.
            </p>
            <button
              type="button"
              className="btn"
              onClick={() => onOpenAuth('signup')}
            >
              Apply for US banking
            </button>
          </section>

          <div className="marquee" aria-hidden="true">
            <div>
              <span>
                Bookkeeping ✱ Tax Center ✱ Mailroom ✱ Trademark ✱ Documents ✱&nbsp;
              </span>
              <span>
                Bookkeeping ✱ Tax Center ✱ Mailroom ✱ Trademark ✱ Documents ✱&nbsp;
              </span>
            </div>
          </div>

          <section id="path">
            <div className="flow">
              <h2>From idea to an operating US company</h2>
              <p className="intro">
                Forming a US company is a sequence, not a single step. First your company
                is filed with the state, then it gets its EIN — and once that is in hand,
                your ITIN and US bank account move ahead in parallel. Here is the whole
                path, with the timelines you can realistically expect. This is general
                information, not legal or tax advice.
              </p>
              <p className="total">
                To a working bank account <strong>~3 weeks</strong>{' '}
                <small>Range: ~3–8 weeks</small>
              </p>
              <p className="hint">Tap or hover over a step for details.</p>
              <div className="seq">{SEQUENTIAL_STEPS.map(renderTimelineStep)}</div>
              <h3 className="fork">Once your company exists, these run in parallel</h3>
              <div className="par">{PARALLEL_STEPS.map(renderTimelineStep)}</div>
              <p className="intro after">
                The account itself opens in days once your EIN is in hand — the real wait
                is state filing plus EIN issuance. Adding an ITIN pushes the
                complete-everything milestone to roughly 2–4 months, but because it runs
                in parallel with banking it never delays when you can start operating.
                Every figure is an estimate that varies with your state, filing method,
                and IRS or USPS backlogs.
              </p>
              <a
                className="btn"
                href="#p-services"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo('services');
                }}
              >
                See all services
              </a>
            </div>
          </section>

          <section id="tools">
            <h2>After launch, stay organised</h2>
            <ul className="tools">
              {HOME_TOOLS.map((tool) => (
                <li key={tool.name}>
                  <b>{tool.name}</b>
                  <span>{tool.desc}</span>
                </li>
              ))}
            </ul>
          </section>

          <section id="faq" className="faq-section">
            <div className="faq-header">
              <h2>Common questions</h2>
              <p className="faq-subtitle">
                Quick answers on US company formation, banking, and our IT engineering track.
              </p>
              <div className="faq-filters" role="tablist" aria-label="Filter questions">
                {(['All', 'Business', 'IT Services'] as const).map((tab) => {
                  const isActive = faqFilter === tab;
                  return (
                    <button
                      key={tab}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      className={`faq-filter-btn${isActive ? ' is-active' : ''}`}
                      onClick={() => {
                        setFaqFilter(tab);
                        setOpenFaqId(null);
                        window.setTimeout(() => ScrollTrigger.refresh(), 60);
                      }}
                    >
                      {tab}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="faq-list">
              {filteredFaqs.map((faq) => {
                const isOpen = openFaqId === faq.id;
                return (
                  <div
                    key={faq.id}
                    className={`faq-item${isOpen ? ' is-open' : ''}`}
                    onPointerMove={handleFaqPointerMove}
                  >
                    <button
                      type="button"
                      className="faq-trigger"
                      aria-expanded={isOpen}
                      aria-controls={`${faq.id}-panel`}
                      onClick={() =>
                        setOpenFaqId((prev) => (prev === faq.id ? null : faq.id))
                      }
                    >
                      <span className="faq-question">{faq.q}</span>
                      <span className="faq-icon" aria-hidden="true">
                        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                          <path
                            d="M7 2.5V11.5M2.5 7H11.5"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                          />
                        </svg>
                      </span>
                    </button>
                    <div
                      id={`${faq.id}-panel`}
                      className="faq-panel"
                      onTransitionEnd={() => ScrollTrigger.refresh()}
                    >
                      <div className="faq-panel-inner">
                        <p>{faq.a}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <footer id="start">
            <h2>Ready when you are.</h2>
            <button
              type="button"
              className="btn"
              onClick={() => onOpenAuth('signup')}
            >
              Create your account
            </button>
            <div className="giant">Foundpier</div>
          </footer>
        </div>
      )}

      {/* All Services Index Page */}
      {activeView === 'services' && (
        <div className="page">
          <section className="svc-all hover-list">
            <h1>Services</h1>
            <p className="lead">Everything to form, bank, and engineer your US company.</p>
            {ALL_SERVICE_LINKS.map((svc) => (
              <a
                key={svc.id}
                className={svc.theme}
                href={`#p-${svc.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo(svc.id);
                }}
              >
                {svc.label}
                <small>{svc.price}</small>
              </a>
            ))}
          </section>
          <section id="it-services" className="svc-it">
            <h2>IT Services</h2>
            <p className="lead">
              Dedicated product, AI, and infrastructure engineering alongside your US company.
            </p>
            <ul className="tools">
              {MEGA_MENU_IT.map((svc) => {
                const hasPage =
                  svc.view === 'web-app-development' || svc.view === 'ui-ux-design';
                return (
                  <li key={svc.label}>
                    <div>
                      <b>{svc.label}</b>
                      <span>{svc.description}</span>
                    </div>
                    <button
                      type="button"
                      className="btn"
                      onClick={() =>
                        hasPage ? navigateTo(svc.view) : onOpenAuth('signup')
                      }
                    >
                      {hasPage ? 'Explore page' : 'Inquire'}
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
          <footer>
            <h2>Ready when you are.</h2>
            <button
              type="button"
              className="btn"
              onClick={() => onOpenAuth('signup')}
            >
              Get started
            </button>
            <div className="giant">Foundpier</div>
          </footer>
        </div>
      )}

      {/* Bespoke IT Service Page: Web & App Development */}
      {activeView === 'web-app-development' && (
        <Suspense
          fallback={
            <div className="wad-loading">
              <span>Loading Web &amp; App Development…</span>
            </div>
          }
        >
          <WebAppDevPage
            onRequestQuote={() => onOpenAuth('signup')}
            onNavigate={(view, anchor) => navigateTo(view, anchor)}
          />
        </Suspense>
      )}

      {/* Bespoke IT Service Page: UI/UX & Product Design */}
      {activeView === 'ui-ux-design' && (
        <Suspense
          fallback={
            <div className="wad-loading">
              <span>Loading UI/UX &amp; Product Design…</span>
            </div>
          }
        >
          <UiUxDesignPage
            onRequestQuote={() => onOpenAuth('signup')}
            onNavigate={(view, anchor) => navigateTo(view, anchor)}
          />
        </Suspense>
      )}

      {/* Individual Business Service Detail Pages */}
      {activeView !== 'index' &&
        activeView !== 'services' &&
        activeView !== 'web-app-development' &&
        activeView !== 'ui-ux-design' &&
        renderServiceDetail(SERVICE_PAGES[activeView])}
    </div>
  );
};
