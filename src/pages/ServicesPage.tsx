import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { usePageMeta, useSite } from '../context/SiteContext.tsx';
import ServiceIcon3D from '../components/three/ServiceIcon3D.tsx';

export default function ServicesPage() {
  const { data } = useSite();
  const [hoveredId, setHoveredId] = useState<number | null>(null);

  usePageMeta(
    'Our Services — Web, AI Automation, ERP, Mobile, Design & Cloud',
    'Explore TAQVION services across Web & Software, AI & Automation, ERP & CRM, Mobile Applications, UI/UX Design, and Cloud & Technology.',
  );

  const categories = data?.serviceCategories ?? [];
  const services = data?.services ?? [];
  const anim = data?.siteConfig?.animationConfig;

  return (
    <div className="bg-[#fcfcfc]">
      <div className="px-[15px] max-md:px-[6px] pt-[15px]">
        <section className="rounded-[30px] max-md:rounded-[24px] bg-[#100c20] text-white py-16 sm:py-20">
          <div className="max-w-7xl mx-auto px-6 sm:px-10 space-y-5">
            <p className="text-xs font-medium tracking-widest uppercase text-[#a9a5f3]">
              Our Services
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-normal tracking-tight max-w-3xl" style={{ textWrap: 'balance' }}>
              Intelligent Engineering Across Six Specialized Pillars.
            </h1>
            <p className="text-base sm:text-lg text-[#b7b5c6] max-w-2xl leading-relaxed">
              Select any service category below to explore individual capabilities, architectures, technologies, and inquiry options.
            </p>
          </div>
        </section>
      </div>

      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {categories.map((cat) => {
            const catServices = services.filter((s) => s.categoryId === cat.id);
            const hovered = hoveredId === cat.id;
            return (
              <div
                key={cat.id}
                onMouseEnter={() => setHoveredId(cat.id)}
                onMouseLeave={() => setHoveredId(null)}
                className={`p-7 rounded-[24px] transition-colors duration-300 flex flex-col justify-between gap-6 ${
                  hovered ? 'bg-[#f8ec9e] text-[#141123]' : 'bg-[#100c20] text-white'
                }`}
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-4">
                    <ServiceIcon3D
                      kind={cat.icon3d}
                      enabled={anim?.enabled !== false && anim?.service3dEnabled !== false}
                      hovered={hovered}
                    />
                    <span
                      className={`font-mono-tabular text-xs font-medium ${
                        hovered ? 'text-[#141123]' : 'text-[#a9a5f3]'
                      }`}
                    >
                      /{cat.code}
                    </span>
                  </div>

                  <div>
                    <Link
                      to={`/services/${cat.slug}`}
                      className="font-display text-2xl font-medium transition-colors"
                    >
                      {cat.name}
                    </Link>
                    <p
                      className={`text-sm mt-2 leading-relaxed ${
                        hovered ? 'text-[#141123]/80' : 'text-[#b7b5c6]'
                      }`}
                    >
                      {cat.description}
                    </p>
                  </div>

                  <ul
                    className={`space-y-2 pt-3 border-t ${
                      hovered ? 'border-[#141123]/20' : 'border-white/15'
                    }`}
                  >
                    {catServices.map((srv) => (
                      <li key={srv.id}>
                        <Link
                          to={`/services/${srv.slug}`}
                          className={`text-sm inline-flex items-center gap-1.5 hover:underline ${
                            hovered ? 'text-[#141123]' : 'text-white/85'
                          }`}
                        >
                          <span>{srv.name}</span>
                          <ArrowRight className="w-3 h-3 opacity-60" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  to={`/services/${cat.slug}`}
                  className={`inline-flex items-center justify-center gap-2 w-full py-3 px-4 text-sm font-medium rounded-full transition-colors ${
                    hovered
                      ? 'bg-[#141123] text-[#f8ec9e]'
                      : 'border border-[#c4c1ff]/50 text-[#a9a5f3] hover:bg-white/10'
                  }`}
                >
                  Open {cat.name}
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
