import React, { useState, useEffect, useLayoutEffect, useCallback, useRef } from 'react';
import { Menu, X, Check } from 'lucide-react';

// Reusable luxury motion constants
const LUXURY_EASE = 'power3.out';
const LUXURY_EXPO = 'expo.out';

// Dynamically load GSAP & ScrollTrigger from CDN to avoid bundler errors
let gsapLoadPromise = null;
function loadGSAP() {
  if (typeof window === 'undefined') return Promise.resolve(null);
  if (window.gsap && window.ScrollTrigger) {
    window.gsap.registerPlugin(window.ScrollTrigger);
    return Promise.resolve({ gsap: window.gsap, ScrollTrigger: window.ScrollTrigger });
  }
  if (gsapLoadPromise) return gsapLoadPromise;

  const loadScript = (src) =>
    new Promise((resolve, reject) => {
      const existing = document.querySelector(`script[src="${src}"]`);
      if (existing) {
        if (existing.dataset.loaded === 'true') return resolve();
        existing.addEventListener('load', resolve, { once: true });
        existing.addEventListener('error', reject, { once: true });
        return;
      }
      const script = document.createElement('script');
      script.src = src;
      script.async = true;
      script.onload = () => {
        script.dataset.loaded = 'true';
        resolve();
      };
      script.onerror = reject;
      document.head.appendChild(script);
    });

  gsapLoadPromise = loadScript('https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js')
    .then(() => loadScript('https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/ScrollTrigger.min.js'))
    .then(() => {
      if (window.gsap && window.ScrollTrigger) {
        window.gsap.registerPlugin(window.ScrollTrigger);
        return { gsap: window.gsap, ScrollTrigger: window.ScrollTrigger };
      }
      return null;
    })
    .catch(() => null);

  return gsapLoadPromise;
}

// Custom hook for clean GSAP lifecycle + reduced motion support
function useEditorialGSAP(setupFn, deps = []) {
  const scopeRef = useRef(null);

  useLayoutEffect(() => {
    const scope = scopeRef.current;
    if (!scope) return;

    let cancelled = false;
    let mm = null;
    let ctx = null;
    let refreshTimer = null;

    loadGSAP().then((lib) => {
      if (cancelled || !lib || !scopeRef.current) return;
      const { gsap, ScrollTrigger } = lib;

      mm = gsap.matchMedia();
      ctx = gsap.context(() => {
        mm.add('(prefers-reduced-motion: no-preference)', () => {
          setupFn(scope, { gsap, ScrollTrigger });
        });
      }, scope);

      refreshTimer = setTimeout(() => {
        ScrollTrigger.refresh();
      }, 120);
    });

    return () => {
      cancelled = true;
      if (refreshTimer) clearTimeout(refreshTimer);
      if (mm) mm.revert();
      if (ctx) ctx.revert();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return scopeRef;
}

// ============================================================================
// NAVIGATION & DATA CONSTANTS
// ============================================================================
const NAV_ITEMS = [
  { label: 'HOME', path: '/' },
  { label: 'OUR PHILOSOPHY', path: '/philosophy' },
  { label: 'MENU', path: '/menu' },
  { label: 'THE EXPERIENCE', path: '/experience' },
  { label: 'JOURNAL', path: '/journal' },
  { label: 'RESERVATIONS', path: '/reservations' },
];

const IMAGES = {
  diningRoom:
    'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1600&q=85',
  tastingDish:
    'https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1200&q=85',
  eveningDressing:
    'https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=1200&q=85',
  intimateSalon:
    'https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?auto=format&fit=crop&w=1200&q=85',
  trufflePasta:
    'https://images.unsplash.com/photo-1473093295043-cdd812d0e601?auto=format&fit=crop&w=1600&q=85',
  chefHearth:
    'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&w=1400&q=85',
  chefPortrait:
    'https://images.unsplash.com/photo-1583394293214-28ded15ee548?auto=format&fit=crop&w=600&q=85',
  menuBook:
    'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=1200&q=85',
  glazedSweetbread:
    'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1200&q=85',
  cocktailSmoke:
    'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?auto=format&fit=crop&w=1200&q=85',
  experienceHero:
    'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1600&q=85',
  privateDining:
    'https://images.unsplash.com/photo-1528605248644-14dd04022da1?auto=format&fit=crop&w=1400&q=85',
  blackTruffles:
    'https://images.unsplash.com/photo-1600891964092-4316c288032e?auto=format&fit=crop&w=1400&q=85',
  cellarWine:
    'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?auto=format&fit=crop&w=1200&q=85',
  candlelightArchitecture:
    'https://images.unsplash.com/photo-1519167758481-83f550bb49b3?auto=format&fit=crop&w=1200&q=85',
};

const CAROUSEL_SLIDES = [
  {
    eyebrow: 'SIGNATURE CHAPTER · 03',
    title: 'Truffle Reverie',
    description:
      'Aged Comté agnolotti finished tableside with Périgord black truffle and bone-marrow jus.',
    image: IMAGES.trufflePasta,
  },
  {
    eyebrow: 'SIGNATURE CHAPTER · 04',
    title: 'Glazed Sweetbread',
    description:
      'Brioche-crusted ris de veau rested over white-oak embers with wild violet and vin jaune foam.',
    image: IMAGES.glazedSweetbread,
  },
  {
    eyebrow: 'SIGNATURE CHAPTER · 09',
    title: "L'Heure Bleue",
    description:
      'Aged Armagnac infused with smoked pear essence, roasted chicory, and beeswax.',
    image: IMAGES.cocktailSmoke,
  },
];

const MENU_DATA = {
  'TASTING MENU': [
    { num: '01', title: 'Oyster in Smoked Dashi', desc: 'Cancale No. 2 oyster, charred leek oil, sea buckthorn.' },
    { num: '02', title: 'Scallop & White Almond', desc: 'Hand-dived Erquy scallop, fermented almond velouté, finger lime.' },
    { num: '03', title: 'Truffle Reverie', desc: 'Comté agnolotti, Périgord black truffle, tableside marrow jus.' },
    { num: '04', title: 'Ember Roasted Breton Turbot', desc: 'Birch-coal glaze, sea fennel emulsion, white asparagus.' },
    { num: '05', title: 'Saddle of Jura Venison', desc: 'Juniper smoke, blackcurrant reduction, salt-baked celeriac.' },
    { num: '06', title: 'Smoked Buckwheat & Dark Cacao', desc: '75% single-estate ganache, roasted buckwheat praline, fleur de sel.' },
  ],
  'CELLAR PAIRINGS': [
    { num: '01', title: 'Champagne Selosse Initial', desc: 'Blanc de Blancs Grand Cru · Avize, disgorged 2024.' },
    { num: '02', title: 'Meursault Les Narvaux 2019', desc: 'Domaine Vincent Girardin · Mineral tension, toasted hazelnut.' },
    { num: '03', title: 'Arbois Savagnin Ouillé 2018', desc: 'Domaine du Pélican · Citrus pith, saline mountain finish.' },
    { num: '04', title: 'Côte-Rôtie Brune et Blonde', desc: 'E. Guigal · Smoked olive, wild blackberry, cracked pepper.' },
  ],
  'BOTANICAL INFUSIONS': [
    { num: '01', title: 'Cold-Brewed Fig Leaf & Yuzu', desc: 'Bright coastal salinity balanced by green orchard aroma.' },
    { num: '02', title: 'Roasted Barley & Smoked Pear', desc: 'Distilled in copper alembic with dry autumn tannin.' },
    { num: '03', title: 'Blackcurrant Leaf & Verjus', desc: 'Crisp acidity designed for ember-roasted fish and game.' },
    { num: '04', title: 'Toasted Chicory & Cacao Husk', desc: 'Served lightly chilled alongside our final cacao course.' },
  ],
};

const JOURNAL_NOTES = [
  {
    id: 'jura-whites',
    category: 'CELLAR',
    date: '12 DEC 2026',
    title: 'Oxidative Jura Whites & Aged Comté',
    excerpt:
      'Sommelier Clara Vance on pairing sous-voile Savagnin with thirty-six-month alpine cheeses.',
    issue: 'ISSUE IV · PAGE 14',
    featuredImageCard: true,
    image: IMAGES.cellarWine,
  },
  {
    id: 'candlelight-stillness',
    category: 'ARCHITECTURE',
    date: '28 NOV 2026',
    title: 'Designing for Candlelight & Stillness',
    excerpt:
      'How Noir Saint-Laurent marble and acoustic wool soften the acoustics of an intimate dining room.',
    issue: 'ISSUE IV · PAGE 22',
    featuredImageCard: true,
    image: IMAGES.candlelightArchitecture,
  },
  {
    id: 'stoneware-amphorae',
    category: 'KITCHEN',
    date: '04 NOV 2026',
    title: 'Fourteen Months in Stoneware Amphorae',
    excerpt:
      'Inside our fermentation cellar: roasted mushroom garums, black garlic, and preserved sea buckthorn.',
    issue: 'ISSUE III · PAGE 08',
    featuredImageCard: false,
  },
  {
    id: 'botanical-hydrosols',
    category: 'CELLAR',
    date: '19 OCT 2026',
    title: 'Botanical Hydrosols & Zero-Proof Craft',
    excerpt:
      'Building tannin, length, and aromatic tension without alcohol through copper-alembic distillation.',
    issue: 'ISSUE III · PAGE 31',
    featuredImageCard: false,
  },
];

function Header({ currentPath, navigate }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const headerRef = useRef(null);
  const drawerRef = useRef(null);

  const handleNav = (path) => {
    navigate(path);
    setMobileOpen(false);
  };

  useLayoutEffect(() => {
    let cancelled = false;
    let mm = null;
    let ctx = null;

    loadGSAP().then((lib) => {
      if (cancelled || !lib || !headerRef.current) return;
      const { gsap } = lib;
      mm = gsap.matchMedia();
      ctx = gsap.context(() => {
        mm.add('(prefers-reduced-motion: no-preference)', () => {
          gsap.from('.js-header-item', {
            y: -10,
            opacity: 0,
            duration: 0.75,
            stagger: 0.05,
            ease: LUXURY_EASE,
            clearProps: 'transform,opacity',
          });
        });
      }, headerRef);
    });

    return () => {
      cancelled = true;
      if (mm) mm.revert();
      if (ctx) ctx.revert();
    };
  }, []);

  useLayoutEffect(() => {
    if (!drawerRef.current) return;
    let cancelled = false;
    let mm = null;
    let ctx = null;

    loadGSAP().then((lib) => {
      if (cancelled || !lib || !drawerRef.current) return;
      const { gsap } = lib;
      mm = gsap.matchMedia();
      ctx = gsap.context(() => {
        mm.add('(prefers-reduced-motion: no-preference)', () => {
          if (mobileOpen) {
            gsap.fromTo(
              drawerRef.current,
              { opacity: 0, y: -8 },
              { opacity: 1, y: 0, duration: 0.35, ease: LUXURY_EASE }
            );
            gsap.fromTo(
              '.js-mobile-nav-item',
              { opacity: 0, x: -10 },
              {
                opacity: 1,
                x: 0,
                duration: 0.4,
                stagger: 0.045,
                ease: LUXURY_EASE,
                delay: 0.05,
              }
            );
          }
        });
      }, drawerRef);
    });

    return () => {
      cancelled = true;
      if (mm) mm.revert();
      if (ctx) ctx.revert();
    };
  }, [mobileOpen]);

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-50 w-full bg-[#12110F]/95 backdrop-blur-sm border-b border-white/[0.12]"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 md:px-12 h-20 flex items-center justify-between">
        {/* Left: Wordmark + Micro-label */}
        <button
          onClick={() => handleNav('/')}
          className="js-header-item flex items-baseline gap-3 text-left group focus:outline-none min-h-[44px] items-center"
        >
          <span className="font-serif text-2xl sm:text-3xl tracking-[0.06em] text-[#F2EDE4] transition-opacity duration-300 group-hover:opacity-80">
            NOIRÉ
          </span>
          <span className="hidden sm:inline-block font-sans text-[11px] tracking-[0.2em] text-[#9E988E] uppercase">
            PARIS · TWO MICHELIN STARS
          </span>
        </button>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-8">
          {NAV_ITEMS.map((item) => {
            const isActive = currentPath === item.path;
            return (
              <button
                key={item.path}
                onClick={() => handleNav(item.path)}
                aria-current={isActive ? 'page' : undefined}
                className={`js-header-item relative font-sans text-[11px] tracking-[0.2em] uppercase transition-colors duration-300 py-2 ${
                  isActive ? 'text-[#F2EDE4]' : 'text-[#9E988E] hover:text-[#F2EDE4]'
                }`}
              >
                {item.label}
                {isActive && (
                  <span className="absolute left-0 right-0 bottom-0 h-px bg-[#C9A96E]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Mobile Hamburger */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="js-header-item lg:hidden p-3 -mr-2 text-[#F2EDE4] focus:outline-none transition-transform duration-300 active:scale-95 min-w-[44px] min-h-[44px] flex items-center justify-center"
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X size={26} strokeWidth={1.5} /> : <Menu size={26} strokeWidth={1.5} />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div
          ref={drawerRef}
          role="dialog"
          aria-label="Mobile navigation"
          className="lg:hidden bg-[#12110F] border-b border-white/[0.12] px-6 py-8"
        >
          <div className="flex flex-col gap-2">
            {NAV_ITEMS.map((item) => {
              const isActive = currentPath === item.path;
              return (
                <button
                  key={item.path}
                  onClick={() => handleNav(item.path)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`js-mobile-nav-item text-left font-sans text-sm tracking-[0.18em] uppercase py-4 border-b transition-colors duration-300 ${
                    isActive
                      ? 'text-[#F2EDE4] border-[#F2EDE4]/40'
                      : 'text-[#9E988E] border-white/[0.08] hover:text-[#F2EDE4]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
}

// ============================================================================
// FOOTER
// ============================================================================
function Footer({ navigate }) {
  return (
    <footer className="w-full bg-[#12110F] text-[#F2EDE4] border-t border-white/[0.12] px-6 md:px-12 py-14">
      <div className="max-w-[1440px] mx-auto grid grid-cols-1 md:grid-cols-3 gap-10 items-start">
        <div>
          <p className="font-serif text-3xl tracking-[0.06em] mb-2">NOIRÉ</p>
          <p className="font-sans text-sm text-[#9E988E]">
            An intimate expression of modern gastronomy.
          </p>
        </div>
        <div className="font-sans text-sm text-[#9E988E] space-y-1.5">
          <p className="text-[11px] tracking-[0.2em] uppercase text-[#F2EDE4] mb-2">
            ADDRESS &amp; HOURS
          </p>
          <p className="text-[#F2EDE4]">14 Rue de l&apos;Université, 75007 Paris</p>
          <p>Wednesday – Sunday · 19:00 – 23:30</p>
          <p>+33 1 42 68 55 10</p>
        </div>
        <div className="md:text-right font-sans text-sm text-[#9E988E]">
          <p className="text-[11px] tracking-[0.2em] uppercase text-[#F2EDE4] mb-3">
            NAVIGATION
          </p>
          <div className="flex flex-wrap md:justify-end gap-x-5 gap-y-3 mb-5">
            <button onClick={() => navigate('/philosophy')} className="hover:text-[#F2EDE4] transition-colors py-1">
              Philosophy
            </button>
            <button onClick={() => navigate('/menu')} className="hover:text-[#F2EDE4] transition-colors py-1">
              Menu
            </button>
            <button onClick={() => navigate('/experience')} className="hover:text-[#F2EDE4] transition-colors py-1">
              Experience
            </button>
            <button onClick={() => navigate('/journal')} className="hover:text-[#F2EDE4] transition-colors py-1">
              Journal
            </button>
            <button onClick={() => navigate('/reservations')} className="hover:text-[#F2EDE4] transition-colors py-1">
              Reservations
            </button>
          </div>
          <p className="text-xs text-[#9E988E]/70">© 2026 NOIRÉ Paris.</p>
        </div>
      </div>
    </footer>
  );
}

// ============================================================================
// PAGE 1: HOME
// ============================================================================
function HomePage({ navigate }) {
  const [slideIdx, setSlideIdx] = useState(0);
  const [formState, setFormState] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    email: '',
  });
  const [submitted, setSubmitted] = useState(false);

  const currentSlide = CAROUSEL_SLIDES[slideIdx];

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  const scopeRef = useEditorialGSAP((scope, { gsap }) => {
    gsap.from('.js-home-wordmark', {
      y: 30,
      opacity: 0,
      duration: 1.0,
      ease: LUXURY_EXPO,
    });
    gsap.from('.js-home-hero-img', {
      scale: 1.06,
      duration: 1.4,
      ease: LUXURY_EXPO,
    });
    gsap.from('.js-home-hero-copy', {
      y: 22,
      opacity: 0,
      duration: 0.9,
      stagger: 0.12,
      delay: 0.2,
      ease: LUXURY_EASE,
    });
    gsap.from('.js-home-info-card', {
      y: 28,
      opacity: 0,
      duration: 0.85,
      stagger: 0.12,
      ease: LUXURY_EASE,
      scrollTrigger: { trigger: '.js-home-info-grid', start: 'top 82%', once: true },
    });
    gsap.to('.js-home-parallax-img', {
      yPercent: 10,
      ease: 'none',
      scrollTrigger: {
        trigger: '.js-home-carousel-section',
        start: 'top bottom',
        end: 'bottom top',
        scrub: 0.6,
      },
    });
    gsap.from('.js-home-split-left', {
      y: 24,
      opacity: 0,
      duration: 0.9,
      ease: LUXURY_EASE,
      scrollTrigger: { trigger: '.js-home-split-section', start: 'top 80%', once: true },
    });
    gsap.from('.js-home-quote', {
      y: 20,
      opacity: 0,
      duration: 0.9,
      ease: LUXURY_EASE,
      scrollTrigger: { trigger: '.js-home-quote-section', start: 'top 82%', once: true },
    });
  }, []);

  return (
    <div ref={scopeRef} className="w-full overflow-hidden">
      {/* HERO */}
      <section className="w-full bg-[#12110F] text-[#F2EDE4] pt-6 md:pt-12">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 md:px-12 pb-5 md:pb-8">
          <h1 className="js-home-wordmark font-serif text-[clamp(3.8rem,15vw,9.5rem)] leading-[0.88] tracking-[0.02em] font-light text-[#F2EDE4]">
            NOIRÉ
          </h1>
        </div>

        <div className="relative w-full min-h-[72svh] md:h-[72vh] overflow-hidden">
          <img
            src={IMAGES.diningRoom}
            alt="NOIRÉ intimate candlelit dining room"
            decoding="async"
            className="js-home-hero-img absolute inset-0 w-full h-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#12110F]/92 via-[#12110F]/45 to-transparent" />

          <div className="relative z-10 min-h-[72svh] md:h-full max-w-[1440px] mx-auto px-5 sm:px-8 md:px-12 pb-10 md:pb-14 pt-28 flex flex-col justify-end md:flex-row md:items-end md:justify-between gap-6">
            <p className="js-home-hero-copy font-serif italic text-2xl sm:text-3xl text-[#F2EDE4] max-w-md leading-snug">
              An intimate expression of modern gastronomy.
            </p>
            <div className="js-home-hero-copy flex flex-col items-start gap-5 max-w-sm">
              <p className="font-sans text-sm leading-relaxed text-[#F2EDE4]/90">
                Twenty-four seats framed in dark marble and candlelight, serving a single seasonal
                tasting menu Wednesday through Sunday.
              </p>
              <button
                onClick={() => navigate('/reservations')}
                className="w-full sm:w-auto bg-[#F2EDE4] text-[#12110F] px-8 py-4 font-sans text-xs tracking-[0.2em] uppercase hover:bg-white transition-colors min-h-[48px]"
              >
                Reserve a Table
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* BEFORE YOUR EVENING */}
      <section className="w-full bg-[#ECE7DD] text-[#161513] py-16 md:py-28 px-5 sm:px-8 md:px-12">
        <div className="max-w-[1440px] mx-auto">
          <div className="text-center max-w-xl mx-auto mb-12 md:mb-16">
            <p className="font-sans text-[11px] tracking-[0.22em] uppercase text-[#7A746B] mb-3">
              Before Your Visit
            </p>
            <h2 className="font-serif text-4xl sm:text-5xl leading-[1.08] font-normal mb-4">
              What to know
              <br />
              before your evening
            </h2>
            <p className="font-sans text-sm leading-relaxed text-[#5F5A52]">
              To preserve the quiet cadence of the dining room, we share a few brief notes ahead of
              your arrival.
            </p>
          </div>

          <div className="js-home-info-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                title: 'Seasonal Tasting Only',
                desc: 'We offer a single nine-course winter degustation with optional wine or botanical pairings.',
                image: IMAGES.tastingDish,
                bg: 'bg-[#171614]',
              },
              {
                title: 'Evening Attire',
                desc: 'Tailored evening dress is appreciated. The dining room is softly lit and intentionally intimate.',
                image: IMAGES.eveningDressing,
                bg: 'bg-[#1D1C19]',
              },
              {
                title: 'Intimate Salon',
                desc: 'Our private room accommodates six to ten guests with a dedicated sommelier and hearth view.',
                image: IMAGES.intimateSalon,
                bg: 'bg-[#4E262B]',
              },
            ].map((card) => (
              <div
                key={card.title}
                className={`js-home-info-card group ${card.bg} text-[#F2EDE4] flex flex-col overflow-hidden`}
              >
                <div className="h-60 sm:h-64 overflow-hidden">
                  <img
                    src={card.image}
                    alt={card.title}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                </div>
                <div className="p-7 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-serif text-2xl sm:text-3xl mb-2">{card.title}</h3>
                    <p className="font-sans text-sm leading-relaxed text-[#F2EDE4]/85">
                      {card.desc}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SIGNATURE CAROUSEL */}
      <section className="js-home-carousel-section relative w-full min-h-[520px] md:h-[70vh] overflow-hidden bg-[#12110F] text-[#F2EDE4]">
        <img
          key={currentSlide.title}
          src={currentSlide.image}
          alt={currentSlide.title}
          decoding="async"
          className="js-home-parallax-img absolute inset-0 w-full h-[115%] -top-[7%] object-cover object-center"
        />
        <div className="absolute inset-0 bg-[#12110F]/60" />

        <div className="relative z-10 min-h-[520px] md:h-full max-w-[1440px] mx-auto px-5 sm:px-8 md:px-12 py-16 flex flex-col items-center justify-center text-center">
          <p className="font-sans text-[11px] tracking-[0.22em] uppercase text-[#F2EDE4]/85 mb-3">
            {currentSlide.eyebrow}
          </p>
          <h2 className="font-serif text-5xl sm:text-6xl md:text-7xl font-light mb-4">
            {currentSlide.title}
          </h2>
          <p className="font-sans text-sm md:text-base leading-relaxed text-[#F2EDE4]/90 max-w-md mb-8">
            {currentSlide.description}
          </p>
          <button
            onClick={() => navigate('/menu')}
            className="w-full sm:w-auto bg-[#F2EDE4] text-[#12110F] px-8 py-4 font-sans text-xs tracking-[0.2em] uppercase hover:bg-white transition-colors min-h-[48px]"
          >
            View Tasting Menu
          </button>

          <div className="flex items-center gap-4 mt-10">
            {CAROUSEL_SLIDES.map((s, idx) => (
              <button
                key={s.title}
                onClick={() => setSlideIdx(idx)}
                aria-label={`Show ${s.title}`}
                className="py-3 px-1 focus:outline-none"
              >
                <span
                  className={`block h-2 transition-all duration-300 ${
                    idx === slideIdx ? 'w-10 bg-[#F2EDE4]' : 'w-3 bg-[#F2EDE4]/45 hover:bg-[#F2EDE4]/75'
                  }`}
                />
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* OPEN HEARTH SPLIT */}
      <section className="js-home-split-section w-full grid grid-cols-1 lg:grid-cols-2 bg-[#ECE7DD] text-[#161513]">
        <div className="js-home-split-left flex flex-col justify-center px-6 sm:px-10 md:px-16 lg:px-24 py-16 lg:py-28">
          <p className="font-sans text-[11px] tracking-[0.22em] uppercase text-[#7A746B] mb-4">
            Experience · Le Salon Rouge
          </p>
          <h2 className="font-serif text-4xl sm:text-5xl leading-[1.08] mb-5">
            An intimate table
            <br />
            by our open hearth
          </h2>
          <p className="font-sans text-xs tracking-[0.16em] uppercase text-[#4E262B] mb-4">
            6 to 10 Guests · Private Dining
          </p>
          <p className="font-sans text-sm leading-relaxed text-[#5F5A52] max-w-md mb-8">
            Step behind heavy acoustic oak doors into our velvet-draped salon with a dedicated
            sommelier, custom calligraphy menus, and direct sightlines to the white-oak embers.
          </p>
          <div>
            <button
              onClick={() => navigate('/experience')}
              className="w-full sm:w-auto bg-[#12110F] text-[#F2EDE4] px-8 py-4 font-sans text-xs tracking-[0.2em] uppercase hover:bg-[#2A2824] transition-colors min-h-[48px]"
            >
              Discover the Salon
            </button>
          </div>
        </div>
        <div className="h-[380px] sm:h-[460px] lg:h-auto min-h-[460px] overflow-hidden">
          <img
            src={IMAGES.chefHearth}
            alt="Chef Julien Moreau at the open hearth"
            loading="lazy"
            decoding="async"
            className="js-home-split-img w-full h-full object-cover object-top"
          />
        </div>
      </section>

      {/* CHEF QUOTE */}
      <section className="js-home-quote-section w-full bg-[#12110F] text-[#F2EDE4] py-20 md:py-32 px-6">
        <div className="js-home-quote max-w-2xl mx-auto text-center">
          <div className="w-20 h-20 rounded-full overflow-hidden mx-auto mb-6 border border-white/20">
            <img
              src={IMAGES.chefPortrait}
              alt="Chef Julien Moreau"
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover object-top grayscale"
            />
          </div>
          <p className="font-sans text-[11px] tracking-[0.22em] uppercase text-[#9E988E] mb-6">
            A Note from the Kitchen
          </p>
          <blockquote className="font-serif italic text-3xl md:text-4xl leading-[1.3] text-[#F2EDE4] mb-6">
            &ldquo;Cooking is not theatre for its own sake; it is a quiet dialogue between the
            season, the ember, and memory.&rdquo;
          </blockquote>
          <p className="font-sans text-xs tracking-[0.18em] uppercase text-[#9E988E]">
            Julien Moreau · Chef-Patron
          </p>
        </div>
      </section>

      {/* RESERVATION SPLIT */}
      <section className="w-full grid grid-cols-1 lg:grid-cols-2">
        <div className="h-[320px] sm:h-[420px] lg:h-auto min-h-[420px] overflow-hidden bg-[#2E1518]">
          <img
            src={IMAGES.menuBook}
            alt="NOIRÉ leather-bound tasting menu"
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="bg-[#ECE7DD] text-[#161513] px-6 sm:px-10 md:px-16 lg:px-20 py-16 md:py-20 flex flex-col justify-center">
          <p className="font-sans text-[11px] tracking-[0.22em] uppercase text-[#7A746B] mb-2">
            Reservations
          </p>
          <h2 className="font-serif text-4xl sm:text-5xl mb-8">Your table awaits</h2>

          {submitted ? (
            <div className="p-6 border border-[#161513]/20 bg-white/40 flex items-start gap-3">
              <Check size={20} className="mt-0.5 text-[#4E262B] shrink-0" />
              <div>
                <p className="font-serif text-2xl mb-1">Request Received</p>
                <p className="font-sans text-sm text-[#5F5A52]">
                  Our maître d&apos; will confirm your evening shortly via email.
                </p>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6 max-w-md">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label className="block font-sans text-[11px] tracking-[0.18em] uppercase text-[#7A746B] mb-2">
                    First Name
                  </label>
                  <input
                    required
                    value={formState.firstName}
                    onChange={(e) => setFormState({ ...formState, firstName: e.target.value })}
                    placeholder="Camille"
                    className="w-full bg-transparent border-b border-[#161513]/30 py-3 text-base focus:outline-none focus:border-[#161513]"
                  />
                </div>
                <div>
                  <label className="block font-sans text-[11px] tracking-[0.18em] uppercase text-[#7A746B] mb-2">
                    Last Name
                  </label>
                  <input
                    required
                    value={formState.lastName}
                    onChange={(e) => setFormState({ ...formState, lastName: e.target.value })}
                    placeholder="Laurent"
                    className="w-full bg-transparent border-b border-[#161513]/30 py-3 text-base focus:outline-none focus:border-[#161513]"
                  />
                </div>
              </div>
              <div>
                <label className="block font-sans text-[11px] tracking-[0.18em] uppercase text-[#7A746B] mb-2">
                  Phone Number
                </label>
                <input
                  value={formState.phone}
                  onChange={(e) => setFormState({ ...formState, phone: e.target.value })}
                  placeholder="+33 6 12 34 56 78"
                  className="w-full bg-transparent border-b border-[#161513]/30 py-3 text-base focus:outline-none focus:border-[#161513]"
                />
              </div>
              <div>
                <label className="block font-sans text-[11px] tracking-[0.18em] uppercase text-[#7A746B] mb-2">
                  Email
                </label>
                <input
                  required
                  type="email"
                  value={formState.email}
                  onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                  placeholder="camille@domain.fr"
                  className="w-full bg-transparent border-b border-[#161513]/30 py-3 text-base focus:outline-none focus:border-[#161513]"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-[#12110F] text-[#F2EDE4] py-4 font-sans text-xs tracking-[0.2em] uppercase hover:bg-[#2A2824] transition-colors min-h-[48px]"
              >
                Request a Table
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}

// ============================================================================
// PAGE 2: OUR PHILOSOPHY
// ============================================================================
function PhilosophyPage({ navigate }) {
  const scopeRef = useEditorialGSAP((scope, { gsap }) => {
    gsap.from('.js-phil-hero', {
      y: 24,
      opacity: 0,
      duration: 0.9,
      stagger: 0.1,
      ease: LUXURY_EASE,
    });
    gsap.from('.js-phil-discipline', {
      y: 24,
      opacity: 0,
      duration: 0.85,
      stagger: 0.12,
      ease: LUXURY_EASE,
      scrollTrigger: { trigger: '.js-phil-disciplines', start: 'top 82%', once: true },
    });
  }, []);

  return (
    <div ref={scopeRef} className="w-full overflow-hidden">
      {/* HERO */}
      <section className="w-full bg-[#12110F] text-[#F2EDE4] py-16 md:py-24 px-5 sm:px-8 md:px-12">
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6 space-y-6">
            <p className="js-phil-hero font-sans text-[11px] tracking-[0.22em] uppercase text-[#C9A96E]">
              Our Philosophy
            </p>
            <h1 className="js-phil-hero font-serif text-4xl sm:text-5xl md:text-6xl leading-[1.06] font-light">
              Fire, fermentation, and the patience of winter.
            </h1>
            <p className="js-phil-hero font-sans text-sm leading-relaxed text-[#9E988E] max-w-lg">
              At NOIRÉ, luxury is measured not in excess, but in restraint—letting a single wild
              mushroom, a cold-water crustacean, or a drop of aged vinegar speak without
              distraction.
            </p>
          </div>
          <div className="lg:col-span-6 aspect-[4/3] lg:aspect-[5/6] max-h-[600px] overflow-hidden bg-[#1D1C19]">
            <img
              src={IMAGES.chefHearth}
              alt="Chef Julien Moreau over the hearth"
              className="w-full h-full object-cover object-top"
            />
          </div>
        </div>
      </section>

      {/* MANIFESTO */}
      <section className="w-full bg-[#ECE7DD] text-[#161513] py-16 md:py-24 px-5 sm:px-8 md:px-12">
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12">
          <div className="lg:col-span-5">
            <p className="font-sans text-[11px] tracking-[0.22em] uppercase text-[#7A746B] mb-3">
              Manifesto · 2026
            </p>
            <h2 className="font-serif text-4xl sm:text-5xl leading-[1.08] mb-8">
              A kitchen governed by the lunar harvest
            </h2>
            <div className="flex items-center gap-4">
              <img
                src={IMAGES.chefPortrait}
                alt="Julien Moreau"
                className="w-14 h-14 rounded-full object-cover object-top grayscale border border-[#161513]/15"
              />
              <div>
                <p className="font-serif text-xl">Julien Moreau</p>
                <p className="font-sans text-[11px] tracking-[0.16em] uppercase text-[#7A746B]">
                  Chef-Patron &amp; Founder
                </p>
              </div>
            </div>
          </div>
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-8 font-sans text-sm leading-relaxed text-[#5F5A52]">
            <p>
              When we opened NOIRÉ on Rue de l&apos;Université, we stripped away the conventional
              choreography of fine dining. There is no trolley, no tableside spectacle for its own
              sake. Instead, our dining room is lit almost exclusively by beeswax and low brass
              lamps, drawing the eye inward to the plate.
            </p>
            <p>
              Every morning begins with deliveries from seven smallholders across Brittany, the
              Jura, and Périgord. We cure our own garums in stoneware amphorae for fourteen months,
              and cook almost exclusively over seasoned white oak and birch embers.
            </p>
          </div>
        </div>
      </section>

      {/* THREE DISCIPLINES */}
      <section className="js-phil-disciplines w-full bg-[#4E262B] text-[#F2EDE4] py-16 md:py-24 px-5 sm:px-8 md:px-12">
        <div className="max-w-[1440px] mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-white/15 mb-12">
            <h2 className="font-serif text-3xl sm:text-4xl font-light">
              Three disciplines of the house
            </h2>
            <p className="font-sans text-[11px] tracking-[0.2em] uppercase text-[#F2EDE4]/70">
              Terroir · Ember · Cellar
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
            {[
              {
                num: 'I. TERROIR',
                title: 'Single-Origin Provenance',
                desc: 'Line-caught Breton turbot, wild Jura morels, and heritage grains milled in-house forty-eight hours before service.',
              },
              {
                num: 'II. EMBER',
                title: 'The Quiet Hearth',
                desc: 'Slow-resting over white-ash coals imparts a subtle mineral smoke without masking delicate coastal aromatics.',
              },
              {
                num: 'III. CELLAR',
                title: 'Living Vintages',
                desc: 'Four thousand bottles of biodynamic Burgundy, grower Champagne, and oxidative Jura whites curated by Sommelier Clara Vance.',
              },
            ].map((item) => (
              <div key={item.num} className="js-phil-discipline space-y-3">
                <p className="font-sans text-[11px] tracking-[0.2em] uppercase text-[#C9A96E]">
                  {item.num}
                </p>
                <h3 className="font-serif text-2xl sm:text-3xl">{item.title}</h3>
                <p className="font-sans text-sm leading-relaxed text-[#F2EDE4]/85">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PRODUCERS LEDGER */}
      <section className="w-full bg-[#12110F] text-[#F2EDE4] py-16 md:py-24 px-5 sm:px-8 md:px-12">
        <div className="max-w-[1440px] mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <p className="font-sans text-[11px] tracking-[0.22em] uppercase text-[#9E988E] mb-2">
                Winter Ledger
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-light">
                Our Producers &amp; Harvest Windows
              </h2>
            </div>
            <button
              onClick={() => navigate('/menu')}
              className="font-sans text-[11px] tracking-[0.2em] uppercase text-[#C9A96E] border-b border-[#C9A96E]/50 pb-1 self-start sm:self-auto hover:text-[#F2EDE4] transition-colors"
            >
              See How They Appear on the Menu
            </button>
          </div>
          <div className="divide-y divide-white/[0.12] border-t border-b border-white/[0.12]">
            {[
              {
                season: 'NOV – FEB',
                name: 'Tuber Melanosporum',
                detail:
                  'Foraged by the Delmas family in Lalbenque, Quercy; brushed in cold spring water and shaved warm.',
              },
              {
                season: 'YEAR-ROUND',
                name: 'Homard Bleu de Bretagne',
                detail:
                  'Small-boat creel-caught off Audierne, rested in seaweed ice and glazed over birch embers.',
              },
              {
                season: '36 MONTHS',
                name: "Comté d'Alpage",
                detail:
                  'Summer-pasture raw milk wheels aged in the Fort Saint-Antoine cellars of the Jura.',
              },
            ].map((row) => (
              <div
                key={row.name}
                className="py-7 grid grid-cols-1 md:grid-cols-12 gap-4 items-baseline"
              >
                <p className="md:col-span-2 font-sans text-[11px] tracking-[0.18em] uppercase text-[#9E988E]">
                  {row.season}
                </p>
                <h3 className="md:col-span-4 font-serif text-2xl sm:text-3xl">{row.name}</h3>
                <p className="md:col-span-6 font-sans text-sm leading-relaxed text-[#9E988E]">
                  {row.detail}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

// ============================================================================
// PAGE 3: MENU
// ============================================================================
function MenuPage({ navigate }) {
  const tabs = Object.keys(MENU_DATA);
  const [activeTab, setActiveTab] = useState(tabs[0]);
  const items = MENU_DATA[activeTab];

  const scopeRef = useEditorialGSAP(() => {}, [activeTab]);

  return (
    <div ref={scopeRef} className="w-full overflow-hidden">
      {/* HEADER & TABS */}
      <section className="w-full bg-[#12110F] text-[#F2EDE4] py-16 md:py-20 px-5 sm:px-8 md:px-12">
        <div className="max-w-[1440px] mx-auto flex flex-col lg:flex-row lg:items-end justify-between gap-10">
          <div className="max-w-xl">
            <p className="font-sans text-[11px] tracking-[0.22em] uppercase text-[#C9A96E] mb-3">
              Winter Edition · 2026
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl font-light mb-4">
              Menu Dégustation
            </h1>
            <p className="font-sans text-sm leading-relaxed text-[#9E988E] mb-6">
              Nine courses composed around coastal shellfish, aged mountain cheeses, wild game, and
              winter truffles. Served Wednesday to Sunday.
            </p>
            <div className="flex flex-wrap gap-6 font-sans text-xs tracking-[0.16em] uppercase">
              <span className="text-[#F2EDE4]">Tasting Menu · €245</span>
              <span className="text-[#C9A96E]">Cellar Pairing · €155</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {tabs.map((tab) => {
              const isActive = tab === activeTab;
              return (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-5 py-3.5 font-sans text-[11px] tracking-[0.18em] uppercase border transition-colors min-h-[44px] ${
                    isActive
                      ? 'bg-[#F2EDE4] text-[#12110F] border-[#F2EDE4]'
                      : 'bg-transparent text-[#9E988E] border-white/15 hover:text-[#F2EDE4]'
                  }`}
                >
                  {tab}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* DISH LIST */}
      <section className="w-full bg-[#ECE7DD] text-[#161513] py-16 md:py-24 px-5 sm:px-8 md:px-12">
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-4 space-y-4">
            <div className="aspect-[4/3] overflow-hidden bg-[#2E1518]">
              <img
                src={IMAGES.menuBook}
                alt="NOIRÉ printed tasting menu"
                className="w-full h-full object-cover"
              />
            </div>
            <p className="font-sans text-xs leading-relaxed text-[#5F5A52]">
              Our tasting menu evolves weekly with the boats in Audierne and the truffle markets of
              Quercy.
            </p>
          </div>
          <div className="lg:col-span-8 divide-y divide-[#161513]/15 border-t border-b border-[#161513]/15">
            {items.map((item) => (
              <div
                key={item.num + item.title}
                className="py-7 grid grid-cols-12 gap-4 items-baseline hover:bg-black/[0.02] transition-colors px-2"
              >
                <span className="col-span-2 sm:col-span-1 font-sans text-xs tracking-[0.16em] text-[#7A746B]">
                  {item.num}
                </span>
                <div className="col-span-10 sm:col-span-11">
                  <h3 className="font-serif text-2xl sm:text-3xl mb-1">{item.title}</h3>
                  <p className="font-sans text-sm text-[#5F5A52]">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SIGNATURES */}
      <section className="w-full bg-[#12110F] text-[#F2EDE4] py-16 md:py-24 px-5 sm:px-8 md:px-12">
        <div className="max-w-[1440px] mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12">
            <div>
              <p className="font-sans text-[11px] tracking-[0.22em] uppercase text-[#9E988E] mb-2">
                The Selection
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-light">
                Signatures of the Season
              </h2>
            </div>
            <button
              onClick={() => navigate('/reservations')}
              className="w-full sm:w-auto bg-[#F2EDE4] text-[#12110F] px-8 py-4 font-sans text-xs tracking-[0.2em] uppercase hover:bg-white transition-colors min-h-[48px]"
            >
              Reserve a Table
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                num: '03',
                title: 'Truffle Reverie',
                desc: 'Aged Comté agnolotti, winter truffle, bone-marrow jus.',
                image: IMAGES.trufflePasta,
              },
              {
                num: '04',
                title: 'Glazed Sweetbread',
                desc: 'Brioche-crusted ris de veau, wild violet, vin jaune foam.',
                image: IMAGES.glazedSweetbread,
              },
              {
                num: '09',
                title: "L'Heure Bleue",
                desc: 'Aged Armagnac, smoked pear essence, roasted chicory.',
                image: IMAGES.cocktailSmoke,
              },
            ].map((sig) => (
              <div
                key={sig.num}
                className="group bg-[#191815] border border-white/[0.08] overflow-hidden"
              >
                <div className="aspect-[4/3] overflow-hidden">
                  <img
                    src={sig.image}
                    alt={sig.title}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                <div className="p-6">
                  <div className="flex items-baseline justify-between gap-4 mb-2">
                    <h3 className="font-serif text-2xl">{sig.title}</h3>
                    <span className="font-sans text-xs text-[#9E988E]">{sig.num}</span>
                  </div>
                  <p className="font-sans text-sm text-[#9E988E]">{sig.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

// ============================================================================
// PAGE 4: THE EXPERIENCE
// ============================================================================
function ExperiencePage({ navigate }) {
  const scopeRef = useEditorialGSAP(() => {}, []);

  return (
    <div ref={scopeRef} className="w-full overflow-hidden">
      {/* HERO */}
      <section className="relative w-full min-h-[60svh] md:h-[68vh] overflow-hidden bg-[#12110F] text-[#F2EDE4]">
        <img
          src={IMAGES.experienceHero}
          alt="NOIRÉ evening dining room"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#12110F]/92 via-[#12110F]/55 to-transparent" />
        <div className="relative z-10 min-h-[60svh] md:h-full max-w-[1440px] mx-auto px-5 sm:px-8 md:px-12 pb-12 pt-28 flex flex-col justify-end lg:flex-row lg:items-end lg:justify-between gap-6">
          <div className="max-w-2xl">
            <p className="font-sans text-[11px] tracking-[0.22em] uppercase text-[#C9A96E] mb-3">
              The Experience
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl leading-[1.05] font-light">
              An invisible orchestration of light, sound, and hearth.
            </h1>
          </div>
          <p className="font-sans text-sm leading-relaxed text-[#F2EDE4]/85 max-w-sm">
            Designed in veined Noir Saint-Laurent marble, smoked oak, and heavy burgundy velvet,
            NOIRÉ seats twenty-four guests in deliberate stillness.
          </p>
        </div>
      </section>

      {/* FOUR ACTS */}
      <section className="w-full bg-[#ECE7DD] text-[#161513] py-16 md:py-24 px-5 sm:px-8 md:px-12">
        <div className="max-w-[1440px] mx-auto">
          <div className="max-w-xl mb-12">
            <p className="font-sans text-[11px] tracking-[0.22em] uppercase text-[#7A746B] mb-2">
              Cadence of the Evening
            </p>
            <h2 className="font-serif text-4xl sm:text-5xl leading-[1.08]">
              Four acts from threshold to digestif
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 border-t border-[#161513]/15 pt-10">
            {[
              {
                time: '19:00',
                title: 'The Hearth Aperitif',
                desc: 'Guests are welcomed beside the birch-wood fireplace with grower Champagne and warm gougères.',
              },
              {
                time: '19:45',
                title: 'Coastal Prelude',
                desc: 'Cold-water shellfish and raw infusions open the palate in the main candlelit salon.',
              },
              {
                time: '21:15',
                title: 'Hearth & Cellar',
                desc: 'Ember-roasted turbot, Périgord truffle, and aged venison paired with rare Burgundy vintages.',
              },
              {
                time: '22:45',
                title: 'Digestifs in Velvet',
                desc: 'Single-estate dark chocolate, tisanes, and old Armagnac served unhurriedly until midnight.',
              },
            ].map((act) => (
              <div key={act.time} className="space-y-2.5">
                <p className="font-sans text-xs tracking-[0.18em] text-[#4E262B]">{act.time}</p>
                <h3 className="font-serif text-2xl">{act.title}</h3>
                <p className="font-sans text-sm leading-relaxed text-[#5F5A52]">{act.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PRIVATE DINING SPLIT */}
      <section className="w-full grid grid-cols-1 lg:grid-cols-2">
        <div className="h-[340px] sm:h-[440px] lg:h-auto min-h-[440px] overflow-hidden bg-[#12110F]">
          <img
            src={IMAGES.privateDining}
            alt="Le Salon Rouge private dining room"
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="bg-[#4E262B] text-[#F2EDE4] px-6 sm:px-10 md:px-16 lg:px-20 py-16 lg:py-24 flex flex-col justify-center">
          <p className="font-sans text-[11px] tracking-[0.22em] uppercase text-[#C9A96E] mb-3">
            Private Dining · Le Salon Rouge
          </p>
          <h2 className="font-serif text-4xl sm:text-5xl leading-[1.08] mb-5">
            Intimate gatherings for six to ten guests
          </h2>
          <p className="font-sans text-sm leading-relaxed text-[#F2EDE4]/85 max-w-md mb-8">
            Enclosed behind acoustic oak doors, Le Salon Rouge offers a dedicated sommelier, custom
            calligraphy menus, and direct sightlines to Chef Moreau&apos;s hearth.
          </p>
          <div>
            <button
              onClick={() => navigate('/reservations', { partySize: 'PRIVATE SALON' })}
              className="w-full sm:w-auto bg-[#F2EDE4] text-[#12110F] px-8 py-4 font-sans text-xs tracking-[0.2em] uppercase hover:bg-white transition-colors min-h-[48px]"
            >
              Inquire for Private Salon
            </button>
          </div>
        </div>
      </section>

      {/* REFLECTIONS */}
      <section className="w-full bg-[#12110F] text-[#F2EDE4] py-16 md:py-24 px-5 sm:px-8 md:px-12">
        <div className="max-w-[1440px] mx-auto">
          <div className="text-center max-w-lg mx-auto mb-12">
            <p className="font-sans text-[11px] tracking-[0.22em] uppercase text-[#9E988E] mb-2">
              Voices of the Evening
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-light">
              Reflections from the dining room
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                quote:
                  '"The ambient candlelight and unhurried pacing make NOIRÉ feel less like a restaurant and more like an evening in a private collector\'s salon."',
                author: 'Hélène Vasseur',
                pub: 'Le Figaro Gastronomie',
              },
              {
                quote:
                  '"Truffle Reverie alone justifies a journey to the Left Bank. Pure, hushed, architectural precision on every plate."',
                author: 'Marcus Thorne',
                pub: 'Architectural Digest',
              },
              {
                quote:
                  '"Clara Vance\'s Jura and Côte-Rôtie pairings reveal nuances in Moreau\'s ember cookery that linger for days."',
                author: 'Dr. Claire Beaumont',
                pub: 'Revue du Vin de France',
              },
            ].map((item) => (
              <div
                key={item.author}
                className="bg-[#191815] border border-white/[0.08] p-8 flex flex-col justify-between gap-6"
              >
                <p className="font-serif italic text-xl leading-relaxed text-[#F2EDE4]/90">
                  {item.quote}
                </p>
                <div>
                  <p className="font-sans text-xs tracking-[0.16em] uppercase text-[#F2EDE4]">
                    {item.author}
                  </p>
                  <p className="font-sans text-xs text-[#9E988E]">{item.pub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

// ============================================================================
// PAGE 5: JOURNAL
// ============================================================================
function JournalPage() {
  const filters = ['ALL', 'KITCHEN', 'CELLAR', 'ARCHITECTURE'];
  const [activeFilter, setActiveFilter] = useState('ALL');
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);

  const filteredNotes =
    activeFilter === 'ALL'
      ? JOURNAL_NOTES
      : JOURNAL_NOTES.filter((n) => n.category === activeFilter);

  const scopeRef = useEditorialGSAP(() => {}, [activeFilter]);

  return (
    <div ref={scopeRef} className="w-full overflow-hidden">
      {/* HEADER + FEATURED ESSAY */}
      <section className="w-full bg-[#ECE7DD] text-[#161513] py-16 md:py-20 px-5 sm:px-8 md:px-12">
        <div className="max-w-[1440px] mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#161513]/15 mb-12">
            <div>
              <p className="font-sans text-[11px] tracking-[0.22em] uppercase text-[#7A746B] mb-2">
                NOIRÉ Journal · Issue IV
              </p>
              <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl font-normal">
                Dispatches from Kitchen &amp; Cellar
              </h1>
            </div>
            <p className="font-sans text-[11px] tracking-[0.2em] uppercase text-[#7A746B]">
              Winter 2026
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-7 aspect-[16/10] overflow-hidden bg-[#12110F]">
              <img
                src={IMAGES.blackTruffles}
                alt="Winter black truffles from Lalbenque"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="lg:col-span-5 space-y-5">
              <p className="font-sans text-[11px] tracking-[0.2em] uppercase text-[#4E262B]">
                Featured Essay · Kitchen
              </p>
              <h2 className="font-serif text-4xl sm:text-5xl leading-[1.08]">
                Notes on Winter Truffle &amp; Birch Ash
              </h2>
              <p className="font-sans text-sm leading-relaxed text-[#5F5A52]">
                Why Lalbenque&apos;s late-January harvest demands minimal heat, cold-aged butter,
                and a broth reduced over three quiet days.
              </p>
              <p className="font-sans text-[11px] tracking-[0.18em] uppercase text-[#7A746B] pt-2">
                6 min read · By Julien Moreau
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* RECENT NOTES */}
      <section className="w-full bg-[#12110F] text-[#F2EDE4] py-16 md:py-20 px-5 sm:px-8 md:px-12">
        <div className="max-w-[1440px] mx-auto">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-12">
            <h2 className="font-serif text-3xl md:text-4xl font-light">Recent Notes</h2>
            <div className="flex flex-wrap gap-2">
              {filters.map((f) => {
                const isActive = f === activeFilter;
                return (
                  <button
                    key={f}
                    onClick={() => setActiveFilter(f)}
                    className={`px-4 py-2.5 font-sans text-[11px] tracking-[0.18em] uppercase border transition-colors min-h-[44px] ${
                      isActive
                        ? 'bg-[#F2EDE4] text-[#12110F] border-[#F2EDE4]'
                        : 'bg-transparent text-[#9E988E] border-white/15 hover:text-[#F2EDE4]'
                    }`}
                  >
                    {f}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredNotes.map((note) => (
              <article
                key={note.id}
                className="group bg-[#191815] border border-white/[0.08] overflow-hidden flex flex-col"
              >
                {note.featuredImageCard && note.image && (
                  <div className="aspect-[16/10] overflow-hidden">
                    <img
                      src={note.image}
                      alt={note.title}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                )}
                <div className="p-7 flex-1 flex flex-col justify-between gap-6">
                  <div>
                    <div className="flex items-center justify-between gap-4 font-sans text-[11px] tracking-[0.18em] uppercase text-[#9E988E] mb-3">
                      <span className="text-[#C9A96E]">{note.category}</span>
                      <span>{note.date}</span>
                    </div>
                    <h3 className="font-serif text-2xl sm:text-3xl mb-2">{note.title}</h3>
                    <p className="font-sans text-sm leading-relaxed text-[#9E988E]">
                      {note.excerpt}
                    </p>
                  </div>
                  <p className="font-sans text-[11px] tracking-[0.18em] uppercase text-[#F2EDE4]/70">
                    {note.issue}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* NEWSLETTER */}
      <section className="w-full bg-[#ECE7DD] text-[#161513] py-16 md:py-20 px-5 sm:px-8 md:px-12">
        <div className="max-w-xl mx-auto text-center space-y-4">
          <p className="font-sans text-[11px] tracking-[0.22em] uppercase text-[#7A746B]">
            Quarterly Letters
          </p>
          <h2 className="font-serif text-4xl sm:text-5xl">Receive seasonal menu releases</h2>
          <p className="font-sans text-sm text-[#5F5A52]">
            Four letters a year announcing new tasting chapters and private cellar dinners.
          </p>
          {subscribed ? (
            <div className="pt-4 inline-flex items-center gap-2 text-[#4E262B] font-sans text-xs uppercase tracking-[0.18em]">
              <Check size={16} /> Subscribed to Quarterly Letters
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setSubscribed(true);
              }}
              className="pt-4 flex flex-col sm:flex-row gap-3 justify-center"
            >
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your@email.com"
                className="flex-1 bg-transparent border border-[#161513]/25 px-4 py-3 text-base focus:outline-none focus:border-[#161513] min-h-[48px]"
              />
              <button
                type="submit"
                className="bg-[#12110F] text-[#F2EDE4] px-7 py-3 font-sans text-xs tracking-[0.2em] uppercase hover:bg-[#2A2824] transition-colors min-h-[48px]"
              >
                Subscribe
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}

// ============================================================================
// PAGE 6: RESERVATIONS
// ============================================================================
function ReservationsPage({ preselectedParty }) {
  const partyOptions = ['2 GUESTS', '4 GUESTS', '6 GUESTS', 'PRIVATE SALON'];
  const timeOptions = ['19:00', '19:30', '20:30', '21:00'];

  const [party, setParty] = useState(
    preselectedParty && partyOptions.includes(preselectedParty) ? preselectedParty : '2 GUESTS'
  );
  const [date, setDate] = useState('2026-12-30');
  const [time, setTime] = useState('19:30');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');
  const [confirmed, setConfirmed] = useState(false);

  // Sync preselectedParty when navigating from "Inquire for Private Salon"
  useEffect(() => {
    if (preselectedParty && partyOptions.includes(preselectedParty)) {
      setParty(preselectedParty);
    }
  }, [preselectedParty]);

  const scopeRef = useEditorialGSAP(() => {}, []);

  return (
    <div ref={scopeRef} className="w-full overflow-hidden">
      {/* HERO */}
      <section className="w-full bg-[#12110F] text-[#F2EDE4] py-16 md:py-20 px-5 sm:px-8 md:px-12">
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6 space-y-4">
            <p className="font-sans text-[11px] tracking-[0.22em] uppercase text-[#C9A96E]">
              Reservations · Paris
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl font-light">
              Reserve Your Table
            </h1>
            <p className="font-sans text-sm leading-relaxed text-[#9E988E] max-w-md">
              Tables are released sixty days in advance at 10:00 CET. We welcome guests Wednesday
              through Sunday evenings.
            </p>
          </div>
          <div className="lg:col-span-6 aspect-[16/10] overflow-hidden bg-[#1D1C19]">
            <img
              src={IMAGES.diningRoom}
              alt="NOIRÉ dining room tables"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* FORM + SUMMARY */}
      <section className="w-full bg-[#ECE7DD] text-[#161513] py-16 md:py-24 px-5 sm:px-8 md:px-12">
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-7">
            {confirmed ? (
              <div className="p-8 border border-[#161513]/20 bg-white/50 space-y-4">
                <div className="inline-flex items-center gap-2 text-[#4E262B] font-sans text-xs tracking-[0.18em] uppercase">
                  <Check size={18} /> Reservation Request Received
                </div>
                <h2 className="font-serif text-3xl sm:text-4xl">
                  We look forward to welcoming you
                </h2>
                <p className="font-sans text-sm text-[#5F5A52]">
                  A confirmation for {party.toLowerCase()} on {date} at {time} will be sent to{' '}
                  {email || 'your email address'}.
                </p>
                <button
                  onClick={() => setConfirmed(false)}
                  className="bg-[#12110F] text-[#F2EDE4] px-7 py-3.5 font-sans text-xs tracking-[0.2em] uppercase hover:bg-[#2A2824] transition-colors min-h-[48px]"
                >
                  Modify Request
                </button>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setConfirmed(true);
                }}
                className="space-y-8"
              >
                <div>
                  <label className="block font-sans text-[11px] tracking-[0.2em] uppercase text-[#7A746B] mb-3">
                    01 · Party Size
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {partyOptions.map((opt) => (
                      <button
                        type="button"
                        key={opt}
                        onClick={() => setParty(opt)}
                        className={`px-5 py-3 font-sans text-xs tracking-[0.16em] uppercase border transition-colors min-h-[44px] ${
                          party === opt
                            ? 'bg-[#12110F] text-[#F2EDE4] border-[#12110F]'
                            : 'bg-transparent text-[#161513] border-[#161513]/25 hover:border-[#161513]'
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                  <div>
                    <label className="block font-sans text-[11px] tracking-[0.2em] uppercase text-[#7A746B] mb-3">
                      02 · Preferred Date
                    </label>
                    <input
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full bg-transparent border-b border-[#161513]/30 py-3 text-base focus:outline-none focus:border-[#161513]"
                    />
                  </div>
                  <div>
                    <label className="block font-sans text-[11px] tracking-[0.2em] uppercase text-[#7A746B] mb-3">
                      03 · Seating Time
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {timeOptions.map((t) => (
                        <button
                          type="button"
                          key={t}
                          onClick={() => setTime(t)}
                          className={`px-4 py-2.5 font-sans text-xs tracking-[0.14em] border transition-colors min-h-[44px] ${
                            time === t
                              ? 'bg-[#12110F] text-[#F2EDE4] border-[#12110F]'
                              : 'bg-transparent text-[#161513] border-[#161513]/25 hover:border-[#161513]'
                          }`}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-6 pt-2 border-t border-[#161513]/15">
                  <p className="font-sans text-[11px] tracking-[0.2em] uppercase text-[#7A746B]">
                    04 · Guest Details
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <div>
                      <label className="block font-sans text-[11px] tracking-[0.18em] uppercase text-[#7A746B] mb-2">
                        Full Name
                      </label>
                      <input
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Camille Laurent"
                        className="w-full bg-transparent border-b border-[#161513]/30 py-3 text-base focus:outline-none focus:border-[#161513]"
                      />
                    </div>
                    <div>
                      <label className="block font-sans text-[11px] tracking-[0.18em] uppercase text-[#7A746B] mb-2">
                        Email Address
                      </label>
                      <input
                        required
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="camille@domain.fr"
                        className="w-full bg-transparent border-b border-[#161513]/30 py-3 text-base focus:outline-none focus:border-[#161513]"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block font-sans text-[11px] tracking-[0.18em] uppercase text-[#7A746B] mb-2">
                      Dietary Notes or Occasion
                    </label>
                    <input
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Pescatarian adaptation, anniversary table, etc."
                      className="w-full bg-transparent border-b border-[#161513]/30 py-3 text-base focus:outline-none focus:border-[#161513]"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full sm:w-auto bg-[#12110F] text-[#F2EDE4] px-10 py-4 font-sans text-xs tracking-[0.2em] uppercase hover:bg-[#2A2824] transition-colors min-h-[48px]"
                >
                  Confirm Reservation Request
                </button>
              </form>
            )}
          </div>

          <aside className="lg:col-span-5 bg-[#12110F] text-[#F2EDE4] p-8 sm:p-10 space-y-6">
            <div>
              <p className="font-sans text-[11px] tracking-[0.22em] uppercase text-[#C9A96E] mb-2">
                Evening Summary
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-light">Menu Dégustation</h2>
            </div>
            <div className="divide-y divide-white/[0.12] border-t border-b border-white/[0.12] font-sans text-sm">
              <div className="py-4 flex justify-between gap-4">
                <span className="text-[#9E988E]">Party</span>
                <span className="capitalize">{party.toLowerCase()}</span>
              </div>
              <div className="py-4 flex justify-between gap-4">
                <span className="text-[#9E988E]">Date</span>
                <span>{date}</span>
              </div>
              <div className="py-4 flex justify-between gap-4">
                <span className="text-[#9E988E]">Seating</span>
                <span>{time}</span>
              </div>
              <div className="py-4 flex justify-between gap-4">
                <span className="text-[#9E988E]">Tasting Menu</span>
                <span className="text-[#C9A96E]">€245 / guest</span>
              </div>
            </div>
            <p className="font-sans text-xs leading-relaxed text-[#9E988E]">
              Cancellations or party adjustments are accepted without fee up to 48 hours prior to
              your seating.
            </p>
          </aside>
        </div>
      </section>
    </div>
  );
}

// ============================================================================
// MAIN APP SHELL WITH HASH ROUTING & PAGE TRANSITIONS
// ============================================================================
export default function App() {
  const getInitialPath = () => {
    const hash = window.location.hash.replace(/^#/, '');
    if (NAV_ITEMS.some((i) => i.path === hash)) return hash;
    return '/';
  };

  const [currentPath, setCurrentPath] = useState(getInitialPath);
  const [preselectedParty, setPreselectedParty] = useState(null);
  const mainRef = useRef(null);

  // Inject Google Fonts & SEO/metadata cleanly
  useEffect(() => {
    const id = 'noire-google-fonts';
    if (!document.getElementById(id)) {
      const link = document.createElement('link');
      link.id = id;
      link.rel = 'stylesheet';
      link.href =
        'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400;1,500&family=Inter:wght@300;400;500;600&display=swap';
      document.head.appendChild(link);
    }

    const ensureMeta = (name, content) => {
      let tag = document.querySelector(`meta[name="${name}"]`);
      if (!tag) {
        tag = document.createElement('meta');
        tag.setAttribute('name', name);
        document.head.appendChild(tag);
      }
      tag.setAttribute('content', content);
    };

    const metaByPath = {
      '/': {
        title: 'NOIRÉ — Two Michelin Stars, Paris',
        desc: 'An intimate expression of modern gastronomy on Rue de l’Université, Paris.',
      },
      '/philosophy': {
        title: 'Our Philosophy — NOIRÉ Paris',
        desc: 'Fire, fermentation, and the patience of winter at NOIRÉ.',
      },
      '/menu': {
        title: 'Menu Dégustation — NOIRÉ Paris',
        desc: 'Seasonal tasting menu, cellar pairings, and botanical infusions.',
      },
      '/experience': {
        title: 'The Experience — NOIRÉ Paris',
        desc: 'Four acts of the evening and private dining in Le Salon Rouge.',
      },
      '/journal': {
        title: 'Journal — NOIRÉ Paris',
        desc: 'Dispatches from the kitchen, cellar, and architecture of NOIRÉ.',
      },
      '/reservations': {
        title: 'Reservations — NOIRÉ Paris',
        desc: 'Reserve a table or inquire for Le Salon Rouge at NOIRÉ Paris.',
      },
    };

    const currentMeta = metaByPath[currentPath] || metaByPath['/'];
    document.title = currentMeta.title;
    ensureMeta('description', currentMeta.desc);
    ensureMeta('theme-color', '#12110F');
  }, [currentPath]);

  const navigate = useCallback((path, options = {}) => {
    if (options.partySize) {
      setPreselectedParty(options.partySize);
    }
    window.location.hash = path;
    setCurrentPath(path);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const renderPage = () => {
    switch (currentPath) {
      case '/philosophy':
        return <PhilosophyPage navigate={navigate} />;
      case '/menu':
        return <MenuPage navigate={navigate} />;
      case '/experience':
        return <ExperiencePage navigate={navigate} />;
      case '/journal':
        return <JournalPage />;
      case '/reservations':
        return <ReservationsPage preselectedParty={preselectedParty} />;
      case '/':
      default:
        return <HomePage navigate={navigate} />;
    }
  };

  return (
    <div
      className="min-h-screen flex flex-col bg-[#12110F] text-[#F2EDE4] antialiased overflow-x-clip selection:bg-[#4E262B] selection:text-[#F2EDE4]"
      style={{
        fontFamily: "'Inter', sans-serif",
      }}
    >
      <style>{`
        .font-serif { font-family: 'Cormorant Garamond', Georgia, serif; }
        .font-sans { font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif; }
        html, body { margin: 0; padding: 0; overflow-x: hidden; background-color: #12110F; }
        button:focus-visible, input:focus-visible { outline: 1px solid #C9A96E; outline-offset: 2px; }
      `}</style>

      <Header currentPath={currentPath} navigate={navigate} />
      <main ref={mainRef} className="flex-1 w-full">
        {renderPage()}
      </main>
      <Footer navigate={navigate} />
    </div>
  );
}
