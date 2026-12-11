import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Eye,
  EyeOff,
  GripVertical,
  Monitor,
  Plus,
  Rocket,
  Save,
  Smartphone,
  Tablet,
} from 'lucide-react';
import { authFetch } from '../../lib/firebase.ts';
import type { PageRecord, PageSectionBlock, SiteConfigRecord } from '../../types/cms.ts';

interface Props {
  onPublished?: () => void;
}

export default function VisualCustomizerModule({ onPublished }: Props) {
  const [draftConfig, setDraftConfig] = useState<SiteConfigRecord | null>(null);
  const [draftPages, setDraftPages] = useState<PageRecord[]>([]);
  const [selectedSlug, setSelectedSlug] = useState('home');
  const [tab, setTab] = useState<'sections' | 'theme' | 'navigation' | 'animation'>('sections');
  const [viewport, setViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  useEffect(() => {
    (async () => {
      const res = await authFetch('/api/admin/customizer');
      if (res.ok) {
        const json = await res.json();
        setDraftConfig(json.draftConfig);
        setDraftPages(json.draftPages || []);
      }
    })();
  }, []);

  const currentPage = draftPages.find((p) => p.slug === selectedSlug) ?? draftPages[0];

  const updateCurrentPage = (updater: (page: PageRecord) => PageRecord) => {
    if (!currentPage) return;
    setDraftPages((prev) =>
      prev.map((p) => (p.slug === currentPage.slug ? updater(p) : p)),
    );
  };

  const handleSaveDraft = async () => {
    if (!draftConfig) return;
    setSaving(true);
    setStatusMsg(null);
    try {
      const res = await authFetch('/api/admin/customizer/draft', {
        method: 'PUT',
        body: JSON.stringify({ siteConfig: draftConfig, pages: draftPages }),
      });
      if (res.ok) {
        setStatusMsg('Draft saved. Preview reflects draft state; public site stays unchanged until published.');
      } else {
        setStatusMsg('Failed to save draft.');
      }
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async () => {
    setPublishing(true);
    setStatusMsg(null);
    try {
      // Save latest draft first, then publish
      await authFetch('/api/admin/customizer/draft', {
        method: 'PUT',
        body: JSON.stringify({ siteConfig: draftConfig, pages: draftPages }),
      });
      const res = await authFetch('/api/admin/customizer/publish', { method: 'POST' });
      if (res.ok) {
        setStatusMsg('Published live! Visitors now see your updated design and content.');
        onPublished?.();
      } else {
        setStatusMsg('Publish failed.');
      }
    } finally {
      setPublishing(false);
    }
  };

  const reorderSections = (fromIdx: number, toIdx: number) => {
    if (!currentPage || toIdx < 0 || toIdx >= currentPage.sections.length) return;
    const sorted = [...currentPage.sections].sort((a, b) => a.sortOrder - b.sortOrder);
    const [moved] = sorted.splice(fromIdx, 1);
    sorted.splice(toIdx, 0, moved);
    const normalized = sorted.map((s, idx) => ({ ...s, sortOrder: idx + 1 }));
    updateCurrentPage((p) => ({ ...p, sections: normalized }));
  };

  const addCustomSection = () => {
    if (!currentPage) return;
    const nextOrder = currentPage.sections.length + 1;
    const newSec: PageSectionBlock = {
      id: `custom-${Date.now()}`,
      type: 'rich_text',
      title: 'New Custom Section',
      subtitle: 'Add a concise subtitle here',
      layout: 'centered',
      visible: true,
      sortOrder: nextOrder,
      backgroundStyle: 'white',
      content: {
        body: 'Write your custom section copy here.',
      },
    };
    updateCurrentPage((p) => ({ ...p, sections: [...p.sections, newSec] }));
  };

  if (!draftConfig) {
    return <div className="p-8 text-sm text-slate-600">Loading Visual Website Customizer...</div>;
  }

  const theme = draftConfig.themeConfig;
  const anim = draftConfig.animationConfig;
  const orderedSections = [...(currentPage?.sections ?? [])].sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <div className="space-y-5">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-4 rounded-xl border border-slate-200">
        <div>
          <h2 className="font-display text-lg font-bold text-[#020B2D]">
            Visual Website Customizer
          </h2>
          <p className="text-xs text-slate-500">
            Edit colors, typography, 3D animations, navigation, and drag-and-drop sections in Draft before publishing live.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleSaveDraft}
            disabled={saving}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg border border-slate-300 bg-white text-[#020B2D] hover:border-[#020B2D]"
          >
            <Save className="w-3.5 h-3.5" />
            {saving ? 'Saving...' : 'Save Draft'}
          </button>
          <button
            type="button"
            onClick={handlePublish}
            disabled={publishing}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-[#020B2D] text-[#00E5FF] hover:bg-[#091c5c]"
          >
            <Rocket className="w-3.5 h-3.5" />
            {publishing ? 'Publishing...' : 'Publish Live'}
          </button>
        </div>
      </div>

      {statusMsg && (
        <div className="p-3 rounded-lg bg-[#E8FCFF] border border-[#12D9FF] text-xs font-medium text-[#020B2D] flex items-center gap-2">
          <Check className="w-4 h-4 text-[#0284C7]" />
          {statusMsg}
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left Controls */}
        <div className="xl:col-span-5 bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="grid grid-cols-4 border-b border-slate-200 bg-[#F5F7FA] text-xs font-semibold">
            {(
              [
                ['sections', 'Sections'],
                ['theme', 'Theme'],
                ['navigation', 'Nav'],
                ['animation', '3D & Motion'],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => setTab(k)}
                className={`py-3 px-2 text-center transition-colors ${
                  tab === k ? 'bg-white text-[#020B2D] border-b-2 border-[#020B2D]' : 'text-slate-500 hover:text-slate-800'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="p-4 space-y-4 max-h-[680px] overflow-y-auto">
            {tab === 'sections' && currentPage && (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <select
                    value={selectedSlug}
                    onChange={(e) => setSelectedSlug(e.target.value)}
                    className="flex-1 px-3 py-2 text-xs font-semibold rounded-lg border border-slate-300 bg-white"
                  >
                    {draftPages.map((p) => (
                      <option key={p.slug} value={p.slug}>
                        Page: {p.title} (/{p.slug === 'home' ? '' : p.slug})
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={addCustomSection}
                    className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold rounded-lg bg-[#E8FCFF] text-[#020B2D] hover:bg-[#12D9FF]/30"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add Section
                  </button>
                </div>

                <div className="space-y-3">
                  {orderedSections.map((sec, idx) => (
                    <div
                      key={sec.id}
                      draggable
                      onDragStart={() => setDragIndex(idx)}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={() => {
                        if (dragIndex !== null && dragIndex !== idx) {
                          reorderSections(dragIndex, idx);
                        }
                        setDragIndex(null);
                      }}
                      className="p-3.5 rounded-xl border border-slate-200 bg-[#F5F7FA] space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <GripVertical className="w-4 h-4 text-slate-400 cursor-grab shrink-0" />
                          <span className="text-xs font-bold text-[#020B2D] truncate">
                            {sec.type.replace('_', ' ').toUpperCase()}
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => reorderSections(idx, idx - 1)}
                            className="p-1 rounded hover:bg-white text-slate-600"
                            title="Move up"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => reorderSections(idx, idx + 1)}
                            className="p-1 rounded hover:bg-white text-slate-600"
                            title="Move down"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              updateCurrentPage((p) => ({
                                ...p,
                                sections: p.sections.map((s) =>
                                  s.id === sec.id ? { ...s, visible: !s.visible } : s,
                                ),
                              }))
                            }
                            className="p-1 rounded hover:bg-white text-slate-600"
                            title={sec.visible ? 'Hide section' : 'Show section'}
                          >
                            {sec.visible ? (
                              <Eye className="w-3.5 h-3.5 text-emerald-600" />
                            ) : (
                              <EyeOff className="w-3.5 h-3.5 text-slate-400" />
                            )}
                          </button>
                        </div>
                      </div>

                      <input
                        type="text"
                        value={sec.title}
                        onChange={(e) =>
                          updateCurrentPage((p) => ({
                            ...p,
                            sections: p.sections.map((s) =>
                              s.id === sec.id ? { ...s, title: e.target.value } : s,
                            ),
                          }))
                        }
                        placeholder="Section title"
                        className="w-full px-2.5 py-1.5 text-xs rounded border border-slate-300 bg-white"
                      />
                      <input
                        type="text"
                        value={sec.subtitle}
                        onChange={(e) =>
                          updateCurrentPage((p) => ({
                            ...p,
                            sections: p.sections.map((s) =>
                              s.id === sec.id ? { ...s, subtitle: e.target.value } : s,
                            ),
                          }))
                        }
                        placeholder="Section subtitle"
                        className="w-full px-2.5 py-1.5 text-xs rounded border border-slate-300 bg-white"
                      />

                      <div className="grid grid-cols-2 gap-2">
                        <select
                          value={sec.backgroundStyle}
                          onChange={(e) =>
                            updateCurrentPage((p) => ({
                              ...p,
                              sections: p.sections.map((s) =>
                                s.id === sec.id
                                  ? { ...s, backgroundStyle: e.target.value as any }
                                  : s,
                              ),
                            }))
                          }
                          className="px-2 py-1.5 text-xs rounded border border-slate-300 bg-white"
                        >
                          <option value="navy">Bg: Primary Navy</option>
                          <option value="light">Bg: Light Slate</option>
                          <option value="white">Bg: Pure White</option>
                          <option value="cyan_tint">Bg: Light Cyan</option>
                        </select>
                        <select
                          value={sec.layout}
                          onChange={(e) =>
                            updateCurrentPage((p) => ({
                              ...p,
                              sections: p.sections.map((s) =>
                                s.id === sec.id ? { ...s, layout: e.target.value as any } : s,
                              ),
                            }))
                          }
                          className="px-2 py-1.5 text-xs rounded border border-slate-300 bg-white"
                        >
                          <option value="split">Layout: Split</option>
                          <option value="centered">Layout: Centered</option>
                          <option value="grid">Layout: Grid</option>
                          <option value="bento">Layout: Bento</option>
                        </select>
                      </div>

                      {sec.type === 'hero' && (
                        <div className="grid grid-cols-3 gap-2 pt-1">
                          <input
                            type="text"
                            value={String(sec.content?.primaryCtaLabel || '')}
                            onChange={(e) =>
                              updateCurrentPage((p) => ({
                                ...p,
                                sections: p.sections.map((s) =>
                                  s.id === sec.id
                                    ? {
                                        ...s,
                                        content: { ...s.content, primaryCtaLabel: e.target.value },
                                      }
                                    : s,
                                ),
                              }))
                            }
                            placeholder="CTA 1"
                            className="px-2 py-1 text-xs rounded border border-slate-300 bg-white"
                          />
                          <input
                            type="text"
                            value={String(sec.content?.secondaryCtaLabel || '')}
                            onChange={(e) =>
                              updateCurrentPage((p) => ({
                                ...p,
                                sections: p.sections.map((s) =>
                                  s.id === sec.id
                                    ? {
                                        ...s,
                                        content: { ...s.content, secondaryCtaLabel: e.target.value },
                                      }
                                    : s,
                                ),
                              }))
                            }
                            placeholder="CTA 2"
                            className="px-2 py-1 text-xs rounded border border-slate-300 bg-white"
                          />
                          <input
                            type="text"
                            value={String(sec.content?.tertiaryCtaLabel || '')}
                            onChange={(e) =>
                              updateCurrentPage((p) => ({
                                ...p,
                                sections: p.sections.map((s) =>
                                  s.id === sec.id
                                    ? {
                                        ...s,
                                        content: { ...s.content, tertiaryCtaLabel: e.target.value },
                                      }
                                    : s,
                                ),
                              }))
                            }
                            placeholder="CTA 3"
                            className="px-2 py-1 text-xs rounded border border-slate-300 bg-white"
                          />
                        </div>
                      )}

                      {sec.type === 'rich_text' && typeof sec.content?.body === 'string' && (
                        <textarea
                          rows={3}
                          value={sec.content.body}
                          onChange={(e) =>
                            updateCurrentPage((p) => ({
                              ...p,
                              sections: p.sections.map((s) =>
                                s.id === sec.id
                                  ? { ...s, content: { ...s.content, body: e.target.value } }
                                  : s,
                              ),
                            }))
                          }
                          className="w-full px-2.5 py-1.5 text-xs rounded border border-slate-300 bg-white"
                        />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {tab === 'theme' && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Primary Navy
                    </label>
                    <input
                      type="color"
                      value={theme.primaryNavy}
                      onChange={(e) =>
                        setDraftConfig({
                          ...draftConfig,
                          themeConfig: { ...theme, primaryNavy: e.target.value },
                        })
                      }
                      className="w-full h-9 rounded border border-slate-300"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Cyan Accent
                    </label>
                    <input
                      type="color"
                      value={theme.cyan}
                      onChange={(e) =>
                        setDraftConfig({
                          ...draftConfig,
                          themeConfig: { ...theme, cyan: e.target.value },
                        })
                      }
                      className="w-full h-9 rounded border border-slate-300"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Electric Cyan
                    </label>
                    <input
                      type="color"
                      value={theme.electricCyan}
                      onChange={(e) =>
                        setDraftConfig({
                          ...draftConfig,
                          themeConfig: { ...theme, electricCyan: e.target.value },
                        })
                      }
                      className="w-full h-9 rounded border border-slate-300"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Light Background
                    </label>
                    <input
                      type="color"
                      value={theme.lightBackground}
                      onChange={(e) =>
                        setDraftConfig({
                          ...draftConfig,
                          themeConfig: { ...theme, lightBackground: e.target.value },
                        })
                      }
                      className="w-full h-9 rounded border border-slate-300"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Display Font
                    </label>
                    <select
                      value={theme.displayFont}
                      onChange={(e) =>
                        setDraftConfig({
                          ...draftConfig,
                          themeConfig: { ...theme, displayFont: e.target.value },
                        })
                      }
                      className="w-full px-2.5 py-2 text-xs rounded border border-slate-300 bg-white"
                    >
                      <option value="Plus Jakarta Sans">Plus Jakarta Sans</option>
                      <option value="Outfit">Outfit</option>
                      <option value="Manrope">Manrope</option>
                      <option value="DM Sans">DM Sans</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Base Font Size ({theme.baseFontSize}px)
                    </label>
                    <input
                      type="range"
                      min={14}
                      max={18}
                      value={theme.baseFontSize}
                      onChange={(e) =>
                        setDraftConfig({
                          ...draftConfig,
                          themeConfig: { ...theme, baseFontSize: Number(e.target.value) },
                        })
                      }
                      className="w-full"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Button Radius
                    </label>
                    <select
                      value={theme.buttonRadius}
                      onChange={(e) =>
                        setDraftConfig({
                          ...draftConfig,
                          themeConfig: { ...theme, buttonRadius: e.target.value },
                        })
                      }
                      className="w-full px-2.5 py-2 text-xs rounded border border-slate-300 bg-white"
                    >
                      <option value="4px">Sharp (4px)</option>
                      <option value="8px">Standard (8px)</option>
                      <option value="12px">Rounded (12px)</option>
                      <option value="9999px">Capsule</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">
                      Theme Mode
                    </label>
                    <select
                      value={theme.themeMode}
                      onChange={(e) =>
                        setDraftConfig({
                          ...draftConfig,
                          themeConfig: { ...theme, themeMode: e.target.value as any },
                        })
                      }
                      className="w-full px-2.5 py-2 text-xs rounded border border-slate-300 bg-white"
                    >
                      <option value="hybrid">Navy Hero + Light Content</option>
                      <option value="dark">Full Dark Mode</option>
                      <option value="light">Clean Light Focus</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Logo URL (Keep official TAQVION logo or upload via Media Library)
                  </label>
                  <input
                    type="text"
                    value={draftConfig.logoUrl}
                    onChange={(e) => setDraftConfig({ ...draftConfig, logoUrl: e.target.value })}
                    className="w-full px-3 py-2 text-xs rounded border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">
                    Custom Hero Background URL (Optional)
                  </label>
                  <input
                    type="text"
                    value={theme.heroBackgroundUrl}
                    onChange={(e) =>
                      setDraftConfig({
                        ...draftConfig,
                        themeConfig: { ...theme, heroBackgroundUrl: e.target.value },
                      })
                    }
                    placeholder="/uploads/... or https://..."
                    className="w-full px-3 py-2 text-xs rounded border border-slate-300"
                  />
                </div>
              </div>
            )}

            {tab === 'navigation' && (
              <div className="space-y-3">
                {draftConfig.navigationItems.map((nav, idx) => (
                  <div
                    key={nav.id}
                    className="p-3 rounded-lg bg-[#F5F7FA] border border-slate-200 grid grid-cols-12 gap-2 items-center"
                  >
                    <input
                      type="text"
                      value={nav.label}
                      onChange={(e) =>
                        setDraftConfig({
                          ...draftConfig,
                          navigationItems: draftConfig.navigationItems.map((n, i) =>
                            i === idx ? { ...n, label: e.target.value } : n,
                          ),
                        })
                      }
                      className="col-span-5 px-2 py-1.5 text-xs rounded border border-slate-300 bg-white"
                    />
                    <input
                      type="text"
                      value={nav.path}
                      onChange={(e) =>
                        setDraftConfig({
                          ...draftConfig,
                          navigationItems: draftConfig.navigationItems.map((n, i) =>
                            i === idx ? { ...n, path: e.target.value } : n,
                          ),
                        })
                      }
                      className="col-span-5 px-2 py-1.5 text-xs rounded border border-slate-300 bg-white font-mono"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setDraftConfig({
                          ...draftConfig,
                          navigationItems: draftConfig.navigationItems.map((n, i) =>
                            i === idx ? { ...n, visible: !n.visible } : n,
                          ),
                        })
                      }
                      className="col-span-2 flex justify-center p-1.5 rounded bg-white border border-slate-200"
                    >
                      {nav.visible ? (
                        <Eye className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <EyeOff className="w-3.5 h-3.5 text-slate-400" />
                      )}
                    </button>
                  </div>
                ))}
              </div>
            )}

            {tab === 'animation' && (
              <div className="space-y-4 text-xs">
                <label className="flex items-center justify-between p-3 rounded-lg bg-[#F5F7FA] border border-slate-200">
                  <span className="font-semibold text-[#020B2D]">Enable Global Animations</span>
                  <input
                    type="checkbox"
                    checked={anim.enabled}
                    onChange={(e) =>
                      setDraftConfig({
                        ...draftConfig,
                        animationConfig: { ...anim, enabled: e.target.checked },
                      })
                    }
                  />
                </label>
                <label className="flex items-center justify-between p-3 rounded-lg bg-[#F5F7FA] border border-slate-200">
                  <span className="font-semibold text-[#020B2D]">Hero 3D Neural Globe</span>
                  <input
                    type="checkbox"
                    checked={anim.hero3dEnabled}
                    onChange={(e) =>
                      setDraftConfig({
                        ...draftConfig,
                        animationConfig: { ...anim, hero3dEnabled: e.target.checked },
                      })
                    }
                  />
                </label>
                <label className="flex items-center justify-between p-3 rounded-lg bg-[#F5F7FA] border border-slate-200">
                  <span className="font-semibold text-[#020B2D]">3D Service Category Icons</span>
                  <input
                    type="checkbox"
                    checked={anim.service3dEnabled}
                    onChange={(e) =>
                      setDraftConfig({
                        ...draftConfig,
                        animationConfig: { ...anim, service3dEnabled: e.target.checked },
                      })
                    }
                  />
                </label>

                <div>
                  <label className="block font-semibold text-slate-600 mb-1">
                    Animation Intensity
                  </label>
                  <select
                    value={anim.intensity}
                    onChange={(e) =>
                      setDraftConfig({
                        ...draftConfig,
                        animationConfig: { ...anim, intensity: e.target.value as any },
                      })
                    }
                    className="w-full px-3 py-2 rounded border border-slate-300 bg-white"
                  >
                    <option value="low">Low (Battery &amp; Mobile Optimized)</option>
                    <option value="medium">Medium (Balanced)</option>
                    <option value="high">High (Maximum Detail)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-semibold text-slate-600 mb-1">
                    Particle Density ({anim.particleDensity})
                  </label>
                  <input
                    type="range"
                    min={200}
                    max={1400}
                    step={100}
                    value={anim.particleDensity}
                    onChange={(e) =>
                      setDraftConfig({
                        ...draftConfig,
                        animationConfig: { ...anim, particleDensity: Number(e.target.value) },
                      })
                    }
                    className="w-full"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-600 mb-1">
                    Globe Rotation Speed ({anim.globeRotationSpeed}x)
                  </label>
                  <input
                    type="range"
                    min={0.2}
                    max={2.5}
                    step={0.1}
                    value={anim.globeRotationSpeed}
                    onChange={(e) =>
                      setDraftConfig({
                        ...draftConfig,
                        animationConfig: {
                          ...anim,
                          globeRotationSpeed: Number(e.target.value),
                        },
                      })
                    }
                    className="w-full"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Responsive Live Preview */}
        <div className="xl:col-span-7 bg-white rounded-xl border border-slate-200 overflow-hidden flex flex-col">
          <div className="px-4 py-3 border-b border-slate-200 bg-[#F5F7FA] flex items-center justify-between gap-4">
            <span className="text-xs font-semibold text-[#020B2D]">
              Live Draft Layout Preview — {currentPage?.title}
            </span>
            <div className="flex items-center gap-1 bg-white p-1 rounded-lg border border-slate-200">
              <button
                type="button"
                onClick={() => setViewport('desktop')}
                className={`p-1.5 rounded ${viewport === 'desktop' ? 'bg-[#020B2D] text-[#00E5FF]' : 'text-slate-500'}`}
                title="Desktop Preview"
              >
                <Monitor className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewport('tablet')}
                className={`p-1.5 rounded ${viewport === 'tablet' ? 'bg-[#020B2D] text-[#00E5FF]' : 'text-slate-500'}`}
                title="Tablet Preview"
              >
                <Tablet className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewport('mobile')}
                className={`p-1.5 rounded ${viewport === 'mobile' ? 'bg-[#020B2D] text-[#00E5FF]' : 'text-slate-500'}`}
                title="Mobile Preview"
              >
                <Smartphone className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="p-5 bg-slate-100 flex justify-center overflow-y-auto max-h-[680px]">
            <div
              className="bg-white border border-slate-300 rounded-xl overflow-hidden shadow-md transition-all"
              style={{
                width: viewport === 'mobile' ? '390px' : viewport === 'tablet' ? '768px' : '100%',
                fontFamily: theme.bodyFont,
              }}
            >
              {/* Simulated Header */}
              <div
                className="px-4 py-3 flex items-center justify-between text-white"
                style={{ backgroundColor: theme.primaryNavy }}
              >
                <div className="flex items-center gap-2">
                  <img
                    src={draftConfig.logoUrl}
                    alt="Logo"
                    className="w-6 h-6 rounded object-cover"
                  />
                  <span className="text-sm font-bold">TAQVION</span>
                </div>
                {viewport !== 'mobile' && (
                  <div className="flex gap-3 text-[11px] text-slate-200">
                    {draftConfig.navigationItems
                      .filter((n) => n.visible && !n.isPrimaryCta)
                      .slice(0, 5)
                      .map((n) => (
                        <span key={n.id}>{n.label}</span>
                      ))}
                  </div>
                )}
                <span
                  className="px-2.5 py-1 text-[10px] font-semibold text-[#020B2D]"
                  style={{
                    backgroundColor: theme.cyan,
                    borderRadius: theme.buttonRadius,
                  }}
                >
                  Book Consultation
                </span>
              </div>

              {/* Rendered Draft Sections */}
              <div className="divide-y divide-slate-200">
                {orderedSections
                  .filter((s) => s.visible)
                  .map((sec) => {
                    const bg =
                      sec.backgroundStyle === 'navy'
                        ? theme.primaryNavy
                        : sec.backgroundStyle === 'cyan_tint'
                          ? theme.lightCyan
                          : sec.backgroundStyle === 'light'
                            ? theme.lightBackground
                            : theme.surfaceWhite;
                    const textColor = sec.backgroundStyle === 'navy' ? '#FFFFFF' : '#020B2D';
                    return (
                      <div
                        key={sec.id}
                        className="p-6 space-y-2"
                        style={{ backgroundColor: bg, color: textColor }}
                      >
                        <p className="text-[10px] font-mono uppercase opacity-70">
                          {sec.type} · {sec.layout}
                        </p>
                        <h3
                          className="font-bold text-lg"
                          style={{ fontFamily: theme.displayFont }}
                        >
                          {sec.title}
                        </h3>
                        {sec.subtitle && <p className="text-xs opacity-80">{sec.subtitle}</p>}
                        {sec.type === 'hero' && (
                          <div className="flex flex-wrap gap-2 pt-2">
                            <span
                              className="px-3 py-1.5 text-xs font-semibold text-[#020B2D]"
                              style={{
                                backgroundColor: theme.cyan,
                                borderRadius: theme.buttonRadius,
                              }}
                            >
                              {String(sec.content?.primaryCtaLabel || 'Explore Our Solutions')}
                            </span>
                            <span
                              className="px-3 py-1.5 text-xs font-semibold border border-white/30"
                              style={{ borderRadius: theme.buttonRadius }}
                            >
                              {String(sec.content?.secondaryCtaLabel || 'Discover TAQVION')}
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
