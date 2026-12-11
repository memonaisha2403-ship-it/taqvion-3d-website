import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { usePageMeta, useSite } from '../context/SiteContext.tsx';
import ProductInteractiveShowcase from '../components/products/ProductInteractiveShowcase.tsx';

export default function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { data } = useSite();

  const product = (data?.products ?? []).find((p) => p.slug === slug);
  usePageMeta(
    product?.name || 'TAQVION Product',
    product?.positioning || product?.summary,
  );

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center space-y-4">
        <h1 className="font-display text-3xl font-medium text-[#141123]">Product Not Found</h1>
        <Link
          to="/products"
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-full bg-[#100c20] text-white"
        >
          View All Products
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-[#fcfcfc]">
      {/* Hero Banner */}
      <div className="px-[15px] max-md:px-[6px] pt-[15px]">
        <section className="rounded-[30px] max-md:rounded-[24px] bg-[#100c20] text-white py-16 sm:py-20">
          <div className="max-w-7xl mx-auto px-6 sm:px-10 space-y-6">
            <Link
              to="/products"
              className="inline-flex items-center gap-2 text-xs font-medium text-[#a9a5f3] hover:text-white"
            >
              <ArrowLeft className="w-4 h-4" /> All TAQVION Products
            </Link>

            <div className="max-w-3xl space-y-4">
              <p className="text-xs font-mono-tabular font-medium text-[#a9a5f3]">
                Product /{product.code}
              </p>
              <h1 className="font-display text-4xl sm:text-5xl font-normal tracking-tight">
                {product.name}
              </h1>
              <p className="text-xl font-normal text-[#f8ec9e]">{product.positioning}</p>
              <p className="text-base text-[#b7b5c6] leading-relaxed">{product.description}</p>

              <div className="flex flex-wrap items-center gap-4 pt-3">
                <Link
                  to={`/book-consultation?product=${encodeURIComponent(product.name)}`}
                  className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-medium rounded-full bg-[#f8ec9e] text-[#141123] hover:opacity-90"
                >
                  {product.secondaryCtaLabel}
                  <ArrowRight className="w-4 h-4" />
                </Link>
                {product.websiteUrl && (
                  <a
                    href={product.websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-medium rounded-full border border-white/30 text-white hover:border-[#a9a5f3] hover:text-[#a9a5f3]"
                  >
                    Visit Product Website
                    <ArrowUpRight className="w-4 h-4" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </section>
      </div>

      {/* Interactive Product Simulation / Workspace */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
          <ProductInteractiveShowcase product={product} />

          {/* Complete Feature Grid */}
          <div className="space-y-6">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-medium text-[#141123]">
                Complete {product.name} Capabilities
              </h2>
              {product.pricingNote && (
                <p className="text-sm text-[#5d5b66] mt-1">{product.pricingNote}</p>
              )}
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {product.features.map((feat, idx) => (
                <div
                  key={idx}
                  className="p-5 bg-[#e8e8e8] rounded-2xl flex items-start gap-3"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#141123] shrink-0 mt-1" />
                  <div>
                    <h3 className="text-sm font-medium text-[#141123]">{feat.title}</h3>
                    <p className="text-xs text-[#5d5b66] mt-1 leading-relaxed">
                      {feat.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Admin-Uploaded Screenshots & Videos */}
          {product.media && product.media.length > 0 && (
            <div className="space-y-6">
              <h2 className="font-display text-2xl font-medium text-[#141123]">
                Product Screenshots &amp; Walkthroughs
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {product.media.map((m) => (
                  <div
                    key={m.id}
                    className="rounded-2xl overflow-hidden bg-[#e8e8e8]"
                  >
                    {m.type === 'video' ? (
                      <video src={m.url} controls className="w-full aspect-video bg-black" />
                    ) : (
                      <img
                        src={m.url}
                        alt={m.caption || product.name}
                        referrerPolicy="no-referrer"
                        className="w-full aspect-video object-cover"
                      />
                    )}
                    {m.caption && (
                      <p className="p-3 text-xs font-medium text-[#141123]">{m.caption}</p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
