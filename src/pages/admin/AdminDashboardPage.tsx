import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart3,
  Bot,
  Box,
  Briefcase,
  ExternalLink,
  Image,
  Inbox,
  Layers,
  LogOut,
  Menu,
  Palette,
  Settings,
  X,
} from 'lucide-react';
import { usePageMeta, useSite } from '../../context/SiteContext.tsx';
import AdminLoginGate from './AdminLoginGate.tsx';
import VisualCustomizerModule from './VisualCustomizerModule.tsx';
import {
  PortfolioLeadershipAdminModule,
  ProductsAdminModule,
  ServicesAdminModule,
} from './AdminCatalogModules.tsx';
import {
  ChatbotAdminModule,
  InquiriesAdminModule,
  MediaLibraryAdminModule,
  OverviewAdminModule,
  SettingsPagesUsersBackupModule,
} from './AdminOperationsModules.tsx';

type AdminTab =
  | 'overview'
  | 'customizer'
  | 'services'
  | 'products'
  | 'portfolio'
  | 'inquiries'
  | 'chatbot'
  | 'media'
  | 'settings';

export default function AdminDashboardPage() {
  const { refreshBootstrap } = useSite();
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  usePageMeta('Admin Dashboard', 'TAQVION Founder Admin CMS & Visual Website Customizer');

  const navItems: Array<{ id: AdminTab; label: string; icon: typeof BarChart3 }> = [
    { id: 'overview', label: 'Dashboard Analytics', icon: BarChart3 },
    { id: 'customizer', label: 'Visual Customizer', icon: Palette },
    { id: 'services', label: 'Services & Pricing', icon: Layers },
    { id: 'products', label: 'Products & Media', icon: Box },
    { id: 'portfolio', label: 'Portfolio & Team', icon: Briefcase },
    { id: 'inquiries', label: 'Consultation Inquiries', icon: Inbox },
    { id: 'chatbot', label: 'AI Assistant & FAQs', icon: Bot },
    { id: 'media', label: 'Media Library', icon: Image },
    { id: 'settings', label: 'Pages, SEO, Users & Backup', icon: Settings },
  ];

  return (
    <AdminLoginGate>
      {(user, signOutFn) => (
        <div className="min-h-screen bg-[#F5F7FA] flex">
          {/* Desktop Sidebar */}
          <aside className="hidden lg:flex w-64 bg-[#020B2D] text-white flex-col justify-between shrink-0">
            <div className="p-5 space-y-6">
              <div className="flex items-center gap-3">
                <img
                  src="/assets/aistudio/logo_9b419a5f.jpeg"
                  alt="TAQVION"
                  className="w-9 h-9 rounded-lg object-cover"
                />
                <div>
                  <p className="font-display text-sm font-bold tracking-tight">TAQVION Admin</p>
                  <p className="text-[11px] text-[#00E5FF] capitalize">{user.role}</p>
                </div>
              </div>

              <nav className="space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveTab(item.id)}
                      className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-xs font-medium transition-colors ${
                        active
                          ? 'bg-[#12D9FF] text-[#020B2D] font-semibold'
                          : 'text-slate-300 hover:bg-white/10 hover:text-white'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="p-4 border-t border-white/10 space-y-2 text-xs">
              <p className="text-slate-400 truncate">{user.email}</p>
              <button
                type="button"
                onClick={signOutFn}
                className="w-full flex items-center gap-2 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white"
              >
                <LogOut className="w-3.5 h-3.5" /> Sign Out
              </button>
            </div>
          </aside>

          {/* Main Workspace */}
          <div className="flex-1 flex flex-col min-w-0">
            <header className="bg-white border-b border-slate-200 px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen((v) => !v)}
                  className="lg:hidden p-2 rounded-lg border border-slate-200"
                  aria-label="Toggle admin navigation"
                >
                  {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
                </button>
                <h1 className="font-display text-base sm:text-lg font-bold text-[#020B2D] truncate">
                  {navItems.find((n) => n.id === activeTab)?.label}
                </h1>
              </div>

              <div className="flex items-center gap-3">
                <Link
                  to="/?preview=draft"
                  target="_blank"
                  className="text-xs font-semibold text-slate-600 hover:text-[#020B2D] hidden sm:inline"
                >
                  Preview Draft
                </Link>
                <Link
                  to="/"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#020B2D] text-white"
                >
                  Live Website <ExternalLink className="w-3.5 h-3.5 text-[#00E5FF]" />
                </Link>
              </div>
            </header>

            {mobileMenuOpen && (
              <div className="lg:hidden bg-[#020B2D] text-white p-3 space-y-1">
                {navItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs font-medium ${
                      activeTab === item.id ? 'bg-[#12D9FF] text-[#020B2D]' : 'text-slate-200'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            )}

            <main className="p-4 sm:p-6 flex-1 overflow-y-auto">
              {activeTab === 'overview' && <OverviewAdminModule />}
              {activeTab === 'customizer' && (
                <VisualCustomizerModule onPublished={() => refreshBootstrap('published')} />
              )}
              {activeTab === 'services' && <ServicesAdminModule />}
              {activeTab === 'products' && <ProductsAdminModule />}
              {activeTab === 'portfolio' && <PortfolioLeadershipAdminModule />}
              {activeTab === 'inquiries' && <InquiriesAdminModule />}
              {activeTab === 'chatbot' && <ChatbotAdminModule />}
              {activeTab === 'media' && <MediaLibraryAdminModule />}
              {activeTab === 'settings' && (
                <SettingsPagesUsersBackupModule onPublished={() => refreshBootstrap('published')} />
              )}
            </main>
          </div>
        </div>
      )}
    </AdminLoginGate>
  );
}
