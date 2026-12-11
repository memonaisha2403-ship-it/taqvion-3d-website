import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, CheckCircle2, User } from 'lucide-react';
import { usePageMeta, useSite } from '../context/SiteContext.tsx';

export default function AboutPage() {
  const { data, getPage } = useSite();
  const aboutPage = getPage('about');
  usePageMeta(aboutPage?.metaTitle || 'About TAQVION', aboutPage?.metaDescription);

  const introSec = aboutPage?.sections.find((s) => s.id === 'about_intro');
  const timelineSec = aboutPage?.sections.find((s) => s.id === 'about_timeline');
  const leaders = data?.leadership ?? [];

  const introContent = introSec?.content ?? {};
  const steps: Array<{ step: string; title: string; description: string }> =
    Array.isArray(timelineSec?.content?.steps)
      ? timelineSec.content.steps
      : [
          { step: '01', title: 'Understand the problem.', description: 'Map business workflows and operational bottlenecks.' },
          { step: '02', title: 'Plan the strategy.', description: 'Architect scalable data models and automation plans.' },
          { step: '03', title: 'Design and develop.', description: 'Craft modular web, mobile, and enterprise systems.' },
          { step: '04', title: 'Automate and integrate.', description: 'Connect AI agents, APIs, and business tools.' },
          { step: '05', title: 'Deliver and grow.', description: 'Deploy cleanly and support long-term scaling.' },
        ];

  const whyList: string[] = Array.isArray(introContent.whyChoose) ? introContent.whyChoose : [];

  return (
    <div className="bg-[#fcfcfc]">
      {/* Dark Vault Intro Banner */}
      <div className="px-[15px] max-md:px-[6px] pt-[15px]">
        <section className="rounded-[30px] max-md:rounded-[24px] bg-[#100c20] text-white py-16 sm:py-20">
          <div className="max-w-7xl mx-auto px-6 sm:px-10 space-y-6">
            <p className="text-xs font-medium tracking-widest uppercase text-[#a9a5f3]">
              About TAQVION
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-normal tracking-tight max-w-3xl" style={{ textWrap: 'balance' }}>
              {introSec?.subtitle || 'AI & Technology Agency Building Intelligent Software and Digital Products'}
            </h1>
            <p className="text-base sm:text-lg text-[#b7b5c6] max-w-3xl leading-relaxed">
              {String(
                introContent.intro ||
                  'TAQVION builds intelligent software, AI-powered systems, business automation, and proprietary digital products including TAQVION ERP, TAQVION HMS, TAQVION Billing & Inventory, and TAQVION Cricket Auction.',
              )}
            </p>
          </div>
        </section>
      </div>

      {/* Mission, Vision, Approach, Philosophy */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-8 bg-[#e8e8e8] rounded-[24px] space-y-2.5">
            <h2 className="font-display text-xl font-medium text-[#141123]">Our Mission</h2>
            <p className="text-sm sm:text-base text-[#5d5b66] leading-relaxed">
              {String(introContent.mission || '')}
            </p>
          </div>
          <div className="p-8 bg-[#e8e8e8] rounded-[24px] space-y-2.5">
            <h2 className="font-display text-xl font-medium text-[#141123]">Our Vision</h2>
            <p className="text-sm sm:text-base text-[#5d5b66] leading-relaxed">
              {String(introContent.vision || '')}
            </p>
          </div>
          <div className="p-8 bg-[#e8e8e8] rounded-[24px] space-y-2.5">
            <h2 className="font-display text-xl font-medium text-[#141123]">Our Approach</h2>
            <p className="text-sm sm:text-base text-[#5d5b66] leading-relaxed">
              {String(introContent.approach || '')}
            </p>
          </div>
          <div className="p-8 bg-[#e8e8e8] rounded-[24px] space-y-2.5">
            <h2 className="font-display text-xl font-medium text-[#141123]">Our Technology Philosophy</h2>
            <p className="text-sm sm:text-base text-[#5d5b66] leading-relaxed">
              {String(introContent.philosophy || '')}
            </p>
          </div>
        </div>

        {whyList.length > 0 && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8">
            <div className="p-8 rounded-[24px] bg-[#f8ec9e] text-[#141123] space-y-4">
              <h2 className="font-display text-2xl font-medium text-[#141123]">Why Choose TAQVION</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {whyList.map((item, idx) => (
                  <div key={idx} className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-[#141123] shrink-0 mt-0.5" />
                    <p className="text-sm text-[#141123]/85 leading-relaxed">{item}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Five-Step Development Process */}
      <div className="px-[15px] max-md:px-[6px]">
        <section className="rounded-[30px] max-md:rounded-[24px] bg-[#100c20] text-white py-16 sm:py-20">
          <div className="max-w-7xl mx-auto px-6 sm:px-10 space-y-12">
            <div className="max-w-2xl space-y-2">
              <p className="text-xs font-medium tracking-widest uppercase text-[#a9a5f3]">
                Engineering Workflow
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-normal tracking-tight">
                Our Development Process
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-5 gap-5">
              {steps.map((st) => (
                <div
                  key={st.step}
                  className="p-6 rounded-2xl border border-[#c4c1ff]/40 hover:bg-[#f8ec9e] hover:text-[#141123] hover:border-[#f8ec9e] transition-colors group"
                >
                  <span className="font-mono-tabular text-2xl font-medium text-[#a9a5f3] group-hover:text-[#141123]">
                    /{st.step}
                  </span>
                  <h3 className="font-display text-base font-medium mt-3">{st.title}</h3>
                  <p className="text-sm text-[#b7b5c6] group-hover:text-[#141123]/80 mt-2 leading-relaxed">
                    {st.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Leadership Profiles */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-medium tracking-widest uppercase text-[#5d5b66]">
              Leadership
            </p>
            <h2 className="font-display text-3xl font-medium text-[#141123]">
              Founders Driving TAQVION
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {leaders.map((leader) => (
              <div
                key={leader.id}
                className="p-7 rounded-[24px] bg-[#e8e8e8] flex flex-col sm:flex-row gap-6 items-start"
              >
                {leader.photoUrl ? (
                  <img
                    src={leader.photoUrl}
                    alt={leader.name}
                    referrerPolicy="no-referrer"
                    className="w-24 h-24 rounded-2xl object-cover border border-black/10 shrink-0"
                  />
                ) : (
                  <div className="w-24 h-24 rounded-2xl bg-[#100c20] text-[#a9a5f3] flex items-center justify-center shrink-0">
                    <User className="w-10 h-10" />
                  </div>
                )}

                <div className="space-y-2.5">
                  <div>
                    <h3 className="font-display text-xl font-medium text-[#141123]">
                      {leader.name}
                    </h3>
                    <p className="text-sm font-medium text-[#5d5b66]">{leader.role}</p>
                  </div>
                  <p className="text-sm text-[#5d5b66] leading-relaxed">{leader.bio}</p>
                  {leader.socialLinks.length > 0 && (
                    <div className="flex flex-wrap gap-4 pt-1">
                      {leader.socialLinks.map((s, idx) => (
                        <a
                          key={idx}
                          href={s.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-medium text-[#141123] hover:opacity-65"
                        >
                          {s.platform}
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="pt-4">
            <Link
              to="/book-consultation"
              className="inline-flex items-center gap-2.5 px-6 py-3.5 text-sm font-medium rounded-full bg-[#100c20] text-white hover:bg-[#141123] transition-colors"
            >
              Schedule a Discovery Consultation
              <ArrowRight className="w-4 h-4 text-[#a9a5f3]" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
