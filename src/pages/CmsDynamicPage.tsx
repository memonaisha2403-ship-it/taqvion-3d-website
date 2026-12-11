import { Link, useParams } from 'react-router-dom';
import { usePageMeta, useSite } from '../context/SiteContext.tsx';

export default function CmsDynamicPage({ forcedSlug }: { forcedSlug?: string }) {
  const { slug } = useParams<{ slug: string }>();
  const { getPage } = useSite();
  const targetSlug = forcedSlug || slug || '';
  const page = getPage(targetSlug);

  usePageMeta(page?.metaTitle || page?.title, page?.metaDescription);

  if (!page) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center space-y-4">
        <h1 className="font-display text-3xl font-medium text-[#141123]">Page Not Found</h1>
        <p className="text-[#5d5b66]">The requested page does not exist or has not been published.</p>
        <Link
          to="/"
          className="inline-flex items-center px-5 py-2.5 text-sm font-medium rounded-full bg-[#100c20] text-white"
        >
          Return Home
        </Link>
      </div>
    );
  }

  const sections = [...page.sections]
    .filter((s) => s.visible)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  return (
    <div className="bg-[#fcfcfc]">
      <div className="px-[15px] max-md:px-[6px] pt-[15px]">
        <section className="rounded-[30px] max-md:rounded-[24px] bg-[#100c20] text-white py-14 sm:py-16">
          <div className="max-w-4xl mx-auto px-6 sm:px-10 space-y-3">
            <h1 className="font-display text-3xl sm:text-4xl font-normal tracking-tight">
              {page.title}
            </h1>
            {page.metaDescription && (
              <p className="text-base text-[#b7b5c6]">{page.metaDescription}</p>
            )}
          </div>
        </section>
      </div>

      <div className="py-14 space-y-8">
        {sections.map((sec) => (
          <section key={sec.id} className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="p-8 bg-[#e8e8e8] rounded-[24px] space-y-4">
              {sec.title && sec.title !== page.title && (
                <h2 className="font-display text-2xl font-medium text-[#141123]">{sec.title}</h2>
              )}
              {sec.subtitle && <p className="text-sm text-[#5d5b66]">{sec.subtitle}</p>}
              {typeof sec.content?.body === 'string' && (
                <div className="text-sm sm:text-base text-[#141123]/85 leading-relaxed whitespace-pre-line">
                  {sec.content.body}
                </div>
              )}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
