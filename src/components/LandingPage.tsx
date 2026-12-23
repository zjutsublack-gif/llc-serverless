import React, { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import {
  ALL_SERVICE_LINKS,
  HOME_FAQS,
  HOME_TOOLS,
  LandingViewId,
  MENU_SECTIONS,
  PARALLEL_STEPS,
  SEQUENTIAL_STEPS,
  SERVICE_PAGES,
  STACKING_SERVICE_CARDS,
  ServiceDetailPageData,
  TimelineStep,
} from '../data/landingContent';
import { ServiceCardDeck } from './ServiceCardDeck';

gsap.registerPlugin(ScrollTrigger);

interface LandingPageProps {
  onOpenAuth: (mode: 'login' | 'signup') => void;
}

function parseHash(): { view: LandingViewId; anchor: string } {
  const h = window.location.hash.slice(1);
  if (h.startsWith('p-')) {
    const candidate = h.slice(2) as LandingViewId;
    if (candidate === 'services' || candidate in SERVICE_PAGES) {
      return { view: candidate, anchor: '' };
    }
  }
  return { view: 'index', anchor: h };
}

function formatLocalTime(): string {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export const LandingPage: React.FC<LandingPageProps> = ({ onOpenAuth }) => {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const sceneRef = useRef<HTMLDivElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const lenisRef = useRef<Lenis | null>(null);

  const [activeView, setActiveView] = useState<LandingViewId>(() => parseHash().view);
  const [menuOpen, setMenuOpen] = useState(false);
  const [menuSubKey, setMenuSubKey] = useState<'Services' | 'Company' | null>(null);
  const [openSteps, setOpenSteps] = useState<Record<string, boolean>>({});
  const [localTime, setLocalTime] = useState<string>(() => formatLocalTime());
  const [onLightBar, setOnLightBar] = useState(false);

  // Switch transparent frosted bar text color when hovering over white/pastel bands
  useEffect(() => {
    const checkSurface = () => {
      const root = rootRef.current;
      if (!root) return;
      const barY = 44; // midpoint of the floating header pill
      const lightTargets = root.querySelectorAll('.deck-showcase, header.svc');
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

  // Sync inert attribute on drawer menu when closed
  useEffect(() => {
    const el = menuRef.current;
    if (!el) return;
    if (menuOpen) {
      el.removeAttribute('inert');
    } else {
      el.setAttribute('inert', '');
    }
  }, [menuOpen]);

  // Live local clock in top bar
  useEffect(() => {
    const id = window.setInterval(() => {
      setLocalTime(formatLocalTime());
    }, 15000);
    return () => window.clearInterval(id);
  }, []);

  // Close menu on Escape
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        setMenuSubKey(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Sync hash changes (browser back/forward)
  useEffect(() => {
    const onHashChange = () => {
      const { view, anchor } = parseHash();
      setActiveView(view);
      setMenuOpen(false);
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
    setMenuSubKey(null);
    const nextHash = view === 'index' ? (anchor ? `#${anchor}` : '#top') : `#p-${view}`;
    if (window.location.hash !== nextHash) {
      window.history.pushState({}, '', nextHash);
    }
    setActiveView(view);

    window.setTimeout(() => {
      if (view === 'index' && anchor && anchor !== 'top') {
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
    setMenuSubKey(null);
  }, []);

  const toggleStep = useCallback((id: string) => {
    setOpenSteps((prev) => ({ ...prev, [id]: !prev[id] }));
  }, []);

  // 3D hero tilt (flattens on scroll, follows mouse)
  useEffect(() => {
    if (activeView !== 'index') return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const onScroll = () => {
      sceneRef.current?.style.setProperty('--tilt', `${Math.max(0, 22 - window.scrollY / 20)}deg`);
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!sceneRef.current) return;
      sceneRef.current.style.setProperty('--mx', `${(e.clientX / window.innerWidth - 0.5) * 10}deg`);
      sceneRef.current.style.setProperty('--my', `${(0.5 - e.clientY / window.innerHeight) * 6}deg`);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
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
    lenis.on('scroll', ScrollTrigger.update);
    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    const ctx = gsap.context(() => {
      if (activeView === 'index') {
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
          <div className="giant">Foundra</div>
        </footer>
      </div>
    );
  };

  return (
    <div ref={rootRef} className={`foundra-landing${menuOpen ? ' menu-open' : ''}`}>
      {/* Floating glass top bar */}
      <div className={`bar${onLightBar ? ' on-light' : ''}`}>
        <a
          className="logo"
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            navigateTo('index', 'top');
          }}
        >
          ✱ Foundra
        </a>
        <span className="clock">
          <b>{localTime}</b>Your local time
        </span>
        <button
          type="button"
          className="signin-link"
          onClick={() => onOpenAuth('login')}
        >
          Sign in
        </button>
        <button
          type="button"
          className="btn"
          onClick={() => onOpenAuth('signup')}
        >
          Get started
        </button>
        <button
          type="button"
          className="burger"
          aria-expanded={menuOpen}
          aria-controls="foundra-landing-menu"
          onClick={() => {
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

      {/* Sliding drawer menu */}
      <div
        ref={menuRef}
        className={`menu${menuSubKey ? ' deep' : ''}`}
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
          <div className="view sub">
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
          </div>
        </div>
        <p>US company formation and banking, from anywhere.</p>
      </div>

      {/* Main Landing Page */}
      {activeView === 'index' && (
        <div className="page">
          <header className="hero" id="top">
            <div className="orb a" />
            <div className="orb b" />
            <div className="orb c" />
            <h1>Your US company, built from anywhere.</h1>
            <p>Form, register and bank your US company from one place.</p>
            <button
              type="button"
              className="btn"
              onClick={() => onOpenAuth('signup')}
            >
              Start your company
            </button>
            <div className="stage">
              <div className="scene" ref={sceneRef}>
                <div className="panel">
                  <aside>
                    <b>✱ Foundra</b>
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

          <ServiceCardDeck onNavigate={(view, anchor) => navigateTo(view, anchor)} />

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
                Foundra offers a wide selection of business-related services in the US,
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
                <b>✱ Foundra</b>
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

          <section id="faq">
            <h2>Common questions</h2>
            {HOME_FAQS.map((faq) => (
              <details key={faq.q}>
                <summary>{faq.q}</summary>
                <p>{faq.a}</p>
              </details>
            ))}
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
            <div className="giant">Foundra</div>
          </footer>
        </div>
      )}

      {/* All Services Index Page */}
      {activeView === 'services' && (
        <div className="page">
          <section className="svc-all hover-list">
            <h1>Services</h1>
            <p className="lead">Everything to form and run your US company.</p>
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
          <footer>
            <h2>Ready when you are.</h2>
            <button
              type="button"
              className="btn"
              onClick={() => onOpenAuth('signup')}
            >
              Get started
            </button>
            <div className="giant">Foundra</div>
          </footer>
        </div>
      )}

      {/* Individual Service Detail Pages */}
      {activeView !== 'index' &&
        activeView !== 'services' &&
        renderServiceDetail(SERVICE_PAGES[activeView])}
    </div>
  );
};
