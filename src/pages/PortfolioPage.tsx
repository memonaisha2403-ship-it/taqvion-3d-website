import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, FolderOpen } from 'lucide-react';
import { usePageMeta, useSite } from '../context/SiteContext.tsx';

const PORTFOLIO_CATEGORIES = [
  'All Projects',
  'Websites',
  'Software',
  'ERP',
  'HMS',
  'AI',
  'Automation',
  'Mobile Applications',
  'E-commerce',
  'Branding',
];

export default function PortfolioPage() {
  const { data } = useSite();
  const [selectedCategory, setSelectedCategory] = useState('All Projects');

  usePageMeta(
    'Our Portfolio — Case Studies & Software Engineering',
    'Explore genuine TAQVION case studies across websites, custom software, ERP, HMS, AI automation, mobile applications, e-commerce, and branding.',
  );

  const projects = data?.portfolio ?? [];
  const filtered =
    selectedCategory === 'All Projects'
      ? projects
      : projects.filter((p) => p.category === selectedCategory);

  return (
    <div className="bg-[#fcfcfc]">
      <div className="px-[15px] max-md:px-[6px] pt-[15px]">
        <section className="rounded-[30px] max-md:rounded-[24px] bg-[#100c20] text-white py-16 sm:py-20">
          <div className="max-w-7xl mx-auto px-6 sm:px-10 space-y-5">
            <p className="text-xs font-medium tracking-widest uppercase text-[#a9a5f3]">
              Our Portfolio
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-normal tracking-tight max-w-3xl" style={{ textWrap: 'balance' }}>
              Engineered Solutions &amp; Client Case Studies.
            </h1>
            <p className="text-base sm:text-lg text-[#b7b5c6] max-w-2xl leading-relaxed">
              Every project displayed here is published directly by TAQVION leadership with verified implementation details.
            </p>
          </div>
        </section>
      </div>

      <section className="py-16 min-h-[55vh]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          {/* Interactive Segmented Category Filter */}
          <div className="flex flex-wrap gap-2">
            {PORTFOLIO_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 text-xs font-medium rounded-full transition-colors whitespace-nowrap ${
                  selectedCategory === cat
                    ? 'bg-[#100c20] text-[#f8ec9e]'
                    : 'bg-[#e8e8e8] text-[#141123] hover:bg-[#141123]/10'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {filtered.length === 0 ? (
            <div className="p-12 rounded-[28px] bg-[#e8e8e8] text-center space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-[#100c20] text-[#a9a5f3] flex items-center justify-center mx-auto">
                <FolderOpen className="w-6 h-6" />
              </div>
              <h2 className="font-display text-xl font-medium text-[#141123]">
                {projects.length === 0
                  ? 'Portfolio Case Studies Published by Admin'
                  : `No published projects in ${selectedCategory} yet`}
              </h2>
              <p className="text-sm text-[#5d5b66] max-w-lg mx-auto leading-relaxed">
                {projects.length === 0
                  ? 'TAQVION only publishes genuine client deployments and verified case studies. Founders can add projects anytime from the Admin Portfolio Manager, or you can explore our four proprietary software products.'
                  : 'Try another category filter or request a live walkthrough of relevant industry implementations.'}
              </p>
              <div className="flex flex-wrap justify-center gap-3 pt-2">
                <Link
                  to="/products"
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-full bg-[#100c20] text-white"
                >
                  Explore TAQVION Products
                  <ArrowRight className="w-4 h-4 text-[#a9a5f3]" />
                </Link>
                <Link
                  to="/book-consultation"
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-full border border-[#141123]/30 text-[#141123]"
                >
                  Request Custom Walkthrough
                </Link>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((project) => (
                <div
                  key={project.id}
                  className="group bg-[#e8e8e8] rounded-[24px] overflow-hidden flex flex-col justify-between transition-all"
                >
                  <div>
                    {project.images[0] ? (
                      <img
                        src={project.images[0]}
                        alt={project.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-48 object-cover group-hover:scale-[1.02] transition-transform duration-200"
                      />
                    ) : (
                      <div className="w-full h-40 bg-[#100c20] flex items-center justify-center text-[#a9a5f3] font-display font-medium text-lg">
                        {project.title}
                      </div>
                    )}
                    <div className="p-6 space-y-2.5">
                      <p className="text-xs text-[#5d5b66]">
                        {project.category} · {project.industry}
                        {project.clientName ? ` · ${project.clientName}` : ''}
                      </p>
                      <h3 className="font-display text-xl font-medium text-[#141123]">
                        {project.title}
                      </h3>
                      <p className="text-sm text-[#5d5b66] leading-relaxed">{project.summary}</p>
                      {project.technologies.length > 0 && (
                        <p className="text-xs text-[#5d5b66] pt-1">
                          {project.technologies.join(' · ')}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="px-6 py-4 border-t border-black/10 flex items-center justify-between">
                    <Link
                      to={`/portfolio/${project.slug}`}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#141123] hover:opacity-70"
                    >
                      Read Case Study <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                    {project.projectUrl && (
                      <a
                        href={project.projectUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#5d5b66] hover:text-[#141123]"
                      >
                        Visit <ArrowUpRight className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
