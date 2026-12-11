import { useEffect, useRef } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import Lenis from 'lenis';
import { SiteProvider, useSite } from './context/SiteContext.tsx';
import Navbar from './components/layout/Navbar.tsx';
import Footer from './components/layout/Footer.tsx';
import TaqvionAssistant from './components/chat/TaqvionAssistant.tsx';
import HomePage from './pages/HomePage.tsx';
import AboutPage from './pages/AboutPage.tsx';
import ServicesPage from './pages/ServicesPage.tsx';
import ServiceDetailPage from './pages/ServiceDetailPage.tsx';
import ProductsPage from './pages/ProductsPage.tsx';
import ProductDetailPage from './pages/ProductDetailPage.tsx';
import PortfolioPage from './pages/PortfolioPage.tsx';
import PortfolioDetailPage from './pages/PortfolioDetailPage.tsx';
import ContactPage from './pages/ContactPage.tsx';
import CmsDynamicPage from './pages/CmsDynamicPage.tsx';
import AdminDashboardPage from './pages/admin/AdminDashboardPage.tsx';

function LayoutUnitAndSmoothScrollObserver() {
  const { pathname } = useLocation();
  const { trackEvent } = useSite();
  const lenisRef = useRef<Lenis | null>(null);

  // Set exact --u unit from documentElement.clientWidth (excludes scrollbar)
  useEffect(() => {
    const updateUnit = () => {
      const w = document.documentElement.clientWidth || window.innerWidth;
      const u = w > 820 ? w / 1440 : Math.min(w / 390, 1.5);
      document.documentElement.style.setProperty('--u', `${u}px`);
    };
    updateUnit();
    window.addEventListener('resize', updateUnit);
    return () => window.removeEventListener('resize', updateUnit);
  }, []);

  // Lenis 1.1.13 smooth scroll (lerp: 0.067) driven by our own rAF loop on public routes
  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (pathname.startsWith('/admin') || prefersReduced) {
      lenisRef.current?.destroy();
      lenisRef.current = null;
      return;
    }

    const lenis = new Lenis({
      lerp: 0.067,
      wheelMultiplier: 1,
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    let rafId = 0;
    const raf = (now: number) => {
      lenis.raf(now);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);

    const onAnchorClick = (e: MouseEvent) => {
      const anchor = (e.target as HTMLElement | null)?.closest('a[href^="#"]') as HTMLAnchorElement | null;
      if (!anchor) return;
      const href = anchor.getAttribute('href');
      if (!href) return;
      if (href === '#top') {
        e.preventDefault();
        lenis.scrollTo(0);
      } else {
        const target = document.querySelector(href);
        if (target instanceof HTMLElement) {
          e.preventDefault();
          lenis.scrollTo(target, { offset: -10 });
        }
      }
    };
    document.addEventListener('click', onAnchorClick);

    return () => {
      cancelAnimationFrame(rafId);
      document.removeEventListener('click', onAnchorClick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [pathname]);

  useEffect(() => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true });
    } else {
      window.scrollTo(0, 0);
    }
    if (!pathname.startsWith('/admin')) {
      trackEvent('page_view', pathname);
    }
  }, [pathname, trackEvent]);

  return null;
}

function PublicLayout({ children }: { children: React.ReactNode }) {
  const { loading, error } = useSite();

  if (loading) {
    return (
      <div className="min-h-screen bg-[#100c20] text-white flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <img
            src="/assets/aistudio/logo_9b419a5f.jpeg"
            alt="TAQVION"
            className="w-14 h-14 rounded-xl object-cover border border-white/25"
          />
          <p className="text-sm font-medium tracking-widest uppercase text-[#a9a5f3]">
            TAQVION
          </p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#100c20] text-white flex items-center justify-center p-6">
        <div className="max-w-md text-center space-y-3">
          <h1 className="text-2xl font-medium">Unable to Load Site</h1>
          <p className="text-sm text-[#b7b5c6]">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[var(--nw-page)]">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
      <TaqvionAssistant />
    </div>
  );
}

export default function App() {
  return (
    <SiteProvider>
      <BrowserRouter>
        <LayoutUnitAndSmoothScrollObserver />
        <Routes>
          <Route path="/admin" element={<AdminDashboardPage />} />
          <Route
            path="/*"
            element={
              <PublicLayout>
                <Routes>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/about" element={<AboutPage />} />
                  <Route path="/services" element={<ServicesPage />} />
                  <Route path="/services/:slug" element={<ServiceDetailPage />} />
                  <Route path="/products" element={<ProductsPage />} />
                  <Route path="/products/:slug" element={<ProductDetailPage />} />
                  <Route path="/portfolio" element={<PortfolioPage />} />
                  <Route path="/portfolio/:slug" element={<PortfolioDetailPage />} />
                  <Route path="/contact" element={<ContactPage />} />
                  <Route path="/book-consultation" element={<ContactPage />} />
                  <Route path="/privacy-policy" element={<CmsDynamicPage forcedSlug="privacy-policy" />} />
                  <Route path="/terms" element={<CmsDynamicPage forcedSlug="terms" />} />
                  <Route path="/:slug" element={<CmsDynamicPage />} />
                </Routes>
              </PublicLayout>
            }
          />
        </Routes>
      </BrowserRouter>
    </SiteProvider>
  );
}
