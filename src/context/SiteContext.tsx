import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type {
  BootstrapPayload,
  PageRecord,
  SiteConfigRecord,
} from '../types/cms.ts';

interface SiteContextValue {
  data: BootstrapPayload | null;
  loading: boolean;
  error: string | null;
  isDraftPreview: boolean;
  refreshBootstrap: (mode?: 'published' | 'draft') => Promise<void>;
  applyPreviewOverride: (cfg: SiteConfigRecord, pagesOverride: PageRecord[]) => void;
  trackEvent: (eventType: string, path: string, label?: string, metadata?: Record<string, unknown>) => void;
  getPage: (slug: string) => PageRecord | undefined;
}

const SiteContext = createContext<SiteContextValue | null>(null);

function applyThemeToDocument(cfg: SiteConfigRecord | null) {
  if (!cfg) return;
  const root = document.documentElement;
  const t = cfg.themeConfig;
  root.style.setProperty('--tq-navy', t.primaryNavy || '#100c20');
  root.style.setProperty('--tq-cyan', t.cyan || '#a9a5f3');
  root.style.setProperty('--tq-electric', t.electricCyan || '#f8ec9e');
  root.style.setProperty('--tq-light-bg', t.lightBackground || '#fcfcfc');
  root.style.setProperty('--tq-light-cyan', t.lightCyan || '#e8e8e8');
  root.style.setProperty('--tq-white', t.surfaceWhite || '#ffffff');
  root.style.setProperty('--tq-font-display', `'${t.displayFont || 'Inter'}', system-ui, -apple-system, sans-serif`);
  root.style.setProperty('--tq-font-body', `'${t.bodyFont || 'Inter'}', system-ui, -apple-system, sans-serif`);
  root.style.setProperty('--tq-font-mono', `'${t.monoFont || 'JetBrains Mono'}', monospace`);
  root.style.setProperty('--tq-base-size', `${t.baseFontSize || 16}px`);
  root.style.setProperty('--tq-btn-radius', t.buttonRadius || '999px');
  root.style.setProperty('--tq-card-radius', t.cardRadius || '30px');

  if (t.themeMode === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
}

export function SiteProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<BootstrapPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isDraftPreview, setIsDraftPreview] = useState(false);

  const refreshBootstrap = useCallback(async (mode: 'published' | 'draft' = 'published') => {
    try {
      setError(null);
      const url = mode === 'draft' ? '/api/public/bootstrap?mode=draft' : '/api/public/bootstrap';
      const headers: Record<string, string> = {};
      if (mode === 'draft') {
        const { auth } = await import('../lib/firebase.ts');
        await auth.authStateReady();
        const token = await auth.currentUser?.getIdToken();
        if (token) headers['Authorization'] = `Bearer ${token}`;
      }
      const res = await fetch(url, { headers });
      if (!res.ok) {
        throw new Error('Unable to load website configuration.');
      }
      const payload = (await res.json()) as BootstrapPayload;
      setData(payload);
      setIsDraftPreview(payload.mode === 'draft');
      applyThemeToDocument(payload.siteConfig);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to connect to server.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const previewDraft = params.get('preview') === 'draft';
    refreshBootstrap(previewDraft ? 'draft' : 'published');
  }, [refreshBootstrap]);

  const applyPreviewOverride = useCallback((cfg: SiteConfigRecord, pagesOverride: PageRecord[]) => {
    applyThemeToDocument(cfg);
    setData((prev) =>
      prev
        ? {
            ...prev,
            mode: 'draft',
            siteConfig: cfg,
            pages: pagesOverride,
          }
        : prev,
    );
    setIsDraftPreview(true);
  }, []);

  const trackEvent = useCallback(
    (eventType: string, path: string, label = '', metadata: Record<string, unknown> = {}) => {
      fetch('/api/public/analytics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ eventType, path, label, metadata }),
      }).catch(() => {});
    },
    [],
  );

  const getPage = useCallback(
    (slug: string) => data?.pages.find((p) => p.slug === slug),
    [data?.pages],
  );

  return (
    <SiteContext.Provider
      value={{
        data,
        loading,
        error,
        isDraftPreview,
        refreshBootstrap,
        applyPreviewOverride,
        trackEvent,
        getPage,
      }}
    >
      {children}
    </SiteContext.Provider>
  );
}

export function useSite() {
  const ctx = useContext(SiteContext);
  if (!ctx) throw new Error('useSite must be used inside SiteProvider');
  return ctx;
}

export function usePageMeta(title?: string, description?: string) {
  const { data } = useSite();
  useEffect(() => {
    const seo = data?.siteConfig?.seoConfig;
    const resolvedTitle = title
      ? `${title}${seo?.titleSuffix ?? ' | TAQVION'}`
      : seo?.siteTitle ?? 'TAQVION — AI & Technology Agency';
    const resolvedDesc = description || seo?.defaultDescription || '';

    document.title = resolvedTitle;

    const updateMeta = (selector: string, content: string) => {
      const el = document.querySelector(selector);
      if (el && content) el.setAttribute('content', content);
    };

    updateMeta('meta[name="description"]', resolvedDesc);
    updateMeta('meta[property="og:title"]', resolvedTitle);
    updateMeta('meta[property="og:description"]', resolvedDesc);
    updateMeta('meta[name="twitter:title"]', resolvedTitle);
    updateMeta('meta[name="twitter:description"]', resolvedDesc);
  }, [title, description, data?.siteConfig?.seoConfig]);
}
