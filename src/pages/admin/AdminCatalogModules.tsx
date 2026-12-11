import React, { useEffect, useState } from 'react';
import { Plus, Save, Trash2 } from 'lucide-react';
import { authFetch } from '../../lib/firebase.ts';
import type {
  LeadershipProfileRecord,
  PortfolioProjectRecord,
  ProductRecord,
  ServiceCategoryRecord,
  ServiceRecord,
  TestimonialRecord,
} from '../../types/cms.ts';

export function ServicesAdminModule() {
  const [categories, setCategories] = useState<ServiceCategoryRecord[]>([]);
  const [services, setServices] = useState<ServiceRecord[]>([]);
  const [selectedServiceId, setSelectedServiceId] = useState<number | null>(null);
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newServiceName, setNewServiceName] = useState('');
  const [newServiceCategoryId, setNewServiceCategoryId] = useState<number>(0);
  const [msg, setMsg] = useState<string | null>(null);

  const load = async () => {
    const res = await authFetch('/api/admin/services');
    if (res.ok) {
      const json = await res.json();
      setCategories(json.categories || []);
      setServices(json.services || []);
      if (json.categories?.[0] && !newServiceCategoryId) {
        setNewServiceCategoryId(json.categories[0].id);
      }
      if (json.services?.[0] && !selectedServiceId) {
        setSelectedServiceId(json.services[0].id);
      }
    }
  };

  useEffect(() => {
    load();
  }, []);

  const currentService = services.find((s) => s.id === selectedServiceId);

  const createCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;
    const res = await authFetch('/api/admin/service-categories', {
      method: 'POST',
      body: JSON.stringify({
        code: String.fromCharCode(65 + categories.length),
        name: newCategoryName,
        tagline: `Custom solutions in ${newCategoryName}`,
        description: `Comprehensive capabilities across ${newCategoryName}.`,
      }),
    });
    if (res.ok) {
      setNewCategoryName('');
      setMsg('Service category added.');
      load();
    }
  };

  const createService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newServiceName.trim() || !newServiceCategoryId) return;
    const res = await authFetch('/api/admin/services', {
      method: 'POST',
      body: JSON.stringify({
        categoryId: newServiceCategoryId,
        name: newServiceName,
        shortDescription: `${newServiceName} engineered by TAQVION.`,
        fullDescription: `End-to-end ${newServiceName} designed and delivered by TAQVION.`,
        features: ['Tailored workflow architecture', 'Scalable deployment'],
        technologies: ['React', 'TypeScript', 'PostgreSQL'],
        benefits: ['Faster execution', 'Reliable scaling'],
      }),
    });
    if (res.ok) {
      const j = await res.json();
      setNewServiceName('');
      setSelectedServiceId(j.service?.id ?? null);
      setMsg('Service created.');
      load();
    }
  };

  const saveService = async () => {
    if (!currentService) return;
    const res = await authFetch(`/api/admin/services/${currentService.id}`, {
      method: 'PUT',
      body: JSON.stringify(currentService),
    });
    if (res.ok) {
      setMsg(`Saved "${currentService.name}" including pricing configuration.`);
      load();
    }
  };

  const deleteService = async (id: number) => {
    await authFetch(`/api/admin/services/${id}`, { method: 'DELETE' });
    setSelectedServiceId(null);
    load();
  };

  return (
    <div className="space-y-6">
      {msg && (
        <div className="p-3 rounded-lg bg-[#E8FCFF] border border-[#12D9FF] text-xs font-medium text-[#020B2D]">
          {msg}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <form onSubmit={createCategory} className="p-4 bg-white rounded-xl border border-slate-200 flex gap-2">
          <input
            type="text"
            value={newCategoryName}
            onChange={(e) => setNewCategoryName(e.target.value)}
            placeholder="New service category name..."
            className="flex-1 px-3 py-2 text-xs rounded-lg border border-slate-300"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold rounded-lg bg-[#020B2D] text-white"
          >
            <Plus className="w-3.5 h-3.5" /> Category
          </button>
        </form>

        <form onSubmit={createService} className="p-4 bg-white rounded-xl border border-slate-200 flex gap-2">
          <select
            value={newServiceCategoryId}
            onChange={(e) => setNewServiceCategoryId(Number(e.target.value))}
            className="px-2.5 py-2 text-xs rounded-lg border border-slate-300 bg-white"
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <input
            type="text"
            value={newServiceName}
            onChange={(e) => setNewServiceName(e.target.value)}
            placeholder="New service name..."
            className="flex-1 px-3 py-2 text-xs rounded-lg border border-slate-300"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold rounded-lg bg-[#020B2D] text-white"
          >
            <Plus className="w-3.5 h-3.5" /> Service
          </button>
        </form>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 bg-white rounded-xl border border-slate-200 p-3 max-h-[600px] overflow-y-auto space-y-1">
          {services.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSelectedServiceId(s.id)}
              className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-medium transition-colors ${
                selectedServiceId === s.id
                  ? 'bg-[#020B2D] text-[#00E5FF]'
                  : 'text-slate-700 hover:bg-[#F5F7FA]'
              }`}
            >
              {s.name}
            </button>
          ))}
        </div>

        <div className="lg:col-span-8 bg-white rounded-xl border border-slate-200 p-6 space-y-4">
          {currentService ? (
            <>
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-display text-lg font-bold text-[#020B2D]">
                  Edit: {currentService.name}
                </h3>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => deleteService(currentService.id)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs rounded-lg border border-red-200 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Delete
                  </button>
                  <button
                    type="button"
                    onClick={saveService}
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold rounded-lg bg-[#020B2D] text-white"
                  >
                    <Save className="w-3.5 h-3.5 text-[#00E5FF]" /> Save Service
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Service Name</label>
                  <input
                    type="text"
                    value={currentService.name}
                    onChange={(e) =>
                      setServices((prev) =>
                        prev.map((x) =>
                          x.id === currentService.id ? { ...x, name: e.target.value } : x,
                        ),
                      )
                    }
                    className="w-full px-3 py-2 rounded border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Category</label>
                  <select
                    value={currentService.categoryId}
                    onChange={(e) =>
                      setServices((prev) =>
                        prev.map((x) =>
                          x.id === currentService.id
                            ? { ...x, categoryId: Number(e.target.value) }
                            : x,
                        ),
                      )
                    }
                    className="w-full px-3 py-2 rounded border border-slate-300 bg-white"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="text-xs space-y-3">
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">
                    Short Description
                  </label>
                  <textarea
                    rows={2}
                    value={currentService.shortDescription}
                    onChange={(e) =>
                      setServices((prev) =>
                        prev.map((x) =>
                          x.id === currentService.id
                            ? { ...x, shortDescription: e.target.value }
                            : x,
                        ),
                      )
                    }
                    className="w-full px-3 py-2 rounded border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">
                    Full Description
                  </label>
                  <textarea
                    rows={3}
                    value={currentService.fullDescription}
                    onChange={(e) =>
                      setServices((prev) =>
                        prev.map((x) =>
                          x.id === currentService.id
                            ? { ...x, fullDescription: e.target.value }
                            : x,
                        ),
                      )
                    }
                    className="w-full px-3 py-2 rounded border border-slate-300"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-600 mb-1">
                      Features (comma separated)
                    </label>
                    <input
                      type="text"
                      value={currentService.features.join(', ')}
                      onChange={(e) =>
                        setServices((prev) =>
                          prev.map((x) =>
                            x.id === currentService.id
                              ? {
                                  ...x,
                                  features: e.target.value
                                    .split(',')
                                    .map((v) => v.trim())
                                    .filter(Boolean),
                                }
                              : x,
                          ),
                        )
                      }
                      className="w-full px-3 py-2 rounded border border-slate-300"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-600 mb-1">
                      Technologies (comma separated)
                    </label>
                    <input
                      type="text"
                      value={currentService.technologies.join(', ')}
                      onChange={(e) =>
                        setServices((prev) =>
                          prev.map((x) =>
                            x.id === currentService.id
                              ? {
                                  ...x,
                                  technologies: e.target.value
                                    .split(',')
                                    .map((v) => v.trim())
                                    .filter(Boolean),
                                }
                              : x,
                          ),
                        )
                      }
                      className="w-full px-3 py-2 rounded border border-slate-300"
                    />
                  </div>
                </div>
              </div>

              {/* Editable Service Pricing */}
              <div className="p-4 rounded-xl bg-[#F5F7FA] border border-slate-200 space-y-3 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#020B2D]">Editable Service Pricing</span>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={currentService.pricingModel?.visible ?? false}
                      onChange={(e) =>
                        setServices((prev) =>
                          prev.map((x) =>
                            x.id === currentService.id
                              ? {
                                  ...x,
                                  pricingModel: {
                                    ...x.pricingModel,
                                    visible: e.target.checked,
                                  },
                                }
                              : x,
                          ),
                        )
                      }
                    />
                    <span>Show Pricing Publicly</span>
                  </label>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <input
                    type="text"
                    value={currentService.pricingModel?.label || ''}
                    onChange={(e) =>
                      setServices((prev) =>
                        prev.map((x) =>
                          x.id === currentService.id
                            ? { ...x, pricingModel: { ...x.pricingModel, label: e.target.value } }
                            : x,
                        ),
                      )
                    }
                    placeholder="Label (e.g. Starting At)"
                    className="px-2.5 py-2 rounded border border-slate-300 bg-white"
                  />
                  <input
                    type="text"
                    value={currentService.pricingModel?.startingPrice || ''}
                    onChange={(e) =>
                      setServices((prev) =>
                        prev.map((x) =>
                          x.id === currentService.id
                            ? {
                                ...x,
                                pricingModel: {
                                  ...x.pricingModel,
                                  startingPrice: e.target.value,
                                },
                              }
                            : x,
                        ),
                      )
                    }
                    placeholder="Price (e.g. ₹25,000 / $499)"
                    className="px-2.5 py-2 rounded border border-slate-300 bg-white"
                  />
                  <input
                    type="text"
                    value={currentService.pricingModel?.billingCycle || ''}
                    onChange={(e) =>
                      setServices((prev) =>
                        prev.map((x) =>
                          x.id === currentService.id
                            ? {
                                ...x,
                                pricingModel: {
                                  ...x.pricingModel,
                                  billingCycle: e.target.value,
                                },
                              }
                            : x,
                        ),
                      )
                    }
                    placeholder="Billing cycle"
                    className="px-2.5 py-2 rounded border border-slate-300 bg-white"
                  />
                </div>
                <input
                  type="text"
                  value={currentService.pricingModel?.customNote || ''}
                  onChange={(e) =>
                    setServices((prev) =>
                      prev.map((x) =>
                        x.id === currentService.id
                          ? {
                              ...x,
                              pricingModel: { ...x.pricingModel, customNote: e.target.value },
                            }
                          : x,
                      ),
                    )
                  }
                  placeholder="Pricing note shown on service page"
                  className="w-full px-2.5 py-2 rounded border border-slate-300 bg-white"
                />
              </div>
            </>
          ) : (
            <p className="text-sm text-slate-500">Select a service on the left to edit.</p>
          )}
        </div>
      </div>
    </div>
  );
}

export function ProductsAdminModule() {
  const [products, setProducts] = useState<ProductRecord[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [newName, setNewName] = useState('');
  const [msg, setMsg] = useState<string | null>(null);

  const load = async () => {
    const res = await authFetch('/api/admin/products');
    if (res.ok) {
      const json = await res.json();
      setProducts(json.products || []);
      if (json.products?.[0] && !selectedId) setSelectedId(json.products[0].id);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const current = products.find((p) => p.id === selectedId);

  const createProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const res = await authFetch('/api/admin/products', {
      method: 'POST',
      body: JSON.stringify({
        code: `0${products.length + 1}`,
        name: newName,
        positioning: 'Intelligent Software Product by TAQVION',
        summary: `${newName} streamlines workflows and digital operations.`,
        description: `Complete enterprise capabilities powered by ${newName}.`,
        features: [{ title: 'Core Dashboard', description: 'Unified management interface' }],
      }),
    });
    if (res.ok) {
      const j = await res.json();
      setNewName('');
      setSelectedId(j.product?.id ?? null);
      setMsg('Product added.');
      load();
    }
  };

  const saveProduct = async () => {
    if (!current) return;
    const res = await authFetch(`/api/admin/products/${current.id}`, {
      method: 'PUT',
      body: JSON.stringify(current),
    });
    if (res.ok) {
      setMsg(`Saved "${current.name}".`);
      load();
    }
  };

  return (
    <div className="space-y-5">
      {msg && (
        <div className="p-3 rounded-lg bg-[#E8FCFF] border border-[#12D9FF] text-xs font-medium text-[#020B2D]">
          {msg}
        </div>
      )}

      <form onSubmit={createProduct} className="p-4 bg-white rounded-xl border border-slate-200 flex gap-2 max-w-lg">
        <input
          type="text"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="Add a new TAQVION product..."
          className="flex-1 px-3 py-2 text-xs rounded-lg border border-slate-300"
        />
        <button
          type="submit"
          className="inline-flex items-center gap-1 px-4 py-2 text-xs font-semibold rounded-lg bg-[#020B2D] text-white"
        >
          <Plus className="w-3.5 h-3.5" /> Add Product
        </button>
      </form>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 bg-white rounded-xl border border-slate-200 p-3 space-y-1">
          {products.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setSelectedId(p.id)}
              className={`w-full text-left px-3 py-2.5 rounded-lg text-xs font-semibold ${
                selectedId === p.id
                  ? 'bg-[#020B2D] text-[#00E5FF]'
                  : 'text-slate-700 hover:bg-[#F5F7FA]'
              }`}
            >
              {p.code}. {p.name}
            </button>
          ))}
        </div>

        <div className="lg:col-span-8 bg-white rounded-xl border border-slate-200 p-6 space-y-4 text-xs">
          {current && (
            <>
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-bold text-[#020B2D]">{current.name}</h3>
                <button
                  type="button"
                  onClick={saveProduct}
                  className="inline-flex items-center gap-1.5 px-4 py-2 font-semibold rounded-lg bg-[#020B2D] text-white"
                >
                  <Save className="w-3.5 h-3.5 text-[#00E5FF]" /> Save Product
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">Product Name</label>
                  <input
                    type="text"
                    value={current.name}
                    onChange={(e) =>
                      setProducts((prev) =>
                        prev.map((x) => (x.id === current.id ? { ...x, name: e.target.value } : x)),
                      )
                    }
                    className="w-full px-3 py-2 rounded border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-600 mb-1">External Website URL</label>
                  <input
                    type="text"
                    value={current.websiteUrl || ''}
                    onChange={(e) =>
                      setProducts((prev) =>
                        prev.map((x) =>
                          x.id === current.id ? { ...x, websiteUrl: e.target.value } : x,
                        ),
                      )
                    }
                    className="w-full px-3 py-2 rounded border border-slate-300"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-600 mb-1">Positioning Line</label>
                <input
                  type="text"
                  value={current.positioning}
                  onChange={(e) =>
                    setProducts((prev) =>
                      prev.map((x) =>
                        x.id === current.id ? { ...x, positioning: e.target.value } : x,
                      ),
                    )
                  }
                  className="w-full px-3 py-2 rounded border border-slate-300"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-600 mb-1">Full Description</label>
                <textarea
                  rows={3}
                  value={current.description}
                  onChange={(e) =>
                    setProducts((prev) =>
                      prev.map((x) =>
                        x.id === current.id ? { ...x, description: e.target.value } : x,
                      ),
                    )
                  }
                  className="w-full px-3 py-2 rounded border border-slate-300"
                />
              </div>

              {/* Features Editor */}
              <div className="space-y-2 pt-2 border-t border-slate-200">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#020B2D]">
                    Product Features ({current.features.length})
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setProducts((prev) =>
                        prev.map((x) =>
                          x.id === current.id
                            ? {
                                ...x,
                                features: [
                                  ...x.features,
                                  { title: 'New Feature', description: 'Feature description' },
                                ],
                              }
                            : x,
                        ),
                      )
                    }
                    className="px-2.5 py-1 rounded bg-[#E8FCFF] text-[#020B2D] font-semibold"
                  >
                    + Add Feature
                  </button>
                </div>
                <div className="max-h-56 overflow-y-auto space-y-2">
                  {current.features.map((f, idx) => (
                    <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                      <input
                        type="text"
                        value={f.title}
                        onChange={(e) =>
                          setProducts((prev) =>
                            prev.map((x) =>
                              x.id === current.id
                                ? {
                                    ...x,
                                    features: x.features.map((ft, fi) =>
                                      fi === idx ? { ...ft, title: e.target.value } : ft,
                                    ),
                                  }
                                : x,
                            ),
                          )
                        }
                        className="col-span-4 px-2 py-1.5 rounded border border-slate-300"
                      />
                      <input
                        type="text"
                        value={f.description}
                        onChange={(e) =>
                          setProducts((prev) =>
                            prev.map((x) =>
                              x.id === current.id
                                ? {
                                    ...x,
                                    features: x.features.map((ft, fi) =>
                                      fi === idx ? { ...ft, description: e.target.value } : ft,
                                    ),
                                  }
                                : x,
                            ),
                          )
                        }
                        className="col-span-7 px-2 py-1.5 rounded border border-slate-300"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setProducts((prev) =>
                            prev.map((x) =>
                              x.id === current.id
                                ? {
                                    ...x,
                                    features: x.features.filter((_, fi) => fi !== idx),
                                  }
                                : x,
                            ),
                          )
                        }
                        className="col-span-1 text-red-500 flex justify-center"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Media Attachments (Screenshots & Videos) */}
              <div className="space-y-2 pt-2 border-t border-slate-200">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#020B2D]">
                    Product Screenshots &amp; Videos ({current.media.length})
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setProducts((prev) =>
                        prev.map((x) =>
                          x.id === current.id
                            ? {
                                ...x,
                                media: [
                                  ...x.media,
                                  {
                                    id: `m-${Date.now()}`,
                                    type: 'image',
                                    url: '',
                                    caption: 'Dashboard Screenshot',
                                  },
                                ],
                              }
                            : x,
                        ),
                      )
                    }
                    className="px-2.5 py-1 rounded bg-[#E8FCFF] text-[#020B2D] font-semibold"
                  >
                    + Add Media URL
                  </button>
                </div>
                {current.media.map((m, idx) => (
                  <div key={m.id} className="grid grid-cols-12 gap-2 items-center">
                    <select
                      value={m.type}
                      onChange={(e) =>
                        setProducts((prev) =>
                          prev.map((x) =>
                            x.id === current.id
                              ? {
                                  ...x,
                                  media: x.media.map((mm, mi) =>
                                    mi === idx ? { ...mm, type: e.target.value as any } : mm,
                                  ),
                                }
                              : x,
                          ),
                        )
                      }
                      className="col-span-2 px-2 py-1.5 rounded border border-slate-300 bg-white"
                    >
                      <option value="image">Image</option>
                      <option value="video">Video</option>
                    </select>
                    <input
                      type="text"
                      value={m.url}
                      placeholder="/uploads/..."
                      onChange={(e) =>
                        setProducts((prev) =>
                          prev.map((x) =>
                            x.id === current.id
                              ? {
                                  ...x,
                                  media: x.media.map((mm, mi) =>
                                    mi === idx ? { ...mm, url: e.target.value } : mm,
                                  ),
                                }
                              : x,
                          ),
                        )
                      }
                      className="col-span-5 px-2 py-1.5 rounded border border-slate-300"
                    />
                    <input
                      type="text"
                      value={m.caption}
                      placeholder="Caption"
                      onChange={(e) =>
                        setProducts((prev) =>
                          prev.map((x) =>
                            x.id === current.id
                              ? {
                                  ...x,
                                  media: x.media.map((mm, mi) =>
                                    mi === idx ? { ...mm, caption: e.target.value } : mm,
                                  ),
                                }
                              : x,
                          ),
                        )
                      }
                      className="col-span-4 px-2 py-1.5 rounded border border-slate-300"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setProducts((prev) =>
                          prev.map((x) =>
                            x.id === current.id
                              ? { ...x, media: x.media.filter((_, mi) => mi !== idx) }
                              : x,
                          ),
                        )
                      }
                      className="col-span-1 text-red-500 flex justify-center"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export function PortfolioLeadershipAdminModule() {
  const [projects, setProjects] = useState<PortfolioProjectRecord[]>([]);
  const [leaders, setLeaders] = useState<LeadershipProfileRecord[]>([]);
  const [testimonials, setTestimonials] = useState<TestimonialRecord[]>([]);
  const [subTab, setSubTab] = useState<'portfolio' | 'leadership' | 'testimonials'>('portfolio');
  const [msg, setMsg] = useState<string | null>(null);

  const [newProj, setNewProj] = useState({
    title: '',
    clientName: '',
    industry: '',
    category: 'Websites',
    summary: '',
    description: '',
    technologies: '',
    imageUrl: '',
    projectUrl: '',
    featured: false,
  });

  const [newTesti, setNewTesti] = useState({
    authorName: '',
    authorRole: '',
    company: '',
    quote: '',
    projectOrProduct: '',
  });

  const load = async () => {
    const res = await authFetch('/api/admin/portfolio');
    if (res.ok) {
      const json = await res.json();
      setProjects(json.projects || []);
      setLeaders(json.leadership || []);
      setTestimonials(json.testimonials || []);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const addProject = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await authFetch('/api/admin/portfolio', {
      method: 'POST',
      body: JSON.stringify({
        ...newProj,
        technologies: newProj.technologies
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
        images: newProj.imageUrl ? [newProj.imageUrl] : [],
      }),
    });
    if (res.ok) {
      setNewProj({
        title: '',
        clientName: '',
        industry: '',
        category: 'Websites',
        summary: '',
        description: '',
        technologies: '',
        imageUrl: '',
        projectUrl: '',
        featured: false,
      });
      setMsg('Portfolio project published.');
      load();
    }
  };

  const addTestimonial = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await authFetch('/api/admin/testimonials', {
      method: 'POST',
      body: JSON.stringify(newTesti),
    });
    if (res.ok) {
      setNewTesti({ authorName: '', authorRole: '', company: '', quote: '', projectOrProduct: '' });
      setMsg('Testimonial published.');
      load();
    }
  };

  const saveLeader = async (leader: LeadershipProfileRecord) => {
    const res = await authFetch(`/api/admin/leadership/${leader.id}`, {
      method: 'PUT',
      body: JSON.stringify(leader),
    });
    if (res.ok) {
      setMsg(`Saved profile for ${leader.name}.`);
      load();
    }
  };

  return (
    <div className="space-y-5">
      {msg && (
        <div className="p-3 rounded-lg bg-[#E8FCFF] border border-[#12D9FF] text-xs font-medium text-[#020B2D]">
          {msg}
        </div>
      )}

      <div className="flex gap-2">
        {(['portfolio', 'leadership', 'testimonials'] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setSubTab(t)}
            className={`px-4 py-2 text-xs font-semibold rounded-lg capitalize ${
              subTab === t ? 'bg-[#020B2D] text-[#00E5FF]' : 'bg-white border border-slate-200 text-slate-700'
            }`}
          >
            {t}
          </button>
        ))}
      </div>

      {subTab === 'portfolio' && (
        <div className="space-y-6">
          <form onSubmit={addProject} className="p-5 bg-white rounded-xl border border-slate-200 space-y-3 text-xs">
            <h3 className="font-bold text-sm text-[#020B2D]">Publish Genuine Portfolio Project</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                required
                placeholder="Project title *"
                value={newProj.title}
                onChange={(e) => setNewProj({ ...newProj, title: e.target.value })}
                className="px-3 py-2 rounded border border-slate-300"
              />
              <input
                type="text"
                required
                placeholder="Client name *"
                value={newProj.clientName}
                onChange={(e) => setNewProj({ ...newProj, clientName: e.target.value })}
                className="px-3 py-2 rounded border border-slate-300"
              />
              <input
                type="text"
                required
                placeholder="Industry *"
                value={newProj.industry}
                onChange={(e) => setNewProj({ ...newProj, industry: e.target.value })}
                className="px-3 py-2 rounded border border-slate-300"
              />
              <select
                value={newProj.category}
                onChange={(e) => setNewProj({ ...newProj, category: e.target.value })}
                className="px-3 py-2 rounded border border-slate-300 bg-white"
              >
                {[
                  'Websites',
                  'Software',
                  'ERP',
                  'HMS',
                  'AI',
                  'Automation',
                  'Mobile Applications',
                  'E-commerce',
                  'Branding',
                ].map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <input
                type="text"
                placeholder="Technologies (comma separated)"
                value={newProj.technologies}
                onChange={(e) => setNewProj({ ...newProj, technologies: e.target.value })}
                className="px-3 py-2 rounded border border-slate-300"
              />
              <input
                type="text"
                placeholder="Image URL (/uploads/...)"
                value={newProj.imageUrl}
                onChange={(e) => setNewProj({ ...newProj, imageUrl: e.target.value })}
                className="px-3 py-2 rounded border border-slate-300"
              />
            </div>
            <input
              type="text"
              required
              placeholder="1-line summary *"
              value={newProj.summary}
              onChange={(e) => setNewProj({ ...newProj, summary: e.target.value })}
              className="w-full px-3 py-2 rounded border border-slate-300"
            />
            <textarea
              rows={2}
              required
              placeholder="Full project description *"
              value={newProj.description}
              onChange={(e) => setNewProj({ ...newProj, description: e.target.value })}
              className="w-full px-3 py-2 rounded border border-slate-300"
            />
            <button
              type="submit"
              className="px-4 py-2 font-semibold rounded-lg bg-[#020B2D] text-white"
            >
              Publish Project
            </button>
          </form>

          <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-200">
            {projects.length === 0 ? (
              <p className="p-5 text-xs text-slate-500">No portfolio projects published yet.</p>
            ) : (
              projects.map((p) => (
                <div key={p.id} className="p-4 flex items-center justify-between gap-4 text-xs">
                  <div>
                    <p className="font-bold text-[#020B2D]">{p.title}</p>
                    <p className="text-slate-500">
                      {p.category} · {p.clientName} · {p.industry}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await authFetch(`/api/admin/portfolio/${p.id}`, { method: 'DELETE' });
                      load();
                    }}
                    className="text-red-600 hover:underline"
                  >
                    Delete
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {subTab === 'leadership' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {leaders.map((leader) => (
            <div key={leader.id} className="p-5 bg-white rounded-xl border border-slate-200 space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-sm text-[#020B2D]">{leader.name}</h3>
                <button
                  type="button"
                  onClick={() => saveLeader(leader)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#020B2D] text-white font-semibold"
                >
                  <Save className="w-3.5 h-3.5 text-[#00E5FF]" /> Save
                </button>
              </div>
              <input
                type="text"
                value={leader.name}
                onChange={(e) =>
                  setLeaders((prev) =>
                    prev.map((l) => (l.id === leader.id ? { ...l, name: e.target.value } : l)),
                  )
                }
                placeholder="Full Name"
                className="w-full px-3 py-2 rounded border border-slate-300"
              />
              <input
                type="text"
                value={leader.role}
                onChange={(e) =>
                  setLeaders((prev) =>
                    prev.map((l) => (l.id === leader.id ? { ...l, role: e.target.value } : l)),
                  )
                }
                placeholder="Title / Role"
                className="w-full px-3 py-2 rounded border border-slate-300"
              />
              <input
                type="text"
                value={leader.photoUrl}
                onChange={(e) =>
                  setLeaders((prev) =>
                    prev.map((l) => (l.id === leader.id ? { ...l, photoUrl: e.target.value } : l)),
                  )
                }
                placeholder="Photo URL (/uploads/...)"
                className="w-full px-3 py-2 rounded border border-slate-300"
              />
              <textarea
                rows={3}
                value={leader.bio}
                onChange={(e) =>
                  setLeaders((prev) =>
                    prev.map((l) => (l.id === leader.id ? { ...l, bio: e.target.value } : l)),
                  )
                }
                className="w-full px-3 py-2 rounded border border-slate-300"
              />
            </div>
          ))}
        </div>
      )}

      {subTab === 'testimonials' && (
        <div className="space-y-5">
          <form onSubmit={addTestimonial} className="p-5 bg-white rounded-xl border border-slate-200 space-y-3 text-xs">
            <h3 className="font-bold text-sm text-[#020B2D]">Add Verified Client Testimonial</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <input
                type="text"
                required
                placeholder="Client name *"
                value={newTesti.authorName}
                onChange={(e) => setNewTesti({ ...newTesti, authorName: e.target.value })}
                className="px-3 py-2 rounded border border-slate-300"
              />
              <input
                type="text"
                required
                placeholder="Role *"
                value={newTesti.authorRole}
                onChange={(e) => setNewTesti({ ...newTesti, authorRole: e.target.value })}
                className="px-3 py-2 rounded border border-slate-300"
              />
              <input
                type="text"
                required
                placeholder="Company *"
                value={newTesti.company}
                onChange={(e) => setNewTesti({ ...newTesti, company: e.target.value })}
                className="px-3 py-2 rounded border border-slate-300"
              />
            </div>
            <textarea
              rows={2}
              required
              placeholder="Client quote *"
              value={newTesti.quote}
              onChange={(e) => setNewTesti({ ...newTesti, quote: e.target.value })}
              className="w-full px-3 py-2 rounded border border-slate-300"
            />
            <button
              type="submit"
              className="px-4 py-2 font-semibold rounded-lg bg-[#020B2D] text-white"
            >
              Add Testimonial
            </button>
          </form>

          <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-200">
            {testimonials.map((t) => (
              <div key={t.id} className="p-4 flex items-center justify-between gap-4 text-xs">
                <div>
                  <p className="font-bold text-[#020B2D]">
                    {t.authorName} · {t.company}
                  </p>
                  <p className="text-slate-600 mt-1">&ldquo;{t.quote}&rdquo;</p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    await authFetch(`/api/admin/testimonials/${t.id}`, { method: 'DELETE' });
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
      )}
    </div>
  );
}
