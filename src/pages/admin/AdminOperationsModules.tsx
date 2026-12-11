import React, { useEffect, useState } from 'react';
import { Copy, Download, Plus, Save, Trash2, Upload } from 'lucide-react';
import { authFetch } from '../../lib/firebase.ts';

export function OverviewAdminModule() {
  const [overview, setOverview] = useState<any>(null);

  useEffect(() => {
    (async () => {
      const res = await authFetch('/api/admin/overview');
      if (res.ok) setOverview(await res.json());
    })();
  }, []);

  if (!overview) return <div className="text-sm text-slate-600">Loading analytics...</div>;
  const s = overview.stats;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          ['Total Inquiries', s.totalInquiries],
          ['New Inquiries', s.newInquiries],
          ['AI Chat Sessions', s.chatbotSessions],
          ['AI Captured Leads', s.chatbotLeads],
          ['Services Active', s.servicesCount],
          ['Products Active', s.productsCount],
          ['Portfolio Projects', s.portfolioCount],
          ['Media Assets', s.mediaCount],
        ].map(([label, val]) => (
          <div key={String(label)} className="p-5 bg-white rounded-xl border border-slate-200">
            <p className="text-xs text-slate-500">{label}</p>
            <p className="text-2xl font-bold font-mono-tabular text-[#020B2D] mt-1">{val}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="p-5 bg-white rounded-xl border border-slate-200 space-y-3">
          <h3 className="font-display text-base font-bold text-[#020B2D]">
            Conversion Tracking Events
          </h3>
          <div className="space-y-2 text-xs">
            {Object.keys(s.conversions || {}).length === 0 ? (
              <p className="text-slate-500">Conversion events will appear as visitors interact with CTAs, WhatsApp, and forms.</p>
            ) : (
              Object.entries(s.conversions).map(([k, v]) => (
                <div key={k} className="flex justify-between py-1.5 border-b border-slate-100">
                  <span className="font-mono text-slate-700">{k}</span>
                  <span className="font-mono-tabular font-bold text-[#020B2D]">{String(v)}</span>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="p-5 bg-white rounded-xl border border-slate-200 space-y-3">
          <h3 className="font-display text-base font-bold text-[#020B2D]">
            Recent Consultation Inquiries
          </h3>
          <div className="space-y-2 text-xs">
            {overview.recentInquiries.length === 0 ? (
              <p className="text-slate-500">No consultation submissions yet.</p>
            ) : (
              overview.recentInquiries.map((inq: any) => (
                <div key={inq.id} className="p-3 rounded-lg bg-[#F5F7FA] flex justify-between">
                  <div>
                    <p className="font-bold text-[#020B2D]">{inq.fullName}</p>
                    <p className="text-slate-500">
                      {inq.interestedService || inq.type} · {inq.email}
                    </p>
                  </div>
                  <span className="font-mono text-[11px] uppercase text-[#0284C7]">{inq.status}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function InquiriesAdminModule() {
  const [rows, setRows] = useState<any[]>([]);

  const load = async () => {
    const res = await authFetch('/api/admin/inquiries');
    if (res.ok) {
      const json = await res.json();
      setRows(json.inquiries || []);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const updateStatus = async (id: number, status: string, adminNotes: string) => {
    await authFetch(`/api/admin/inquiries/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status, adminNotes }),
    });
    load();
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
      <div className="p-4 border-b border-slate-200">
        <h3 className="font-display text-base font-bold text-[#020B2D]">
          Consultation &amp; Project Inquiries ({rows.length})
        </h3>
      </div>
      {rows.length === 0 ? (
        <p className="p-6 text-sm text-slate-500">No inquiries submitted yet.</p>
      ) : (
        <div className="divide-y divide-slate-200">
          {rows.map((inq) => (
            <div key={inq.id} className="p-5 space-y-2 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="font-bold text-sm text-[#020B2D]">{inq.fullName}</span>
                  {inq.companyName && <span className="text-slate-500"> · {inq.companyName}</span>}
                  <p className="text-slate-600 mt-0.5">
                    {inq.email} · {inq.phone} {inq.country ? `· ${inq.country}` : ''}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={inq.status}
                    onChange={(e) => updateStatus(inq.id, e.target.value, inq.adminNotes || '')}
                    className="px-2.5 py-1.5 rounded border border-slate-300 bg-white font-semibold"
                  >
                    {['new', 'contacted', 'scheduled', 'qualified', 'archived'].map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={async () => {
                      await authFetch(`/api/admin/inquiries/${inq.id}`, { method: 'DELETE' });
                      load();
                    }}
                    className="text-red-600 hover:underline"
                  >
                    Delete
                  </button>
                </div>
              </div>
              <p className="text-slate-700">
                Interest: <strong>{inq.interestedProduct || inq.interestedService || inq.type}</strong>
                {inq.projectBudget ? ` · Budget: ${inq.projectBudget}` : ''}
                {inq.preferredDate ? ` · Meeting: ${inq.preferredDate} ${inq.preferredTime}` : ''}
              </p>
              {inq.projectDescription && (
                <p className="p-3 rounded bg-[#F5F7FA] text-slate-700">{inq.projectDescription}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function ChatbotAdminModule() {
  const [config, setConfig] = useState<any>(null);
  const [faqs, setFaqs] = useState<any[]>([]);
  const [sessions, setSessions] = useState<any[]>([]);
  const [messages, setMessages] = useState<any[]>([]);
  const [newFaq, setNewFaq] = useState({ question: '', answer: '', category: 'General' });
  const [msg, setMsg] = useState<string | null>(null);

  const load = async () => {
    const res = await authFetch('/api/admin/chatbot');
    if (res.ok) {
      const json = await res.json();
      setConfig(json.config);
      setFaqs(json.faqs || []);
      setSessions(json.sessions || []);
      setMessages(json.messages || []);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const saveConfig = async () => {
    if (!config) return;
    const res = await authFetch('/api/admin/chatbot', {
      method: 'PUT',
      body: JSON.stringify(config),
    });
    if (res.ok) setMsg('Chatbot configuration saved.');
  };

  const addFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await authFetch('/api/admin/chatbot/faqs', {
      method: 'POST',
      body: JSON.stringify(newFaq),
    });
    if (res.ok) {
      setNewFaq({ question: '', answer: '', category: 'General' });
      load();
    }
  };

  if (!config) return <div className="text-sm text-slate-600">Loading AI Assistant settings...</div>;

  return (
    <div className="space-y-6 text-xs">
      {msg && (
        <div className="p-3 rounded-lg bg-[#E8FCFF] border border-[#12D9FF] font-medium text-[#020B2D]">
          {msg}
        </div>
      )}

      <div className="p-5 bg-white rounded-xl border border-slate-200 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-base font-bold text-[#020B2D]">
            TAQVION AI Assistant Configuration
          </h3>
          <button
            type="button"
            onClick={saveConfig}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#020B2D] text-white font-semibold"
          >
            <Save className="w-3.5 h-3.5 text-[#00E5FF]" /> Save Settings
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block font-semibold text-slate-600 mb-1">Assistant Name</label>
            <input
              type="text"
              value={config.name}
              onChange={(e) => setConfig({ ...config, name: e.target.value })}
              className="w-full px-3 py-2 rounded border border-slate-300"
            />
          </div>
          <div>
            <label className="block font-semibold text-slate-600 mb-1">Gemini Model</label>
            <select
              value={config.modelName}
              onChange={(e) => setConfig({ ...config, modelName: e.target.value })}
              className="w-full px-3 py-2 rounded border border-slate-300 bg-white"
            >
              <option value="gemini-4-hydrogen">gemini-4-hydrogen (Fast &amp; Responsive)</option>
              <option value="gemini-4-neon">gemini-4-neon (Complex Reasoning)</option>
            </select>
          </div>
          <label className="flex items-center gap-2 pt-5 font-semibold text-[#020B2D]">
            <input
              type="checkbox"
              checked={config.enabled}
              onChange={(e) => setConfig({ ...config, enabled: e.target.checked })}
            />
            Enable Chatbot on Public Website
          </label>
        </div>

        <div>
          <label className="block font-semibold text-slate-600 mb-1">Welcome Message</label>
          <textarea
            rows={2}
            value={config.welcomeMessage}
            onChange={(e) => setConfig({ ...config, welcomeMessage: e.target.value })}
            className="w-full px-3 py-2 rounded border border-slate-300"
          />
        </div>
        <div>
          <label className="block font-semibold text-slate-600 mb-1">Knowledge Base Context</label>
          <textarea
            rows={3}
            value={config.knowledgeBase}
            onChange={(e) => setConfig({ ...config, knowledgeBase: e.target.value })}
            className="w-full px-3 py-2 rounded border border-slate-300"
          />
        </div>
        <p className="text-[11px] text-slate-500">
          Server-side Gemini API key is managed securely via platform environment Secrets (never stored in browser code).
        </p>
      </div>

      {/* FAQs */}
      <div className="p-5 bg-white rounded-xl border border-slate-200 space-y-4">
        <h3 className="font-display text-base font-bold text-[#020B2D]">Chatbot FAQs ({faqs.length})</h3>
        <form onSubmit={addFaq} className="grid grid-cols-1 sm:grid-cols-12 gap-2">
          <input
            type="text"
            required
            placeholder="FAQ question"
            value={newFaq.question}
            onChange={(e) => setNewFaq({ ...newFaq, question: e.target.value })}
            className="sm:col-span-4 px-3 py-2 rounded border border-slate-300"
          />
          <input
            type="text"
            required
            placeholder="Answer"
            value={newFaq.answer}
            onChange={(e) => setNewFaq({ ...newFaq, answer: e.target.value })}
            className="sm:col-span-6 px-3 py-2 rounded border border-slate-300"
          />
          <button
            type="submit"
            className="sm:col-span-2 px-3 py-2 rounded bg-[#020B2D] text-white font-semibold"
          >
            Add FAQ
          </button>
        </form>
        <div className="divide-y divide-slate-200">
          {faqs.map((f) => (
            <div key={f.id} className="py-3 flex items-start justify-between gap-4">
              <div>
                <p className="font-bold text-[#020B2D]">{f.question}</p>
                <p className="text-slate-600 mt-0.5">{f.answer}</p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  await authFetch(`/api/admin/chatbot/faqs/${f.id}`, { method: 'DELETE' });
                  load();
                }}
                className="text-red-600"
              >
                Delete
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Conversations */}
      <div className="p-5 bg-white rounded-xl border border-slate-200 space-y-3">
        <h3 className="font-display text-base font-bold text-[#020B2D]">
          Recent Chatbot Conversations ({sessions.length})
        </h3>
        {sessions.length === 0 ? (
          <p className="text-slate-500">No visitor chat conversations recorded yet.</p>
        ) : (
          <div className="space-y-3 max-h-80 overflow-y-auto">
            {sessions.map((sess) => {
              const msgs = messages.filter((m) => m.sessionId === sess.sessionId);
              return (
                <div key={sess.id} className="p-3 rounded-lg bg-[#F5F7FA] border border-slate-200 space-y-1.5">
                  <div className="flex justify-between font-bold text-[#020B2D]">
                    <span>
                      {sess.visitorName || 'Anonymous Visitor'} {sess.visitorEmail ? `(${sess.visitorEmail})` : ''}
                    </span>
                    <span className="font-mono text-[11px]">{sess.pageUrl}</span>
                  </div>
                  {msgs.map((m) => (
                    <p key={m.id} className="text-slate-700">
                      <strong>{m.role}:</strong> {m.content}
                    </p>
                  ))}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export function MediaLibraryAdminModule() {
  const [assets, setAssets] = useState<any[]>([]);
  const [uploading, setUploading] = useState(false);
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const load = async () => {
    const res = await authFetch('/api/admin/media');
    if (res.ok) {
      const json = await res.json();
      setAssets(json.media || []);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const { auth } = await import('../../lib/firebase.ts');
      const token = await auth.currentUser?.getIdToken();
      const fd = new FormData();
      fd.append('file', file);
      fd.append('folder', 'cms');
      const res = await fetch('/api/admin/media', {
        method: 'POST',
        headers: token ? { Authorization: `Bearer ${token}` } : {},
        body: fd,
      });
      if (res.ok) load();
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-5">
      <div className="p-5 bg-white rounded-xl border border-slate-200 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="font-display text-base font-bold text-[#020B2D]">Media Library</h3>
          <p className="text-xs text-slate-500">Upload images and videos for pages, leadership, products, and portfolio.</p>
        </div>
        <label className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-[#020B2D] text-white cursor-pointer">
          <Upload className="w-3.5 h-3.5 text-[#00E5FF]" />
          {uploading ? 'Uploading...' : 'Upload Image / Video'}
          <input type="file" accept="image/*,video/*" onChange={handleUpload} className="hidden" />
        </label>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {assets.map((a) => (
          <div key={a.id} className="bg-white rounded-xl border border-slate-200 overflow-hidden text-xs">
            {a.mimeType.startsWith('video/') ? (
              <video src={a.url} controls className="w-full h-36 bg-black" />
            ) : (
              <img src={a.url} alt={a.altText} className="w-full h-36 object-cover bg-slate-100" />
            )}
            <div className="p-3 space-y-2">
              <p className="font-semibold text-[#020B2D] truncate">{a.originalName}</p>
              <div className="flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(a.url);
                    setCopiedId(a.id);
                    setTimeout(() => setCopiedId(null), 1500);
                  }}
                  className="inline-flex items-center gap-1 text-[#0284C7] font-medium"
                >
                  <Copy className="w-3 h-3" /> {copiedId === a.id ? 'Copied' : 'Copy URL'}
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await authFetch(`/api/admin/media/${a.id}`, { method: 'DELETE' });
                    load();
                  }}
                  className="text-red-600"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SettingsPagesUsersBackupModule({
  onPublished,
}: {
  onPublished?: () => void;
}) {
  const [sub, setSub] = useState<'settings' | 'pages' | 'users' | 'backup'>('settings');
  const [draftConfig, setDraftConfig] = useState<any>(null);
  const [pages, setPages] = useState<any[]>([]);
  const [usersList, setUsersList] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [newPageTitle, setNewPageTitle] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserRole, setNewUserRole] = useState('editor');
  const [msg, setMsg] = useState<string | null>(null);

  const loadAll = async () => {
    const [custRes, usersRes, logsRes] = await Promise.all([
      authFetch('/api/admin/customizer'),
      authFetch('/api/admin/users'),
      authFetch('/api/admin/audit-logs'),
    ]);
    if (custRes.ok) {
      const j = await custRes.json();
      setDraftConfig(j.draftConfig);
      setPages(j.draftPages || []);
    }
    if (usersRes.ok) {
      const j = await usersRes.json();
      setUsersList(j.users || []);
    }
    if (logsRes.ok) {
      const j = await logsRes.json();
      setLogs(j.logs || []);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const saveAndPublishSettings = async () => {
    await authFetch('/api/admin/customizer/draft', {
      method: 'PUT',
      body: JSON.stringify({ siteConfig: draftConfig }),
    });
    await authFetch('/api/admin/customizer/publish', { method: 'POST' });
    setMsg('Contact, SEO, and Social settings saved & published.');
    onPublished?.();
  };

  const downloadBackup = async () => {
    const res = await authFetch('/api/admin/backup');
    if (res.ok) {
      const blob = new Blob([JSON.stringify(await res.json(), null, 2)], {
        type: 'application/json',
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `taqvion-cms-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  return (
    <div className="space-y-5 text-xs">
      {msg && (
        <div className="p-3 rounded-lg bg-[#E8FCFF] border border-[#12D9FF] font-medium text-[#020B2D]">
          {msg}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        {(
          [
            ['settings', 'Contact, SEO & Social'],
            ['pages', 'Website Pages'],
            ['users', 'Users & Permissions'],
            ['backup', 'Backup & Audit Logs'],
          ] as const
        ).map(([k, label]) => (
          <button
            key={k}
            type="button"
            onClick={() => setSub(k)}
            className={`px-4 py-2 font-semibold rounded-lg ${
              sub === k ? 'bg-[#020B2D] text-[#00E5FF]' : 'bg-white border border-slate-200 text-slate-700'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {sub === 'settings' && draftConfig && (
        <div className="p-6 bg-white rounded-xl border border-slate-200 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-bold text-[#020B2D]">
              Contact, Social Media &amp; SEO Settings
            </h3>
            <button
              type="button"
              onClick={saveAndPublishSettings}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#020B2D] text-white font-semibold"
            >
              <Save className="w-3.5 h-3.5 text-[#00E5FF]" /> Save &amp; Publish
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-semibold text-slate-600 mb-1">WhatsApp</label>
              <input
                type="text"
                value={draftConfig.contactConfig.whatsapp}
                onChange={(e) =>
                  setDraftConfig({
                    ...draftConfig,
                    contactConfig: { ...draftConfig.contactConfig, whatsapp: e.target.value },
                  })
                }
                className="w-full px-3 py-2 rounded border border-slate-300"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-600 mb-1">Phone</label>
              <input
                type="text"
                value={draftConfig.contactConfig.phone}
                onChange={(e) =>
                  setDraftConfig({
                    ...draftConfig,
                    contactConfig: { ...draftConfig.contactConfig, phone: e.target.value },
                  })
                }
                className="w-full px-3 py-2 rounded border border-slate-300"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-600 mb-1">Email</label>
              <input
                type="text"
                value={draftConfig.contactConfig.email}
                onChange={(e) =>
                  setDraftConfig({
                    ...draftConfig,
                    contactConfig: { ...draftConfig.contactConfig, email: e.target.value },
                  })
                }
                className="w-full px-3 py-2 rounded border border-slate-300"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-600 mb-1">Global SEO Title</label>
              <input
                type="text"
                value={draftConfig.seoConfig.siteTitle}
                onChange={(e) =>
                  setDraftConfig({
                    ...draftConfig,
                    seoConfig: { ...draftConfig.seoConfig, siteTitle: e.target.value },
                  })
                }
                className="w-full px-3 py-2 rounded border border-slate-300"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-600 mb-1">SEO Meta Description</label>
              <input
                type="text"
                value={draftConfig.seoConfig.defaultDescription}
                onChange={(e) =>
                  setDraftConfig({
                    ...draftConfig,
                    seoConfig: { ...draftConfig.seoConfig, defaultDescription: e.target.value },
                  })
                }
                className="w-full px-3 py-2 rounded border border-slate-300"
              />
            </div>
          </div>
        </div>
      )}

      {sub === 'pages' && (
        <div className="p-6 bg-white rounded-xl border border-slate-200 space-y-4">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const res = await authFetch('/api/admin/pages', {
                method: 'POST',
                body: JSON.stringify({ title: newPageTitle }),
              });
              if (res.ok) {
                setNewPageTitle('');
                loadAll();
              }
            }}
            className="flex gap-2 max-w-md"
          >
            <input
              type="text"
              required
              placeholder="New page title (e.g. Case Studies)"
              value={newPageTitle}
              onChange={(e) => setNewPageTitle(e.target.value)}
              className="flex-1 px-3 py-2 rounded border border-slate-300"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1 px-3 py-2 rounded bg-[#020B2D] text-white font-semibold"
            >
              <Plus className="w-3.5 h-3.5" /> Create Page
            </button>
          </form>

          <div className="divide-y divide-slate-200">
            {pages.map((p) => (
              <div key={p.slug} className="py-3 flex items-center justify-between">
                <div>
                  <span className="font-bold text-[#020B2D]">{p.title}</span>
                  <span className="text-slate-500 ml-2 font-mono">
                    /{p.slug === 'home' ? '' : p.slug}
                  </span>
                </div>
                {!p.isSystem && (
                  <button
                    type="button"
                    onClick={async () => {
                      await authFetch(`/api/admin/pages/${p.slug}`, { method: 'DELETE' });
                      loadAll();
                    }}
                    className="text-red-600"
                  >
                    Delete
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {sub === 'users' && (
        <div className="p-6 bg-white rounded-xl border border-slate-200 space-y-4">
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const res = await authFetch('/api/admin/users', {
                method: 'POST',
                body: JSON.stringify({ email: newUserEmail, role: newUserRole }),
              });
              if (res.ok) {
                setNewUserEmail('');
                loadAll();
              }
            }}
            className="flex flex-wrap gap-2"
          >
            <input
              type="email"
              required
              placeholder="Google account email..."
              value={newUserEmail}
              onChange={(e) => setNewUserEmail(e.target.value)}
              className="px-3 py-2 rounded border border-slate-300 min-w-[240px]"
            />
            <select
              value={newUserRole}
              onChange={(e) => setNewUserRole(e.target.value)}
              className="px-3 py-2 rounded border border-slate-300 bg-white"
            >
              <option value="admin">Admin</option>
              <option value="editor">Editor</option>
              <option value="viewer">Viewer</option>
            </select>
            <button
              type="submit"
              className="px-4 py-2 rounded bg-[#020B2D] text-white font-semibold"
            >
              Add User
            </button>
          </form>

          <div className="divide-y divide-slate-200">
            {usersList.map((u) => (
              <div key={u.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-bold text-[#020B2D]">{u.displayName || u.email}</p>
                  <p className="text-slate-500">{u.email}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-mono uppercase px-2 py-1 rounded bg-[#F5F7FA] border border-slate-200">
                    {u.role}
                  </span>
                  {u.role !== 'founder' && (
                    <select
                      value={u.role}
                      onChange={async (e) => {
                        await authFetch(`/api/admin/users/${u.id}`, {
                          method: 'PATCH',
                          body: JSON.stringify({ role: e.target.value }),
                        });
                        loadAll();
                      }}
                      className="px-2 py-1 rounded border border-slate-300 bg-white"
                    >
                      <option value="admin">admin</option>
                      <option value="editor">editor</option>
                      <option value="viewer">viewer</option>
                    </select>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {sub === 'backup' && (
        <div className="space-y-4">
          <div className="p-5 bg-white rounded-xl border border-slate-200 flex items-center justify-between">
            <div>
              <h3 className="font-display text-base font-bold text-[#020B2D]">
                Full CMS Database Backup
              </h3>
              <p className="text-slate-500">Export pages, theme configs, services, products, portfolio, and inquiries.</p>
            </div>
            <button
              type="button"
              onClick={downloadBackup}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#020B2D] text-white font-semibold"
            >
              <Download className="w-4 h-4 text-[#00E5FF]" /> Export JSON Backup
            </button>
          </div>

          <div className="p-5 bg-white rounded-xl border border-slate-200 space-y-3">
            <h3 className="font-display text-base font-bold text-[#020B2D]">Audit Logs</h3>
            <div className="divide-y divide-slate-100 max-h-80 overflow-y-auto">
              {logs.map((log) => (
                <div key={log.id} className="py-2 flex justify-between gap-4">
                  <span>
                    <strong className="text-[#020B2D]">{log.actorEmail}</strong> — {log.summary}
                  </span>
                  <span className="font-mono text-slate-400 shrink-0">
                    {new Date(log.createdAt).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
