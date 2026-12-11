import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';
import { usePageMeta, useSite } from '../context/SiteContext.tsx';

export default function PortfolioDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { data } = useSite();

  const project = (data?.portfolio ?? []).find((p) => p.slug === slug);
  usePageMeta(project?.title || 'Case Study', project?.summary);

  if (!project) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center space-y-4">
        <h1 className="font-display text-3xl font-medium text-[#141123]">Case Study Not Found</h1>
        <Link
          to="/portfolio"
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-full bg-[#100c20] text-white"
        >
          Back to Portfolio
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-[#fcfcfc]">
      <div className="px-[15px] max-md:px-[6px] pt-[15px]">
        <section className="rounded-[30px] max-md:rounded-[24px] bg-[#100c20] text-white py-16 sm:py-20">
          <div className="max-w-5xl mx-auto px-6 sm:px-10 space-y-5">
            <Link
              to="/portfolio"
              className="inline-flex items-center gap-2 text-xs font-medium text-[#a9a5f3] hover:text-white"
            >
              <ArrowLeft className="w-4 h-4" /> Back to Portfolio
            </Link>
            <p className="text-xs text-[#b7b5c6]">
              {project.category} · {project.industry} · Client: {project.clientName}
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-normal tracking-tight">
              {project.title}
            </h1>
            <p className="text-base sm:text-lg text-[#b7b5c6] leading-relaxed max-w-3xl">
              {project.description}
            </p>
            {project.projectUrl && (
              <a
                href={project.projectUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium rounded-full bg-[#f8ec9e] text-[#141123] hover:opacity-90"
              >
                Visit Live Project <ArrowUpRight className="w-4 h-4" />
              </a>
            )}
          </div>
        </section>
      </div>

      <section className="py-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          {project.images.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {project.images.map((img, i) => (
                <img
                  key={i}
                  src={img}
                  alt={`${project.title} screenshot ${i + 1}`}
                  referrerPolicy="no-referrer"
                  className="w-full rounded-2xl object-cover"
                />
              ))}
            </div>
          )}

          {project.videoUrl && (
            <video src={project.videoUrl} controls className="w-full rounded-2xl bg-black" />
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {project.challenge && (
              <div className="p-6 bg-[#e8e8e8] rounded-[24px] space-y-2">
                <h2 className="font-display text-lg font-medium text-[#141123]">Challenge</h2>
                <p className="text-sm text-[#5d5b66] leading-relaxed">{project.challenge}</p>
              </div>
            )}
            {project.solution && (
              <div className="p-6 bg-[#e8e8e8] rounded-[24px] space-y-2">
                <h2 className="font-display text-lg font-medium text-[#141123]">Solution</h2>
                <p className="text-sm text-[#5d5b66] leading-relaxed">{project.solution}</p>
              </div>
            )}
            {project.outcome && (
              <div className="p-6 bg-[#e8e8e8] rounded-[24px] space-y-2">
                <h2 className="font-display text-lg font-medium text-[#141123]">Outcome</h2>
                <p className="text-sm text-[#5d5b66] leading-relaxed">{project.outcome}</p>
              </div>
            )}
          </div>

          {project.technologies.length > 0 && (
            <div className="p-6 bg-[#e8e8e8] rounded-[24px]">
              <h2 className="font-display text-base font-medium text-[#141123] mb-2">
                Technologies Utilized
              </h2>
              <p className="text-sm text-[#5d5b66]">{project.technologies.join(' · ')}</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
