import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { usePageMeta, useSite } from '../context/SiteContext.tsx';
import {
  ICON_SHEET_STILL_URL,
  ICON_SHEET_VIDEO_URL,
  IconSheetRenderer,
  LoopPair,
} from '../components/nightward/VideoLoopEngine.ts';
import {
  HeroLayersIcon,
  PartnerLogoMark,
  VaultArrow,
} from '../components/nightward/VaultPrimitives.tsx';
import HeroRoboticAiCanvas from '../components/three/HeroRoboticAiCanvas.tsx';

declare global {
  interface Window {
    __REC?: boolean;
    __loops?: {
      hero: LoopPair | null;
      icons: LoopPair | null;
      draw: (phase?: number) => void;
    };
  }
}

const SLIDE_STEPS = [13, 63, 69, 66, 57, 47, 40, 32, 26, 22, 17, 13, 10, 7, 5, 3, 1];
const RISE_STEPS = [87, 71, 61, 51, 42, 34, 28, 21, 17, 13, 9, 6, 5, 2, 1];

function buildSlideKeyframes(distanceU: number): Keyframe[] {
  const total = SLIDE_STEPS.reduce((a, b) => a + b, 0);
  let acc = 0;
  const frames: Keyframe[] = [{ transform: `translateX(calc(${-distanceU} * var(--u)))` }];
  for (const step of SLIDE_STEPS) {
    acc += step;
    const rem = 1 - acc / total;
    frames.push({ transform: `translateX(calc(${(-distanceU * rem).toFixed(2)} * var(--u)))` });
  }
  return frames;
}

function buildRiseKeyframes(distanceU: number): Keyframe[] {
  const total = RISE_STEPS.reduce((a, b) => a + b, 0);
  let acc = 0;
  const frames: Keyframe[] = [{ transform: `translateY(calc(${distanceU} * var(--u)))` }];
  for (const step of RISE_STEPS) {
    acc += step;
    const rem = 1 - acc / total;
    frames.push({ transform: `translateY(calc(${(distanceU * rem).toFixed(2)} * var(--u)))` });
  }
  return frames;
}

interface FeaturedCardSpec {
  num: string;
  titleLines: string[];
  twoLine?: boolean;
  description: string;
  to: string;
  cropX: number;
  posterX: string;
}

const FEATURED_CARDS: FeaturedCardSpec[] = [
  {
    num: '/01',
    titleLines: ['Web & Software'],
    description:
      'Custom websites, enterprise portals, e-commerce and full-stack software built cleanly for growth.',
    to: '/services/web-and-software',
    cropX: 109,
    posterX: '7.79%',
  },
  {
    num: '/02',
    titleLines: ['AI & Workflow', 'Automation'],
    twoLine: true,
    description:
      'Intelligent chatbots, voice agents and WhatsApp automation that keep your operations moving around the clock.',
    to: '/services/ai-and-automation',
    cropX: 690,
    posterX: '49.29%',
  },
  {
    num: '/03',
    titleLines: ['ERP & Cloud'],
    description:
      'Scalable ERP systems, mobile apps and resilient cloud infrastructure tailored to real teams.',
    to: '/services/erp-and-crm',
    cropX: 1280,
    posterX: '91.43%',
  },
];

const ECOSYSTEM_ITEMS = [
  { key: 'erp', label: 'TAQVION ERP', to: '/products/erp' },
  { key: 'hms', label: 'TAQVION HMS', to: '/products/hms' },
  { key: 'billing', label: 'Billing & POS', to: '/products/billing' },
  { key: 'cricket-auction', label: 'Cricket Hub', to: '/products/cricket-auction' },
  { key: 'ai', label: 'AI Agents', to: '/services/ai-and-automation' },
];

export default function HomePage() {
  const { data, getPage } = useSite();
  const homePage = getPage('home');
  const heroSection = homePage?.sections.find((s) => s.id === 'hero');

  usePageMeta(
    homePage?.metaTitle || 'TAQVION — AI & Technology Agency',
    homePage?.metaDescription,
  );

  const [crazyMode, setCrazyMode] = useState(true);
  const [activeCardIdx, setActiveCardIdx] = useState<number | null>(null);

  const iconVidARef = useRef<HTMLVideoElement | null>(null);
  const iconVidBRef = useRef<HTMLVideoElement | null>(null);
  const canvasRefs = useRef<Array<HTMLCanvasElement | null>>([null, null, null]);

  const partnersPanelRef = useRef<HTMLElement | null>(null);
  const partnersHeadRef = useRef<HTMLHeadingElement | null>(null);
  const partnersParaRef = useRef<HTMLParagraphElement | null>(null);
  const partnersLinkRef = useRef<HTMLAnchorElement | null>(null);
  const marqueeTrackRef = useRef<HTMLDivElement | null>(null);

  const servicesPanelRef = useRef<HTMLElement | null>(null);
  const servicesHeadRef = useRef<HTMLHeadingElement | null>(null);
  const servicesParaRef = useRef<HTMLParagraphElement | null>(null);
  const servicesLinkRef = useRef<HTMLAnchorElement | null>(null);
  const cardRefs = useRef<Array<HTMLElement | null>>([null, null, null]);

  const iconLoopRef = useRef<LoopPair | null>(null);

  const cfg = data?.siteConfig;
  const logoUrl = cfg?.logoUrl || '/assets/aistudio/logo_9b419a5f.jpeg';

  // Icon Sheet Motion Loop + Marquee + Scroll Triggers
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!prefersReduced) {
      document.documentElement.classList.add('anim');
    }

    const iA = iconVidARef.current;
    const iB = iconVidBRef.current;

    const iconLoop = iA && iB ? new LoopPair(iA, iB) : null;
    iconLoopRef.current = iconLoop;

    const renderers = FEATURED_CARDS.map((card, idx) => {
      const canvas = canvasRefs.current[idx];
      return canvas ? new IconSheetRenderer(canvas, card.cropX) : null;
    });

    const drawIcons = (force = false) => {
      if (!iconLoop) return;
      for (const r of renderers) {
        r?.draw(iconLoop, force);
      }
    };

    iconLoop?.start(prefersReduced);

    window.__loops = {
      hero: null,
      icons: iconLoop,
      draw: (phase?: number) => {
        if (typeof phase === 'number') {
          iconLoop?.seekPhase(phase);
        }
        drawIcons(true);
      },
    };

    let partnersTriggered = false;
    let servicesTriggered = false;
    const mobileCardTriggered = [false, false, false];

    const triggerPartners = () => {
      if (partnersTriggered) return;
      partnersTriggered = true;
      partnersHeadRef.current?.classList.add('in');
      partnersHeadRef.current?.animate(buildSlideKeyframes(491), {
        duration: 530,
        easing: 'linear',
        fill: 'backwards',
      });
      partnersParaRef.current?.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: 650,
        delay: 330,
        easing: 'linear',
        fill: 'both',
      });
      partnersLinkRef.current?.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: 650,
        delay: 450,
        easing: 'linear',
        fill: 'both',
      });
    };

    const triggerServicesTitle = () => {
      servicesHeadRef.current?.classList.add('in');
      servicesHeadRef.current?.animate(buildSlideKeyframes(491), {
        duration: 530,
        easing: 'linear',
        fill: 'backwards',
      });
      servicesParaRef.current?.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: 650,
        delay: 330,
        easing: 'linear',
        fill: 'both',
      });
      servicesLinkRef.current?.animate([{ opacity: 0 }, { opacity: 1 }], {
        duration: 650,
        delay: 450,
        easing: 'linear',
        fill: 'both',
      });
    };

    const riseCard = (idx: number, delayMs: number, distanceU: number) => {
      const el = cardRefs.current[idx];
      if (!el) return;
      window.setTimeout(() => {
        el.classList.add('in');
        el.animate(buildRiseKeyframes(distanceU), {
          duration: 550,
          easing: 'linear',
          fill: 'backwards',
        });
      }, delayMs);
    };

    if (prefersReduced) {
      partnersHeadRef.current?.classList.add('in');
      servicesHeadRef.current?.classList.add('in');
      cardRefs.current.forEach((c) => c?.classList.add('in'));
    }

    let marqueeOffset = 0;
    let lastTs = performance.now();
    let rafId = 0;

    const onFrame = (now: number) => {
      const dt = Math.min(0.1, (now - lastTs) / 1000);
      lastTs = now;

      if (!window.__REC && !prefersReduced) {
        iconLoop?.tick();
        drawIcons(false);

        // Continuous 90u/s horizontal marquee
        const track = marqueeTrackRef.current;
        if (track) {
          const u =
            parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--u')) ||
            window.innerWidth / 1440;
          const speed = 90 * u;
          const setWidth = track.scrollWidth / 4;
          if (setWidth > 0) {
            marqueeOffset += speed * dt;
            if (marqueeOffset >= setWidth) {
              marqueeOffset -= setWidth;
            }
            track.style.transform = `translate3d(${-marqueeOffset}px, 0, 0)`;
          }
        }

        // Viewport scroll triggers
        const vh = window.innerHeight || document.documentElement.clientHeight;
        const isSmall = (document.documentElement.clientWidth || window.innerWidth) <= 820;

        if (!partnersTriggered && partnersPanelRef.current) {
          const rect = partnersPanelRef.current.getBoundingClientRect();
          if (rect.top <= vh * (isSmall ? 0.6 : 0.25)) {
            triggerPartners();
          }
        }

        if (servicesPanelRef.current) {
          const rect = servicesPanelRef.current.getBoundingClientRect();
          if (!isSmall) {
            if (!servicesTriggered && rect.top <= vh * 0.25) {
              servicesTriggered = true;
              riseCard(0, 0, 448);
              window.setTimeout(triggerServicesTitle, 270);
              riseCard(1, 333, 448);
              riseCard(2, 667, 448);
            }
          } else {
            if (!servicesTriggered && rect.top <= vh * 0.6) {
              servicesTriggered = true;
              triggerServicesTitle();
            }
            for (let i = 0; i < 3; i++) {
              if (!mobileCardTriggered[i]) {
                const cEl = cardRefs.current[i];
                if (cEl && cEl.getBoundingClientRect().top <= vh * 0.92) {
                  mobileCardTriggered[i] = true;
                  riseCard(i, 0, 537.6);
                }
              }
            }
          }
        }
      }

      rafId = requestAnimationFrame(onFrame);
    };

    const onScrollDraw = () => {
      if (prefersReduced) drawIcons(false);
    };
    window.addEventListener('scroll', onScrollDraw, { passive: true });
    rafId = requestAnimationFrame(onFrame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', onScrollDraw);
      document.documentElement.classList.remove('anim');
      iconLoop?.destroy();
      renderers.forEach((r) => r?.destroy());
      delete window.__loops;
    };
  }, []);

  const handleCrazyToggle = (nextOn: boolean) => {
    setCrazyMode(nextOn);
  };

  const handleCardKeyDown = (e: React.KeyboardEvent, idx: number) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setActiveCardIdx((prev) => (prev === idx ? null : idx));
    }
  };

  const handleCardClick = (e: React.MouseEvent, idx: number) => {
    const isTouchOnly =
      typeof window !== 'undefined' && window.matchMedia('(hover: none)').matches;
    if (isTouchOnly) {
      if (activeCardIdx !== idx) {
        e.preventDefault();
        setActiveCardIdx(idx);
      }
    }
  };

  const heroSubtitle =
    heroSection?.subtitle ||
    'TAQVION builds intelligent software, AI-powered systems, business automation and digital experiences that help businesses innovate, operate and grow.';

  return (
    <div className="bg-[var(--nw-page)] pb-0">
      {/* Hidden WebGL Icon-Sheet Feed Videos (never display:none so frames keep decoding) */}
      <div
        aria-hidden="true"
        style={{
          position: 'fixed',
          left: 0,
          top: 0,
          width: 2,
          height: 2,
          opacity: 0.01,
          pointerEvents: 'none',
          overflow: 'hidden',
        }}
      >
        <video
          ref={iconVidARef}
          src={ICON_SHEET_VIDEO_URL}
          muted
          playsInline
          preload="auto"
          crossOrigin="anonymous"
        />
        <video
          ref={iconVidBRef}
          src={ICON_SHEET_VIDEO_URL}
          muted
          playsInline
          preload="auto"
          crossOrigin="anonymous"
        />
      </div>

      {/* ====================================================================
          SECTION 1 — NOTCHED ARCHITECTURAL HERO FRAME
         ==================================================================== */}
      <header className="nw-hero-frame" id="top">
        {/* Top-left Logo Tab */}
        <div className="nw-tab nw-tab-logo" aria-hidden="true" />
        {/* Top-right Actions Tab */}
        <div className="nw-tab nw-tab-right" aria-hidden="true" />
        {/* Bottom-left Crazy Mode Tab */}
        <div className="nw-tab nw-tab-crazy" aria-hidden="true" />

        {/* Six Concave Radial-Gradient Fillets */}
        <div className="nw-fillet nw-f1" aria-hidden="true" />
        <div className="nw-fillet nw-f2" aria-hidden="true" />
        <div className="nw-fillet nw-f3" aria-hidden="true" />
        <div className="nw-fillet nw-f4" aria-hidden="true" />
        <div className="nw-fillet nw-f5" aria-hidden="true" />
        <div className="nw-fillet nw-f6" aria-hidden="true" />

        {/* Logo Lockup (Original Official TAQVION Logo Untouched) */}
        <Link to="/" className="nw-logo">
          <span
            className="inline-flex items-center justify-center overflow-hidden shrink-0"
            style={{
              width: 'calc(37 * var(--u))',
              height: 'calc(37 * var(--u))',
              borderRadius: 'calc(9 * var(--u))',
              border: 'calc(1.6 * var(--u)) solid #ffffff',
            }}
          >
            <img
              src={logoUrl}
              alt="TAQVION Official Logo"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </span>
          <span>TAQVION</span>
        </Link>

        {/* Center Floating Nav Pill on Light Stage Strip */}
        <nav className="nw-nav-pill" aria-label="Main">
          <Link to="/services">Services</Link>
          <Link to="/products">Products</Link>
          <Link to="/about">About</Link>
          <Link to="/portfolio">Portfolio</Link>
          <Link to="/contact">Contact us</Link>
        </nav>

        {/* Top-Right Action Pills */}
        <div className="nw-right-actions">
          <Link to="/products" className="nw-pill-lang">
            <span>Solutions</span>
            <svg
              viewBox="0 0 10 10"
              fill="none"
              stroke="#fff"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ width: 'calc(9 * var(--u))', height: 'calc(9 * var(--u))' }}
              aria-hidden="true"
            >
              <path d="M2 3.5l3 3 3-3" />
            </svg>
          </Link>

          <Link to="/book-consultation" className="nw-pill-connect group">
            <span
              className="inline-flex items-center justify-center rounded-full bg-white text-[var(--nw-ink)] shrink-0"
              style={{
                width: 'calc(23 * var(--u))',
                height: 'calc(23 * var(--u))',
              }}
            >
              <VaultArrow />
            </span>
            <span>Let&apos;s Connect</span>
          </Link>
        </div>

        {/* Pale Grey Stage Holding 3D Robotic + Code + AI Sculpture + Right Headline */}
        <div className="nw-stage">
          {/* Robotic + Code + AI 3D Scene */}
          <div className="nw-hero-media-box" aria-hidden="true">
            <HeroRoboticAiCanvas crazyMode={crazyMode} className="nw-hero-video" />
          </div>

          {/* Right Headline Block */}
          <div className="nw-headline-block">
            <h1
              className="nw-h1"
              aria-label="Transforming Ideas Into Intelligent Digital Solutions."
            >
              <span className="block">Transforming Ideas</span>
              <span
                className="flex items-center"
                style={{ gap: 'calc(14 * var(--u))' }}
              >
                <HeroLayersIcon
                  className="shrink-0 w-[calc(64*var(--u))] h-[calc(68*var(--u))] max-md:w-[calc(34*var(--u))] max-md:h-[calc(36*var(--u))]"
                />
                <span>Digital Solutions.</span>
              </span>
            </h1>

            {/* Action Row */}
            <Link
              to="/book-consultation"
              className="flex items-center no-underline text-[var(--nw-ink)] hover:opacity-75 transition-opacity"
              style={{
                marginTop: 'calc(70 * var(--u))',
                height: 'calc(30 * var(--u))',
                fontSize: 'calc(19 * var(--u))',
              }}
            >
              <span
                className="inline-flex items-center justify-center rounded-full bg-[var(--nw-ink)] text-white shrink-0"
                style={{
                  width: 'calc(27 * var(--u))',
                  height: 'calc(27 * var(--u))',
                  margin: '0 calc(14 * var(--u)) 0 calc(1 * var(--u))',
                }}
              >
                <VaultArrow />
              </span>
              <span className="whitespace-nowrap">Contact Us</span>
              <span
                className="block max-md:max-w-[calc(160*var(--u))]"
                style={{
                  width: 'calc(237 * var(--u))',
                  height: '1px',
                  backgroundColor: 'rgba(20, 17, 35, 0.22)',
                  marginLeft: 'calc(30 * var(--u))',
                }}
                aria-hidden="true"
              />
            </Link>

            {/* Full Horizontal Hairline */}
            <div
              className="max-md:!w-full"
              style={{
                width: 'calc(455 * var(--u))',
                height: '1px',
                backgroundColor: 'rgba(20, 17, 35, 0.42)',
                marginTop: 'calc(13 * var(--u))',
              }}
              aria-hidden="true"
            />

            {/* Supporting Agency Summary */}
            <p
              className="max-md:!w-full max-md:!text-[calc(16*var(--u))] max-md:!leading-[calc(22*var(--u))]"
              style={{
                marginTop: 'calc(19 * var(--u))',
                width: 'calc(428 * var(--u))',
                fontSize: 'calc(20.5 * var(--u))',
                lineHeight: 'calc(27 * var(--u))',
                color: 'var(--nw-muted)',
                letterSpacing: '-0.01em',
              }}
            >
              {heroSubtitle}
            </p>

            {/* Concise Secondary Route Anchors */}
            <div
              className="flex flex-wrap items-center gap-6"
              style={{ marginTop: 'calc(18 * var(--u))', fontSize: 'calc(14 * var(--u))' }}
            >
              <Link
                to="/services"
                className="font-medium text-[var(--nw-ink)] underline underline-offset-4 decoration-[rgba(20,17,35,0.3)] hover:decoration-[var(--nw-ink)]"
              >
                Explore Our Solutions
              </Link>
              <Link
                to="/about"
                className="font-medium text-[var(--nw-muted)] hover:text-[var(--nw-ink)] transition-colors"
              >
                Discover TAQVION
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom-Left Crazy Mode Interactive Toggle */}
        <div
          className="nw-crazy-group"
          role="group"
          aria-label="Crazy mode"
          style={{ gap: 'calc(11 * var(--u))' }}
        >
          <span
            className="whitespace-nowrap max-md:!text-[calc(14.5*var(--u))]"
            style={{
              fontSize: 'calc(19 * var(--u))',
              color: '#c8c6d6',
              marginRight: 'calc(8 * var(--u))',
            }}
          >
            Crazy mode
          </span>
          <button
            type="button"
            className="nw-crazy-btn"
            aria-pressed={crazyMode}
            onClick={() => handleCrazyToggle(true)}
          >
            On
          </button>
          <button
            type="button"
            className="nw-crazy-btn"
            aria-pressed={!crazyMode}
            onClick={() => handleCrazyToggle(false)}
          >
            Off
          </button>
        </div>
      </header>

      {/* ====================================================================
          SECTION 2 — VAULT PANEL 1: FLAGSHIP ECOSYSTEM & MARQUEE
         ==================================================================== */}
      <section
        ref={partnersPanelRef}
        id="partners"
        className="nw-panel nw-panel-partners"
      >
        <h2
          ref={partnersHeadRef}
          className="nw-anim-head nw-panel-mobile-flow font-normal text-white max-md:!text-[calc(44*var(--u))] max-md:!leading-[calc(52*var(--u))] max-md:!whitespace-normal"
          style={{
            position: 'absolute',
            left: 'calc(66 * var(--u))',
            top: 'calc(84 * var(--u))',
            fontSize: 'calc(79 * var(--u))',
            lineHeight: 'calc(96 * var(--u))',
            letterSpacing: '-0.04em',
            whiteSpace: 'nowrap',
            margin: 0,
          }}
        >
          Our Ecosystem
        </h2>

        <div
          className="nw-panel-mobile-flow max-md:!mt-[calc(16*var(--u))]"
          style={{
            position: 'absolute',
            left: 'calc(66 * var(--u))',
            right: 'calc(67 * var(--u))',
            top: 'calc(187 * var(--u))',
            height: '1px',
            backgroundColor: 'rgba(255, 255, 255, 0.26)',
          }}
          aria-hidden="true"
        />

        <p
          ref={partnersParaRef}
          className="nw-anim-fade nw-panel-mobile-flow max-md:!mt-[calc(20*var(--u))] max-md:!text-[calc(16*var(--u))] max-md:!leading-[calc(22*var(--u))] max-md:!max-w-[calc(520*var(--u))]"
          style={{
            position: 'absolute',
            left: 'calc(66 * var(--u))',
            top: 'calc(213 * var(--u))',
            width: 'calc(548 * var(--u))',
            fontSize: 'calc(21.4 * var(--u))',
            lineHeight: 'calc(27 * var(--u))',
            color: 'var(--nw-soft)',
            letterSpacing: '-0.01em',
          }}
        >
          We build proprietary software products—TAQVION ERP, HMS, Billing &amp; Inventory and
          Cricket Auction—alongside custom AI automation for growing organisations.
        </p>

        <Link
          ref={partnersLinkRef}
          to="/products"
          id="contact"
          className="nw-anim-fade nw-panel-mobile-flow inline-flex items-center no-underline text-white hover:opacity-80 transition-opacity max-md:!mt-[calc(22*var(--u))] max-md:!text-[calc(16*var(--u))]"
          style={{
            position: 'absolute',
            left: 'calc(66 * var(--u))',
            top: 'calc(343 * var(--u))',
            fontSize: 'calc(21 * var(--u))',
            gap: 'calc(14 * var(--u))',
          }}
        >
          <span
            className="inline-flex items-center justify-center rounded-full bg-white text-[var(--nw-ink)] shrink-0 max-md:!w-[calc(26*var(--u))] max-md:!h-[calc(26*var(--u))]"
            style={{ width: 'calc(30 * var(--u))', height: 'calc(30 * var(--u))' }}
          >
            <VaultArrow />
          </span>
          <span>Explore Products</span>
        </Link>

        {/* Continuous 90u/s Seamless Marquee (Original + 3 Clones) */}
        <div className="nw-marquee-wrap">
          <div ref={marqueeTrackRef} className="nw-marquee-track">
            {[0, 1, 2, 3].map((cloneIdx) => (
              <React.Fragment key={cloneIdx}>
                {ECOSYSTEM_ITEMS.map((item) => (
                  <Link
                    key={`${cloneIdx}-${item.key}`}
                    to={item.to}
                    tabIndex={cloneIdx === 0 ? 0 : -1}
                    aria-hidden={cloneIdx > 0 ? true : undefined}
                    className="nw-partner-card"
                  >
                    <PartnerLogoMark kind={item.key} />
                    <span
                      className="font-medium max-md:!text-[calc(23*var(--u))]"
                      style={{
                        fontSize: 'calc(32 * var(--u))',
                        letterSpacing: '-0.02em',
                        color: '#eceaf4',
                      }}
                    >
                      {item.label}
                    </span>
                  </Link>
                ))}
              </React.Fragment>
            ))}
          </div>
        </div>
      </section>

      {/* ====================================================================
          SECTION 3 — VAULT PANEL 2: SERVICES & LIVE 3D CARDS
         ==================================================================== */}
      <section
        ref={servicesPanelRef}
        id="services"
        className="nw-panel nw-panel-services"
      >
        <h2
          ref={servicesHeadRef}
          className="nw-anim-head nw-panel-mobile-flow font-normal text-white max-md:!text-[calc(40*var(--u))] max-md:!leading-[calc(46*var(--u))] max-md:!whitespace-normal"
          style={{
            position: 'absolute',
            left: 'calc(62 * var(--u))',
            top: 'calc(37 * var(--u))',
            fontSize: 'calc(76.5 * var(--u))',
            lineHeight: 'calc(96 * var(--u))',
            letterSpacing: '-0.04em',
            whiteSpace: 'nowrap',
            margin: 0,
          }}
        >
          How can TAQVION help?
        </h2>

        <div
          className="nw-panel-mobile-flow max-md:!mt-[calc(14*var(--u))]"
          style={{
            position: 'absolute',
            left: 'calc(62 * var(--u))',
            top: 'calc(138 * var(--u))',
            width: 'calc(548 * var(--u))',
            height: '1px',
            backgroundColor: 'rgba(255, 255, 255, 0.26)',
          }}
          aria-hidden="true"
        />

        <p
          ref={servicesParaRef}
          className="nw-anim-fade nw-panel-mobile-flow max-md:!mt-[calc(20*var(--u))] max-md:!text-[calc(16*var(--u))] max-md:!leading-[calc(22*var(--u))] max-md:!max-w-[calc(520*var(--u))]"
          style={{
            position: 'absolute',
            left: 'calc(62 * var(--u))',
            top: 'calc(167 * var(--u))',
            width: 'calc(548 * var(--u))',
            fontSize: 'calc(21.4 * var(--u))',
            lineHeight: 'calc(27 * var(--u))',
            color: 'var(--nw-soft)',
            letterSpacing: '-0.01em',
          }}
        >
          From 24/7 AI automation to full-stack web, mobile and ERP engineering, we give modern teams
          reliable software built for speed, clarity and long-term scale.
        </p>

        <div
          className="nw-panel-mobile-flow flex flex-wrap items-center gap-6 max-md:!mt-[calc(22*var(--u))]"
          style={{
            position: 'absolute',
            left: 'calc(64 * var(--u))',
            top: 'calc(279 * var(--u))',
          }}
        >
          <Link
            ref={servicesLinkRef}
            to="/services"
            className="nw-anim-fade inline-flex items-center no-underline text-white hover:opacity-80 transition-opacity max-md:!text-[calc(16*var(--u))]"
            style={{
              fontSize: 'calc(21 * var(--u))',
              gap: 'calc(12 * var(--u))',
            }}
          >
            <span
              className="inline-flex items-center justify-center rounded-full bg-white text-[var(--nw-ink)] shrink-0 max-md:!w-[calc(26*var(--u))] max-md:!h-[calc(26*var(--u))]"
              style={{ width: 'calc(28 * var(--u))', height: 'calc(28 * var(--u))' }}
            >
              <VaultArrow />
            </span>
            <span>Services</span>
          </Link>

          <Link
            to="/about"
            className="text-[var(--nw-soft)] hover:text-white transition-colors text-[calc(15*var(--u))] max-md:text-[calc(14*var(--u))]"
          >
            Our 5-Step Process &amp; Team
          </Link>
        </div>

        {/* 3 Interactive Cards with WebGL Difference-Matted Icons */}
        <div className="nw-cards-grid">
          {FEATURED_CARDS.map((card, idx) => {
            const isOn = activeCardIdx === idx;
            return (
              <article
                key={card.num}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                tabIndex={0}
                className={`nw-card nw-anim-card${isOn ? ' on' : ''}`}
                onKeyDown={(e) => handleCardKeyDown(e, idx)}
              >
                {/* Base Face (Dark Outline) */}
                <div className="nw-card-face nw-card-base">
                  <div className="nw-card-num">{card.num}</div>
                  <h3
                    className="font-medium text-white text-center m-0"
                    style={{
                      position: 'absolute',
                      left: '6cqw',
                      right: '6cqw',
                      top: card.twoLine ? '70.5cqw' : '73cqw',
                      fontSize: '7.25cqw',
                      lineHeight: '8.6cqw',
                      letterSpacing: '-0.04em',
                    }}
                  >
                    {card.titleLines.map((line, i) => (
                      <React.Fragment key={i}>
                        {line}
                        {i < card.titleLines.length - 1 && <br />}
                      </React.Fragment>
                    ))}
                  </h3>
                  <Link
                    to={card.to}
                    onClick={(e) => handleCardClick(e, idx)}
                    className="inline-flex items-center justify-center no-underline"
                    style={{
                      position: 'absolute',
                      left: 0,
                      right: 0,
                      top: '104cqw',
                      gap: '2.9cqw',
                      fontSize: '5.05cqw',
                      color: 'var(--nw-lilac)',
                    }}
                  >
                    <span
                      className="inline-flex items-center justify-center rounded-full shrink-0"
                      style={{
                        width: '6cqw',
                        height: '6cqw',
                        background: 'var(--nw-lilac)',
                        color: 'var(--nw-frame)',
                      }}
                    >
                      <VaultArrow />
                    </span>
                    <span>Learn more</span>
                  </Link>
                </div>

                {/* Fill Face (Butter Hover) */}
                <div className="nw-card-face nw-card-fill" aria-hidden={!isOn}>
                  <div className="nw-card-num">{card.num}</div>
                  <h3
                    className="font-medium text-[var(--nw-ink)] text-center m-0"
                    style={{
                      position: 'absolute',
                      left: '6cqw',
                      right: '6cqw',
                      top: card.twoLine ? '70.5cqw' : '73cqw',
                      fontSize: '7.25cqw',
                      lineHeight: '8.6cqw',
                      letterSpacing: '-0.04em',
                    }}
                  >
                    {card.titleLines.map((line, i) => (
                      <React.Fragment key={i}>
                        {line}
                        {i < card.titleLines.length - 1 && <br />}
                      </React.Fragment>
                    ))}
                  </h3>
                  <p
                    className="text-center text-[var(--nw-ink)] m-0"
                    style={{
                      position: 'absolute',
                      left: '12cqw',
                      right: '12cqw',
                      top: card.twoLine ? '90cqw' : '87cqw',
                      fontSize: '4.35cqw',
                      lineHeight: card.twoLine ? '5.8cqw' : '6.1cqw',
                    }}
                  >
                    {card.description}
                  </p>
                  <Link
                    to={card.to}
                    onClick={(e) => handleCardClick(e, idx)}
                    className="inline-flex items-center justify-center no-underline"
                    style={{
                      position: 'absolute',
                      left: 0,
                      right: 0,
                      top: '104cqw',
                      gap: '2.9cqw',
                      fontSize: '5.05cqw',
                      color: 'var(--nw-ink)',
                    }}
                  >
                    <span
                      className="inline-flex items-center justify-center rounded-full shrink-0"
                      style={{
                        width: '6cqw',
                        height: '6cqw',
                        background: 'var(--nw-ink)',
                        color: 'var(--nw-butter)',
                      }}
                    >
                      <VaultArrow />
                    </span>
                    <span>Learn more</span>
                  </Link>
                </div>

                {/* Live WebGL 3D Icon Canvas */}
                <canvas
                  ref={(el) => {
                    canvasRefs.current[idx] = el;
                  }}
                  aria-hidden="true"
                  className="nw-icon-canvas"
                  style={{
                    backgroundImage: `url("${ICON_SHEET_STILL_URL}")`,
                    backgroundPosition: `${card.posterX} 49.85%`,
                  }}
                />
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
