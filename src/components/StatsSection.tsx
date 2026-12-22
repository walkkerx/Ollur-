import { ArrowRight, Home, MapPin, Shield, Users } from 'lucide-react';
import { GRETEL_QUOTE, STATS_IMAGE } from '../data/properties';
import { ResilientImage } from './ResilientImage';

export function StatsSection() {
  return (
    <section id="impact" className="bg-white py-14 sm:py-20">
      <div className="max-w-[1720px] mx-auto px-5 sm:px-8 lg:px-10">
        <h2 className="font-display text-3xl sm:text-[2.25rem] font-bold tracking-tight text-[#111111] mb-8">
          We’ve made a lasting impact on our residents
        </h2>

        {/* Exact 3-Column Bento Grid from screenshot */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          {/* Column 1: Quote Card + Kraków Photo */}
          <div className="lg:col-span-5 flex flex-col gap-4">
            <div className="bg-[#EFEEEA] rounded-2xl p-8 sm:p-10 flex-1 flex flex-col justify-between">
              <div className="font-display text-6xl leading-none text-[#C4C1BC] select-none mb-2">
                &ldquo;
              </div>
              <p className="text-lg sm:text-[21px] leading-snug text-[#3F3C39] font-normal">
                {GRETEL_QUOTE.replace(/[“”]/g, '')}
              </p>
              <p className="mt-6 text-sm font-medium text-[#3F3C39]">Gretel</p>
            </div>
            <div className="aspect-[16/9] rounded-2xl overflow-hidden bg-[#EFEEEA]">
              <ResilientImage
                src={STATS_IMAGE}
                alt="Basecamp residents enjoying the courtyard in Kraków"
                fallbackGradient="from-[#077b80] to-[#201F1F]"
                fallbackLabel="Basecamp Kraków"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {/* Column 2: 88% + 82% Safe */}
          <div className="lg:col-span-4 flex flex-col gap-4">
            <div className="bg-[#EFEEEA] rounded-2xl p-7 sm:p-8 flex-1 flex flex-col justify-between min-h-[220px]">
              <div className="w-10 h-10 rounded-full border border-[#0aa3a9]/50 text-[#0aa3a9] flex items-center justify-center">
                <Users className="w-4 h-4" />
              </div>
              <div className="mt-12">
                <p className="font-display text-5xl sm:text-[3.5rem] font-normal text-[#111111] tabular-nums leading-none tracking-tight">
                  88%
                </p>
                <p className="mt-2 text-xs text-[#57534E] leading-relaxed max-w-[220px]">
                  average satisfaction across all Basecamp by Xior residents
                </p>
              </div>
            </div>

            <div className="bg-[#EFEEEA] rounded-2xl p-7 sm:p-8 flex-1 flex flex-col justify-between min-h-[220px]">
              <div className="w-10 h-10 rounded-full border border-[#0aa3a9]/50 text-[#0aa3a9] flex items-center justify-center">
                <Shield className="w-4 h-4" />
              </div>
              <div className="mt-12">
                <p className="font-display text-5xl sm:text-[3.5rem] font-normal text-[#111111] tabular-nums leading-none tracking-tight">
                  82%
                </p>
                <p className="mt-2 text-xs text-[#57534E] leading-relaxed max-w-[220px]">
                  of students say they feel safe living at Basecamp by Xior
                </p>
              </div>
            </div>
          </div>

          {/* Column 3: 90% + 82% Home + Red CTA Block */}
          <div className="lg:col-span-3 flex flex-col gap-4">
            <div className="bg-[#EFEEEA] rounded-2xl p-6 sm:p-7 flex-1 flex flex-col justify-between min-h-[185px]">
              <div className="w-9 h-9 rounded-full border border-[#0aa3a9]/50 text-[#0aa3a9] flex items-center justify-center">
                <MapPin className="w-4 h-4" />
              </div>
              <div className="mt-8">
                <p className="font-display text-4xl sm:text-[3rem] font-normal text-[#111111] tabular-nums leading-none tracking-tight">
                  90%
                </p>
                <p className="mt-2 text-xs text-[#57534E] leading-relaxed">
                  love the location of their Basecamp
                </p>
              </div>
            </div>

            <div className="bg-[#EFEEEA] rounded-2xl p-6 sm:p-7 flex-1 flex flex-col justify-between min-h-[185px]">
              <div className="w-9 h-9 rounded-full border border-[#0aa3a9]/50 text-[#0aa3a9] flex items-center justify-center">
                <Home className="w-4 h-4" />
              </div>
              <div className="mt-8">
                <p className="font-display text-4xl sm:text-[3rem] font-normal text-[#111111] tabular-nums leading-none tracking-tight">
                  82%
                </p>
                <p className="mt-2 text-xs text-[#57534E] leading-relaxed">
                  say the atmosphere in their building makes them feel at home
                </p>
              </div>
            </div>

            <a
              href="#locations"
              className="rounded-xl bg-[#bb1e07] hover:bg-[#941705] text-white px-5 py-4 flex items-center justify-between transition-colors text-xs font-bold tracking-wide"
            >
              <span>Explore our locations</span>
              <span className="w-7 h-7 rounded-full border border-white/60 flex items-center justify-center shrink-0">
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
