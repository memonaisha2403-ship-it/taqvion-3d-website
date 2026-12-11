import React, { useEffect, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import {
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from 'lucide-react';
import { usePageMeta, useSite } from '../context/SiteContext.tsx';

export default function ContactPage() {
  const { data, trackEvent } = useSite();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const isConsultationMode = location.pathname === '/book-consultation';

  usePageMeta(
    isConsultationMode ? 'Book a Consultation' : 'Contact TAQVION',
    "Let's Build Something Great Together. Book a consultation, request a product demo, or reach TAQVION directly via WhatsApp, Call, or Email.",
  );

  const contact = data?.siteConfig?.contactConfig;
  const whatsapp = contact?.whatsapp || '+91 74878 61240';
  const phone = contact?.phone || '+91 84607 68898';
  const email = contact?.email || 'taqvion91@gmail.com';
  const whatsappDigits = whatsapp.replace(/[^0-9]/g, '');
  const phoneDigits = phone.replace(/[^0-9+]/g, '');

  const servicesList = (data?.services ?? []).map((s) => s.name);
  const productsList = (data?.products ?? []).map((p) => p.name);
  const allInterests = [...productsList, ...servicesList, 'Custom Digital Transformation'];

  const [formType, setFormType] = useState<'consultation' | 'project'>(
    isConsultationMode ? 'consultation' : 'consultation',
  );
  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<number | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [form, setForm] = useState({
    fullName: '',
    companyName: '',
    email: '',
    phone: '',
    country: '',
    interestedService: '',
    projectBudget: '',
    projectDescription: '',
    preferredDate: '',
    preferredTime: '',
  });

  useEffect(() => {
    const srv = searchParams.get('service');
    const prod = searchParams.get('product');
    if (prod || srv) {
      setForm((prev) => ({
        ...prev,
        interestedService: prod || srv || prev.interestedService,
      }));
    }
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);

    try {
      const res = await fetch('/api/public/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: formType,
          fullName: form.fullName,
          companyName: form.companyName,
          email: form.email,
          phone: form.phone,
          country: form.country,
          interestedService: form.interestedService,
          interestedProduct: productsList.includes(form.interestedService)
            ? form.interestedService
            : '',
          projectBudget: form.projectBudget,
          projectDescription: form.projectDescription,
          preferredDate: form.preferredDate,
          preferredTime: form.preferredTime,
          sourcePage: location.pathname,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setErrorMsg(json.error || 'Could not submit form.');
      } else {
        setSubmittedId(json.inquiry?.id ?? 1);
      }
    } catch {
      setErrorMsg('Network error submitting your request. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#fcfcfc]">
      {/* Header */}
      <div className="px-[15px] max-md:px-[6px] pt-[15px]">
        <section className="rounded-[30px] max-md:rounded-[24px] bg-[#100c20] text-white py-16 sm:py-20">
          <div className="max-w-7xl mx-auto px-6 sm:px-10 space-y-5">
            <p className="text-xs font-medium tracking-widest uppercase text-[#a9a5f3]">
              {isConsultationMode ? 'Consultation Booking' : 'Contact TAQVION'}
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-normal tracking-tight max-w-3xl" style={{ textWrap: 'balance' }}>
              Let&apos;s Build Something Great Together.
            </h1>
            <p className="text-base sm:text-lg text-[#b7b5c6] max-w-2xl leading-relaxed">
              Reach our team directly via WhatsApp, phone, or email, or schedule a structured consultation for custom software, AI automation, or a product demo.
            </p>
          </div>
        </section>
      </div>

      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Direct Channels Column */}
          <div className="lg:col-span-4 space-y-5">
            <div className="p-6 bg-[#e8e8e8] rounded-[24px] space-y-4">
              <h2 className="font-display text-xl font-medium text-[#141123]">Direct Channels</h2>

              <a
                href={`https://wa.me/${whatsappDigits}`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent('whatsapp_click', location.pathname, 'contact_whatsapp')}
                className="flex items-center justify-between p-4 rounded-2xl bg-[#100c20] text-white hover:bg-[#141123] transition-colors"
              >
                <div className="flex items-center gap-3">
                  <MessageCircle className="w-5 h-5 text-[#a9a5f3]" />
                  <div>
                    <p className="text-xs text-[#b7b5c6]">WhatsApp Us</p>
                    <p className="text-sm font-medium font-mono-tabular">{whatsapp}</p>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-[#a9a5f3]" />
              </a>

              <a
                href={`tel:${phoneDigits}`}
                onClick={() => trackEvent('call_click', location.pathname, 'contact_call')}
                className="flex items-center justify-between p-4 rounded-2xl bg-[#fcfcfc] text-[#141123] hover:bg-[#f8ec9e] transition-colors"
              >
                <div className="flex items-center gap-3">
                  <Phone className="w-5 h-5 text-[#141123]" />
                  <div>
                    <p className="text-xs text-[#5d5b66]">Direct Call</p>
                    <p className="text-sm font-medium font-mono-tabular">{phone}</p>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-[#5d5b66]" />
              </a>

              <a
                href={`mailto:${email}`}
                onClick={() => trackEvent('email_click', location.pathname, 'contact_email')}
                className="flex items-center justify-between p-4 rounded-2xl bg-[#fcfcfc] text-[#141123] hover:bg-[#f8ec9e] transition-colors"
              >
                <div className="flex items-center gap-3">
                  <Mail className="w-5 h-5 text-[#141123]" />
                  <div>
                    <p className="text-xs text-[#5d5b66]">Email</p>
                    <p className="text-sm font-medium">{email}</p>
                  </div>
                </div>
                <ArrowUpRight className="w-4 h-4 text-[#5d5b66]" />
              </a>
            </div>

            <div className="p-6 bg-[#e8e8e8] rounded-[24px] space-y-3">
              <h3 className="font-display text-base font-medium text-[#141123]">Location &amp; Hours</h3>
              <div className="flex items-start gap-2.5 text-sm text-[#5d5b66]">
                <MapPin className="w-4 h-4 text-[#141123] shrink-0 mt-1" />
                <span>{contact?.location || 'India · Serving Businesses Worldwide'}</span>
              </div>
              <div className="flex items-start gap-2.5 text-sm text-[#5d5b66]">
                <Clock className="w-4 h-4 text-[#141123] shrink-0 mt-1" />
                <span>{contact?.officeHours || 'Mon – Sat · 10:00 AM – 7:00 PM IST'}</span>
              </div>

              {(contact?.socialLinks ?? []).filter((s) => s.visible && s.url).length > 0 && (
                <div className="pt-3 border-t border-black/10 flex flex-wrap gap-3">
                  {(contact?.socialLinks ?? [])
                    .filter((s) => s.visible && s.url)
                    .map((s) => (
                      <a
                        key={s.platform}
                        href={s.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#141123] hover:opacity-70"
                      >
                        {s.label}
                        <ArrowUpRight className="w-3 h-3" />
                      </a>
                    ))}
                </div>
              )}
            </div>
          </div>

          {/* Consultation & Project Inquiry Form */}
          <div className="lg:col-span-8 p-6 sm:p-8 bg-[#e8e8e8] rounded-[28px]">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-black/10">
              <div>
                <h2 className="font-display text-2xl font-medium text-[#141123]">
                  {formType === 'consultation' ? 'Book a Consultation' : 'Project Inquiry'}
                </h2>
                <p className="text-sm text-[#5d5b66] mt-1">
                  Share your requirements and preferred meeting schedule below.
                </p>
              </div>
              <div className="flex gap-1 p-1 bg-[#fcfcfc] rounded-full">
                <button
                  type="button"
                  onClick={() => setFormType('consultation')}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-full transition-colors ${
                    formType === 'consultation'
                      ? 'bg-[#100c20] text-[#f8ec9e]'
                      : 'text-[#5d5b66] hover:text-[#141123]'
                  }`}
                >
                  Consultation Booking
                </button>
                <button
                  type="button"
                  onClick={() => setFormType('project')}
                  className={`px-3.5 py-1.5 text-xs font-medium rounded-full transition-colors ${
                    formType === 'project'
                      ? 'bg-[#100c20] text-[#f8ec9e]'
                      : 'text-[#5d5b66] hover:text-[#141123]'
                  }`}
                >
                  Project Inquiry
                </button>
              </div>
            </div>

            {submittedId ? (
              <div className="py-12 text-center space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-[#f8ec9e] text-[#141123] flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="font-display text-2xl font-medium text-[#141123]">
                  Request Confirmed
                </h3>
                <p className="text-sm text-[#5d5b66] max-w-md mx-auto leading-relaxed">
                  Thank you, {form.fullName}. Your inquiry (Reference #{submittedId}) has been saved. Our team will reach out via {form.email} or {form.phone}.
                </p>
                <div className="flex flex-wrap justify-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSubmittedId(null);
                      setForm({
                        fullName: '',
                        companyName: '',
                        email: '',
                        phone: '',
                        country: '',
                        interestedService: '',
                        projectBudget: '',
                        projectDescription: '',
                        preferredDate: '',
                        preferredTime: '',
                      });
                    }}
                    className="px-4 py-2 text-xs font-medium rounded-full border border-[#141123]/30 text-[#141123]"
                  >
                    Submit Another Request
                  </button>
                  <a
                    href={`https://wa.me/${whatsappDigits}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium rounded-full bg-[#100c20] text-[#f8ec9e]"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    Message on WhatsApp Now
                  </a>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="pt-6 space-y-5">
                {errorMsg && (
                  <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
                    {errorMsg}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Full name *
                    </label>
                    <input
                      type="text"
                      required
                      value={form.fullName}
                      onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                      placeholder="Your full name"
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:border-[#12D9FF]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Company name
                    </label>
                    <input
                      type="text"
                      value={form.companyName}
                      onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                      placeholder="Organization or business name"
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:border-[#12D9FF]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Email *
                    </label>
                    <input
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="name@company.com"
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:border-[#12D9FF]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Phone / WhatsApp *
                    </label>
                    <input
                      type="tel"
                      required
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      placeholder="+91 ..."
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:border-[#12D9FF]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Country
                    </label>
                    <input
                      type="text"
                      value={form.country}
                      onChange={(e) => setForm({ ...form, country: e.target.value })}
                      placeholder="e.g. India, UAE, UK, USA"
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:border-[#12D9FF]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Interested service or product
                    </label>
                    <select
                      value={form.interestedService}
                      onChange={(e) => setForm({ ...form, interestedService: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white focus:outline-none focus:border-[#12D9FF]"
                    >
                      <option value="">Select a solution...</option>
                      {allInterests.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Project budget
                    </label>
                    <select
                      value={form.projectBudget}
                      onChange={(e) => setForm({ ...form, projectBudget: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 bg-white focus:outline-none focus:border-[#12D9FF]"
                    >
                      <option value="">Select estimated range...</option>
                      <option value="Under $2,000 / ₹1.5L">Under $2,000 / ₹1.5L</option>
                      <option value="$2,000 – $5,000 / ₹1.5L – ₹4L">$2,000 – $5,000 / ₹1.5L – ₹4L</option>
                      <option value="$5,000 – $15,000 / ₹4L – ₹12L">$5,000 – $15,000 / ₹4L – ₹12L</option>
                      <option value="$15,000+ / Enterprise">Enterprise ($15,000+)</option>
                      <option value="Product License / Demo">Product License / Demo</option>
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="w-3 h-3" /> Preferred date
                        </span>
                      </label>
                      <input
                        type="date"
                        value={form.preferredDate}
                        onChange={(e) => setForm({ ...form, preferredDate: e.target.value })}
                        className="w-full px-3 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:border-[#12D9FF]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Preferred time
                      </label>
                      <input
                        type="time"
                        value={form.preferredTime}
                        onChange={(e) => setForm({ ...form, preferredTime: e.target.value })}
                        className="w-full px-3 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:border-[#12D9FF]"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Project description
                  </label>
                  <textarea
                    rows={4}
                    value={form.projectDescription}
                    onChange={(e) => setForm({ ...form, projectDescription: e.target.value })}
                    placeholder="Briefly describe your workflow, goals, timeline, or product demo requirements..."
                    className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-slate-300 focus:outline-none focus:border-[#12D9FF]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold rounded-lg bg-[#020B2D] text-white hover:bg-[#091c5c] disabled:opacity-50 transition-colors"
                >
                  <Send className="w-4 h-4 text-[#00E5FF]" />
                  {submitting ? 'Submitting...' : 'Submit Consultation Request'}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
