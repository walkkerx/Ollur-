import { ArrowRight, Quote, ShieldCheck, Sparkles, Wifi } from 'lucide-react';
import { GRETEL_QUOTE, STATS_IMAGE } from '../data/properties';
import { ResilientImage } from './ResilientImage';
import { Reveal } from './Reveal';

export function StatsSection() {
  const scrollToLocations = () => {
    const el = document.getElementById('locations');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section className="bg-white py-14 sm:py-20">
      <div className="max-w-[1720px] mx-auto px-5 sm:px-8 xl:px-12">
        <Reveal>
          <h2 className="font-display text-3xl sm:text-[2.65rem] font-bold tracking-[-0.03em] text-[#111111] mb-10">
            We’ve made a lasting impact on our builders
          </h2>
        </Reveal>

        {/* Exact Basecamp asymmetric bento grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-5">
          {/* Quote Card (Top Left) */}
          <Reveal className="lg:col-span-6">
            <div className="h-full bg-[#F6F5F1] rounded-xl p-7 sm:p-9 flex flex-col justify-between min-h-[230px]">
              <Quote className="w-8 h-8 text-[#0aa3a9]/50 mb-4" />
              <p className="font-display text-lg sm:text-xl font-medium text-[#201F1F] leading-relaxed">
                {GRETEL_QUOTE}
              </p>
              <p className="mt-5 text-xs font-bold text-[#111111]">
                Amina — Kampala Outpost
              </p>
            </div>
          </Reveal>

          {/* Stat 1 */}
          <Reveal delayMs={60} className="lg:col-span-3">
            <div className="h-full bg-[#F6F5F1] rounded-xl p-7 flex flex-col justify-between min-h-[230px]">
              <span className="w-8 h-8 rounded-full bg-[#0aa3a9]/15 text-[#0aa3a9] flex items-center justify-center">
                <Sparkles className="w-4 h-4" />
              </span>
              <div>
                <p className="font-display text-4xl sm:text-5xl font-bold text-[#111111] tabular-nums">
                  80%
                </p>
                <p className="text-xs text-[#57534E] mt-2 leading-relaxed">
                  of students and junior devs previously priced out by 3–6 months upfront rent
                </p>
              </div>
            </div>
          </Reveal>

          {/* Stat 2 */}
          <Reveal delayMs={100} className="lg:col-span-3">
            <div className="h-full bg-[#F6F5F1] rounded-xl p-7 flex flex-col justify-between min-h-[230px]">
              <span className="w-8 h-8 rounded-full bg-[#0aa3a9]/15 text-[#0aa3a9] flex items-center justify-center">
                <Wifi className="w-4 h-4" />
              </span>
              <div>
                <p className="font-display text-4xl sm:text-5xl font-bold text-[#111111] tabular-nums">
                  43
                </p>
                <p className="text-xs text-[#57534E] mt-2 leading-relaxed">
                  anchor outposts across 10 global regions and 30+ countries — one card everywhere
                </p>
              </div>
            </div>
          </Reveal>

          {/* Photo Card (Bottom Left) */}
          <Reveal delayMs={120} className="lg:col-span-6">
            <div className="h-full rounded-xl overflow-hidden min-h-[230px] aspect-[16/9] lg:aspect-auto">
              <ResilientImage
                src={STATS_IMAGE}
                alt="Builders relaxing outside an Ollur campus"
                className="w-full h-full object-cover"
              />
            </div>
          </Reveal>

          {/* Stat 3 */}
          <Reveal delayMs={160} className="lg:col-span-3">
            <div className="h-full bg-[#F6F5F1] rounded-xl p-7 flex flex-col justify-between min-h-[230px]">
              <span className="w-8 h-8 rounded-full bg-[#0aa3a9]/15 text-[#0aa3a9] flex items-center justify-center">
                <ShieldCheck className="w-4 h-4" />
              </span>
              <div>
                <p className="font-display text-4xl sm:text-5xl font-bold text-[#111111] tabular-nums">
                  5–10%
                </p>
                <p className="text-xs text-[#57534E] mt-2 leading-relaxed">
                  returns as Stay Credits — redeemable for beds, meals, passes and travel
                </p>
              </div>
            </div>
          </Reveal>

          {/* Stat 4 + Red CTA Button */}
          <Reveal delayMs={200} className="lg:col-span-3">
            <div className="h-full bg-[#F6F5F1] rounded-xl p-7 flex flex-col justify-between min-h-[230px]">
              <div>
                <p className="font-display text-4xl sm:text-5xl font-bold text-[#111111] tabular-nums">
                  $2.50
                </p>
                <p className="text-xs text-[#57534E] mt-2 leading-relaxed">
                  a day for a Micro-Pass — desk, solar backup power and Starlink/fibre
                </p>
              </div>
              <button
                type="button"
                onClick={scrollToLocations}
                className="mt-5 w-full px-5 py-3 rounded-full bg-[#bb1e07] hover:bg-[#941705] text-white text-xs font-bold flex items-center justify-between transition-colors cursor-pointer"
              >
                <span>Explore our locations</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
