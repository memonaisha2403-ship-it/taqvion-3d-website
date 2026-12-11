import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import { usePageMeta, useSite } from '../context/SiteContext.tsx';
import ServiceIcon3D from '../components/three/ServiceIcon3D.tsx';

export default function ServiceDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { data } = useSite();

  const categories = data?.serviceCategories ?? [];
  const services = data?.services ?? [];
  const anim = data?.siteConfig?.animationConfig;

  const matchedCategory = categories.find((c) => c.slug === slug);
  const matchedService = services.find((s) => s.slug === slug);

  usePageMeta(
    matchedCategory?.name || matchedService?.name || 'Service Details',
    matchedCategory?.description || matchedService?.shortDescription,
  );

  if (matchedCategory) {
    const catServices = services.filter((s) => s.categoryId === matchedCategory.id);
    return (
      <div className="bg-[#fcfcfc]">
        <div className="px-[15px] max-md:px-[6px] pt-[15px]">
          <section className="rounded-[30px] max-md:rounded-[24px] bg-[#100c20] text-white py-16 sm:py-20">
            <div className="max-w-7xl mx-auto px-6 sm:px-10 space-y-6">
              <Link
                to="/services"
                className="inline-flex items-center gap-2 text-xs font-medium text-[#a9a5f3] hover:text-white"
              >
                <ArrowLeft className="w-4 h-4" /> All Service Categories
              </Link>
              <div className="flex flex-col sm:flex-row sm:items-center gap-5">
                <ServiceIcon3D
                  kind={matchedCategory.icon3d}
                  enabled={anim?.enabled !== false && anim?.service3dEnabled !== false}
                  hovered
                />
                <div>
                  <p className="text-xs font-mono-tabular text-[#a9a5f3]">
                    Category /{matchedCategory.code}
                  </p>
                  <h1 className="font-display text-3xl sm:text-5xl font-normal tracking-tight">
                    {matchedCategory.name}
                  </h1>
                </div>
              </div>
              <p className="text-base sm:text-lg text-[#b7b5c6] max-w-3xl leading-relaxed">
                {matchedCategory.description}
              </p>
            </div>
          </section>
        </div>

        <section className="py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {catServices.map((srv) => (
                <div
                  key={srv.id}
                  className="p-7 bg-[#e8e8e8] rounded-[24px] flex flex-col justify-between gap-6"
                >
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-4">
                      <ServiceIcon3D
                        kind={srv.icon3d}
                        enabled={anim?.enabled !== false && anim?.service3dEnabled !== false}
                      />
                      {srv.pricingModel?.visible && srv.pricingModel?.startingPrice && (
                        <span className="text-xs font-mono-tabular font-semibold text-[#141123]">
                          {srv.pricingModel.label}: {srv.pricingModel.startingPrice}
                        </span>
                      )}
                    </div>
                    <div>
                      <h2 className="font-display text-2xl font-medium text-[#141123]">
                        {srv.name}
                      </h2>
                      <p className="text-sm text-[#5d5b66] mt-2 leading-relaxed">
                        {srv.shortDescription}
                      </p>
                    </div>

                    <div className="space-y-2">
                      <p className="text-xs font-medium text-[#5d5b66]">Key Capabilities</p>
                      <ul className="space-y-1.5">
                        {srv.features.slice(0, 4).map((f, idx) => (
                          <li key={idx} className="flex items-center gap-2 text-sm text-[#141123]">
                            <CheckCircle2 className="w-4 h-4 text-[#141123] shrink-0" />
                            <span>{f}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <p className="text-xs text-[#5d5b66]">
                      Technologies: {srv.technologies.join(' · ')}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-black/10 flex flex-wrap items-center gap-3">
                    <Link
                      to={`/services/${srv.slug}`}
                      className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium rounded-full bg-[#100c20] text-white hover:bg-[#141123]"
                    >
                      View Service Details
                      <ArrowRight className="w-3.5 h-3.5 text-[#a9a5f3]" />
                    </Link>
                    <Link
                      to={`/book-consultation?service=${encodeURIComponent(srv.name)}`}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#141123] hover:opacity-70"
                    >
                      Project Inquiry
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    );
  }

  if (matchedService) {
    const parentCat = categories.find((c) => c.id === matchedService.categoryId);
    const pricing = matchedService.pricingModel;

    return (
      <div className="bg-[#fcfcfc]">
        <div className="px-[15px] max-md:px-[6px] pt-[15px]">
          <section className="rounded-[30px] max-md:rounded-[24px] bg-[#100c20] text-white py-16 sm:py-20">
            <div className="max-w-5xl mx-auto px-6 sm:px-10 space-y-6">
              <Link
                to={parentCat ? `/services/${parentCat.slug}` : '/services'}
                className="inline-flex items-center gap-2 text-xs font-medium text-[#a9a5f3] hover:text-white"
              >
                <ArrowLeft className="w-4 h-4" /> {parentCat ? parentCat.name : 'All Services'}
              </Link>
              <div className="flex items-center gap-5">
                <ServiceIcon3D
                  kind={matchedService.icon3d}
                  enabled={anim?.enabled !== false && anim?.service3dEnabled !== false}
                  hovered
                />
                <div>
                  {parentCat && (
                    <p className="text-xs text-[#a9a5f3] font-medium">{parentCat.name}</p>
                  )}
                  <h1 className="font-display text-3xl sm:text-5xl font-normal tracking-tight">
                    {matchedService.name}
                  </h1>
                </div>
              </div>
              <p className="text-base sm:text-lg text-[#b7b5c6] leading-relaxed max-w-3xl">
                {matchedService.fullDescription}
              </p>
              <div className="pt-2">
                <Link
                  to={`/book-consultation?service=${encodeURIComponent(matchedService.name)}`}
                  className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-medium rounded-full bg-[#f8ec9e] text-[#141123] hover:opacity-90"
                >
                  Request Proposal for {matchedService.name}
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </section>
        </div>

        <section className="py-16">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="p-7 bg-[#e8e8e8] rounded-[24px] space-y-4">
                <h2 className="font-display text-xl font-medium text-[#141123]">Key Features</h2>
                <ul className="space-y-2.5">
                  {matchedService.features.map((f, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-sm text-[#141123]">
                      <CheckCircle2 className="w-4 h-4 text-[#141123] shrink-0 mt-0.5" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-7 bg-[#e8e8e8] rounded-[24px] space-y-4">
                <h2 className="font-display text-xl font-medium text-[#141123]">Business Benefits</h2>
                <ul className="space-y-2.5">
                  {matchedService.benefits.map((b, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-sm text-[#141123]">
                      <CheckCircle2 className="w-4 h-4 text-[#141123] shrink-0 mt-0.5" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
                <div className="pt-4 border-t border-black/10">
                  <p className="text-xs font-medium text-[#5d5b66] mb-1.5">Technology Stack</p>
                  <p className="text-sm text-[#141123] font-medium">
                    {matchedService.technologies.join(' · ')}
                  </p>
                </div>
              </div>
            </div>

            {/* Admin-Editable Pricing Section */}
            <div className="p-7 bg-[#100c20] text-white rounded-[24px] space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-xl font-medium text-white">
                    Engagement &amp; Pricing
                  </h2>
                  <p className="text-sm text-[#b7b5c6] mt-1">
                    {pricing?.customNote || 'Pricing is scoped to your workflow requirements and timeline.'}
                  </p>
                </div>
                {pricing?.visible && pricing.startingPrice && (
                  <div className="text-right">
                    <p className="text-xs text-[#a9a5f3]">{pricing.label}</p>
                    <p className="text-2xl font-medium font-mono-tabular text-white">
                      {pricing.startingPrice}
                    </p>
                    <p className="text-xs text-[#b7b5c6]">{pricing.billingCycle}</p>
                  </div>
                )}
              </div>

              {pricing?.visible && Array.isArray(pricing.tiers) && pricing.tiers.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                  {pricing.tiers.map((tier, idx) => (
                    <div key={idx} className="p-5 rounded-2xl border border-[#c4c1ff]/40 space-y-3">
                      <h3 className="font-medium text-white">{tier.name}</h3>
                      <p className="text-xl font-medium font-mono-tabular text-[#a9a5f3]">{tier.price}</p>
                      <p className="text-xs text-[#b7b5c6]">{tier.scope}</p>
                      <ul className="space-y-1 text-xs text-white/80 pt-2 border-t border-white/15">
                        {tier.deliverables.map((d, dIdx) => (
                          <li key={dIdx}>· {d}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}

              <div className="pt-2">
                <Link
                  to={`/book-consultation?service=${encodeURIComponent(matchedService.name)}`}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-full bg-[#f8ec9e] text-[#141123] hover:opacity-90"
                >
                  Book a Consultation for Exact Scope
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-24 text-center space-y-4">
      <h1 className="font-display text-3xl font-medium text-[#141123]">Service Not Found</h1>
      <p className="text-[#5d5b66]">Explore our full service directory to find the capability you need.</p>
      <Link
        to="/services"
        className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-full bg-[#100c20] text-white"
      >
        Browse Services
      </Link>
    </div>
  );
}
