import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useSite } from '../../context/SiteContext.tsx';
import { VaultArrow } from '../nightward/VaultPrimitives.tsx';

export default function Navbar() {
  const { data, isDraftPreview } = useSite();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const cfg = data?.siteConfig;
  const logoUrl = cfg?.logoUrl || '/assets/aistudio/logo_9b419a5f.jpeg';

  // Homepage embeds its notched top navigation inside the Hero Frame itself
  if (location.pathname === '/') {
    return isDraftPreview ? (
      <div className="bg-[#f8ec9e] text-[#141123] text-xs font-semibold text-center py-1.5 px-4">
        Draft Preview Mode — Changes shown here are unpublished until published from Admin.
      </div>
    ) : null;
  }

  const navItems = (cfg?.navigationItems ?? [
    { id: 'home', label: 'Home', path: '/', visible: true, sortOrder: 1 },
    { id: 'about', label: 'About', path: '/about', visible: true, sortOrder: 2 },
    { id: 'services', label: 'Services', path: '/services', visible: true, sortOrder: 3 },
    { id: 'products', label: 'Products', path: '/products', visible: true, sortOrder: 4 },
    { id: 'portfolio', label: 'Portfolio', path: '/portfolio', visible: true, sortOrder: 5 },
    { id: 'contact', label: 'Contact', path: '/contact', visible: true, sortOrder: 6 },
    {
      id: 'book-consultation',
      label: "Let's Connect",
      path: '/book-consultation',
      visible: true,
      isPrimaryCta: true,
      sortOrder: 7,
    },
  ])
    .filter((item) => item.visible)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  const linkItems = navItems.filter((i) => !i.isPrimaryCta);
  const ctaItem = navItems.find((i) => i.isPrimaryCta) ?? {
    id: 'book-consultation',
    label: "Let's Connect",
    path: '/book-consultation',
    visible: true,
    isPrimaryCta: true,
    sortOrder: 7,
  };

  const isActive = (path: string) =>
    path === '/' ? location.pathname === '/' : location.pathname.startsWith(path);

  return (
    <header className="px-[15px] pt-[10px] bg-[#fcfcfc]">
      {isDraftPreview && (
        <div className="mb-2 rounded-xl bg-[#f8ec9e] text-[#141123] text-xs font-semibold text-center py-1.5 px-4">
          Draft Preview Mode — Changes shown here are unpublished until published from Admin.
        </div>
      )}

      <div className="rounded-[24px] bg-[#100c20] text-white px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
        <Link
          to="/"
          className="flex items-center gap-3 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#a9a5f3] rounded"
          onClick={() => setMobileOpen(false)}
        >
          <span className="w-9 h-9 rounded-[9px] border-[1.5px] border-white overflow-hidden shrink-0">
            <img
              src={logoUrl}
              alt="TAQVION Official Logo"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </span>
          <span className="font-display text-lg font-medium tracking-tight text-white whitespace-nowrap shrink-0">
            TAQVION
          </span>
        </Link>

        <nav className="hidden lg:flex items-center gap-7" aria-label="Main">
          {linkItems.map((item) => {
            const active = isActive(item.path);
            return (
              <Link
                key={item.id}
                to={item.path}
                className={`relative py-1 text-sm font-normal whitespace-nowrap shrink-0 transition-opacity duration-200 ${
                  active ? 'text-[#a9a5f3]' : 'text-white/85 hover:opacity-60'
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <Link
            to={ctaItem.path}
            className="hidden sm:inline-flex items-center gap-2.5 h-10 pl-3 pr-4 text-sm font-normal text-white border-[1.5px] border-white rounded-full hover:bg-white hover:text-[#141123] transition-colors whitespace-nowrap shrink-0"
          >
            <span className="w-6 h-6 rounded-full bg-white text-[#141123] inline-flex items-center justify-center shrink-0">
              <VaultArrow />
            </span>
            <span>{ctaItem.label}</span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg text-white hover:bg-white/10 transition-colors"
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden mt-2 rounded-[20px] bg-[#100c20] text-white px-4 py-5 space-y-2">
          {linkItems.map((item) => (
            <Link
              key={item.id}
              to={item.path}
              onClick={() => setMobileOpen(false)}
              className={`block px-3 py-3 rounded-lg text-base font-normal transition-colors ${
                isActive(item.path)
                  ? 'bg-[#a9a5f3]/15 text-[#a9a5f3]'
                  : 'text-white/85 hover:bg-white/5 hover:text-white'
              }`}
            >
              {item.label}
            </Link>
          ))}
          <Link
            to={ctaItem.path}
            onClick={() => setMobileOpen(false)}
            className="block w-full text-center mt-3 px-4 py-3 text-base font-medium text-[#141123] bg-[#f8ec9e] rounded-full"
          >
            {ctaItem.label}
          </Link>
        </div>
      )}
    </header>
  );
}
