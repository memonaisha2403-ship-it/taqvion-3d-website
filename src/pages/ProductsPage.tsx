import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, CheckCircle2 } from 'lucide-react';
import { usePageMeta, useSite } from '../context/SiteContext.tsx';

export default function ProductsPage() {
  const { data } = useSite();
  usePageMeta(
    'Our Products — TAQVION ERP, HMS, Billing & Cricket Auction',
    'Discover TAQVION proprietary enterprise software products: TAQVION ERP, TAQVION HMS, TAQVION Billing & Inventory, and TAQVION Cricket Auction.',
  );

  const products = data?.products ?? [];

  return (
    <div className="bg-[#fcfcfc]">
      <div className="px-[15px] max-md:px-[6px] pt-[15px]">
        <section className="rounded-[30px] max-md:rounded-[24px] bg-[#100c20] text-white py-16 sm:py-20">
          <div className="max-w-7xl mx-auto px-6 sm:px-10 space-y-5">
            <p className="text-xs font-medium tracking-widest uppercase text-[#a9a5f3]">
              Proprietary Software Ecosystem
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-normal tracking-tight max-w-3xl" style={{ textWrap: 'balance' }}>
              Intelligent Digital Products Built for Real-World Operations.
            </h1>
            <p className="text-base sm:text-lg text-[#b7b5c6] max-w-2xl leading-relaxed">
              Explore TAQVION’s flagship software platforms across enterprise ERP, healthcare operations, smart retail billing, and live cricket auctions.
            </p>
          </div>
        </section>
      </div>

      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          {products.map((product) => (
            <div
              key={product.id}
              className="p-8 bg-[#e8e8e8] rounded-[28px] grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
            >
              <div className="lg:col-span-5 space-y-4">
                <div className="flex items-center gap-3 text-xs text-[#5d5b66]">
                  <span className="font-mono-tabular font-semibold text-[#141123]">
                    Product /{product.code}
                  </span>
                  {product.websiteUrl && (
                    <>
                      <span aria-hidden="true">·</span>
                      <a
                        href={product.websiteUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-[#141123] hover:opacity-70"
                      >
                        Visit Product Website <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>
                    </>
                  )}
                </div>
                <h2 className="font-display text-3xl font-medium text-[#141123]">{product.name}</h2>
                <p className="text-base font-medium text-[#141123]/80">{product.positioning}</p>
                <p className="text-sm text-[#5d5b66] leading-relaxed">{product.description}</p>
                <div className="flex flex-wrap gap-3 pt-2">
                  <Link
                    to={`/products/${product.slug}`}
                    className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium rounded-full bg-[#100c20] text-white hover:bg-[#141123]"
                  >
                    {product.primaryCtaLabel}
                    <ArrowRight className="w-4 h-4 text-[#a9a5f3]" />
                  </Link>
                  <Link
                    to={`/book-consultation?product=${encodeURIComponent(product.name)}`}
                    className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium rounded-full border border-[#141123]/30 text-[#141123] hover:border-[#141123]"
                  >
                    {product.secondaryCtaLabel}
                  </Link>
                </div>
              </div>

              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {product.features.slice(0, 10).map((f, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-2xl bg-[#fcfcfc] flex items-start gap-2.5"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#141123] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-[#141123]">{f.title}</p>
                      <p className="text-xs text-[#5d5b66] mt-0.5">{f.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
