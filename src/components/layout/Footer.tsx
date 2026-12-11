import { Link } from 'react-router-dom';
import { Mail, MessageCircle, Phone, ArrowUpRight, Shield } from 'lucide-react';
import { useSite } from '../../context/SiteContext.tsx';

export default function Footer() {
  const { data, trackEvent } = useSite();
  const cfg = data?.siteConfig;
  const contact = cfg?.contactConfig;
  const logoUrl = cfg?.logoUrl || '/assets/aistudio/logo_9b419a5f.jpeg';

  const whatsappDigits = (contact?.whatsapp || '+91 74878 61240').replace(/[^0-9]/g, '');
  const phoneDigits = (contact?.phone || '+91 84607 68898').replace(/[^0-9+]/g, '');

  return (
    <footer className="p-[15px] max-md:p-[6px] bg-[#fcfcfc]">
      <div className="rounded-[30px] max-md:rounded-[24px] bg-[#100c20] text-[#b7b5c6]">
        <div className="max-w-7xl mx-auto px-6 sm:px-10 py-14">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
            {/* Brand Column */}
            <div className="space-y-4">
              <Link to="/" className="inline-flex items-center gap-3">
                <span className="w-10 h-10 rounded-[9px] border-[1.5px] border-white overflow-hidden shrink-0">
                  <img
                    src={logoUrl}
                    alt="TAQVION Logo"
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover"
                  />
                </span>
                <span className="font-display text-xl font-medium text-white tracking-tight">
                  TAQVION
                </span>
              </Link>
              <p className="text-sm text-[#b7b5c6] leading-relaxed max-w-xs">
                AI &amp; Technology Agency building intelligent software, business automation, and proprietary enterprise software products.
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <a
                  href={`https://wa.me/${whatsappDigits}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackEvent('whatsapp_click', window.location.pathname, 'footer_whatsapp')}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#a9a5f3] hover:text-white transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  WhatsApp
                </a>
                <span className="text-white/25" aria-hidden="true">·</span>
                <a
                  href={`tel:${phoneDigits}`}
                  onClick={() => trackEvent('call_click', window.location.pathname, 'footer_call')}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-white/85 hover:text-[#f8ec9e] transition-colors"
                >
                  <Phone className="w-3.5 h-3.5" />
                  {contact?.phone || '+91 84607 68898'}
                </a>
              </div>
            </div>

            {/* Agency Links */}
            <div>
              <h3 className="text-sm font-medium text-white mb-4">Company</h3>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <Link to="/about" className="hover:text-[#f8ec9e] transition-colors">
                    About TAQVION
                  </Link>
                </li>
                <li>
                  <Link to="/services" className="hover:text-[#f8ec9e] transition-colors">
                    Services
                  </Link>
                </li>
                <li>
                  <Link to="/portfolio" className="hover:text-[#f8ec9e] transition-colors">
                    Portfolio
                  </Link>
                </li>
                <li>
                  <Link to="/book-consultation" className="hover:text-[#f8ec9e] transition-colors">
                    Book Consultation
                  </Link>
                </li>
                <li>
                  <Link to="/contact" className="hover:text-[#f8ec9e] transition-colors">
                    Contact
                  </Link>
                </li>
              </ul>
            </div>

            {/* Official Products */}
            <div>
              <h3 className="text-sm font-medium text-white mb-4">Products</h3>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <Link to="/products/erp" className="hover:text-[#f8ec9e] transition-colors">
                    TAQVION ERP
                  </Link>
                </li>
                <li>
                  <Link to="/products/hms" className="hover:text-[#f8ec9e] transition-colors">
                    TAQVION HMS
                  </Link>
                </li>
                <li>
                  <Link to="/products/billing" className="hover:text-[#f8ec9e] transition-colors">
                    TAQVION Billing &amp; Inventory
                  </Link>
                </li>
                <li>
                  <Link to="/products/cricket-auction" className="hover:text-[#f8ec9e] transition-colors">
                    TAQVION Cricket Auction
                  </Link>
                </li>
                <li>
                  <a
                    href="https://taqvionerp.site/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[#a9a5f3] hover:text-white transition-colors"
                  >
                    taqvionerp.site
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                </li>
              </ul>
            </div>

            {/* Direct Contact */}
            <div>
              <h3 className="text-sm font-medium text-white mb-4">Connect</h3>
              <ul className="space-y-3 text-sm">
                <li>
                  <a
                    href={`mailto:${contact?.email || 'taqvion91@gmail.com'}`}
                    onClick={() => trackEvent('email_click', window.location.pathname, 'footer_email')}
                    className="inline-flex items-center gap-2 hover:text-[#f8ec9e] transition-colors"
                  >
                    <Mail className="w-4 h-4 text-[#a9a5f3] shrink-0" />
                    <span>{contact?.email || 'taqvion91@gmail.com'}</span>
                  </a>
                </li>
                <li className="text-[#b7b5c6]/80">
                  {contact?.location || 'India · Serving Businesses Worldwide'}
                </li>
                <li className="text-[#b7b5c6]/70 text-xs">
                  {contact?.officeHours || 'Mon – Sat · 10:00 AM – 7:00 PM IST'}
                </li>
                {(contact?.socialLinks ?? [])
                  .filter((s) => s.visible && s.url)
                  .map((s) => (
                    <li key={s.platform}>
                      <a
                        href={s.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-white/80 hover:text-[#a9a5f3] text-xs"
                      >
                        {s.label}
                        <ArrowUpRight className="w-3 h-3" />
                      </a>
                    </li>
                  ))}
              </ul>
            </div>
          </div>

          <div className="mt-12 pt-8 border-t border-white/15 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#b7b5c6]/75">
            <p>© {new Date().getFullYear()} TAQVION AI &amp; Technology Agency. All rights reserved.</p>
            <div className="flex items-center gap-5">
              <Link to="/privacy-policy" className="hover:text-white transition-colors">
                Privacy Policy
              </Link>
              <Link to="/terms" className="hover:text-white transition-colors">
                Terms
              </Link>
              <Link
                to="/admin"
                className="inline-flex items-center gap-1 text-[#a9a5f3] hover:text-white transition-colors"
              >
                <Shield className="w-3.5 h-3.5" />
                Founder Admin
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
