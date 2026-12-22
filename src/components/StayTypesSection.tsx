import { ArrowRight } from 'lucide-react';
import { STAY_TYPES } from '../data/properties';
import type { StayType } from '../types';
import { ResilientImage } from './ResilientImage';

interface StayTypesSectionProps {
  onSelectStayType: (stayType: StayType) => void;
}

export function StayTypesSection({ onSelectStayType }: StayTypesSectionProps) {
  return (
    <section className="bg-white py-16 sm:py-24">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="border-t border-[#D9D6D2] pt-3 mb-10 grid grid-cols-2 text-[10px] font-bold uppercase tracking-[0.12em] text-[#57534E]">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#111111]" aria-hidden="true" />
            <span>Stay Types</span>
          </div>
          <div className="text-left sm:pl-6">Find your space</div>
        </div>

        <h2 className="font-display text-4xl sm:text-[3rem] font-bold tracking-tight text-[#111111] mb-10">
          Stays to suit you.
        </h2>

        {/* Asymmetric 6 + 3 + 3 Layout matching screenshot */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {STAY_TYPES.map((item) => (
            <div key={item.type} className={`${item.colSpan} flex flex-col`}>
              <div className={`${item.aspect} w-full rounded-xl overflow-hidden bg-[#EFEEEA] mb-5`}>
                <ResilientImage
                  src={item.imageUrl}
                  alt={item.title}
                  fallbackGradient="from-[#201F1F] to-[#0aa3a9]"
                  className="w-full h-full object-cover"
                />
              </div>
              <h3 className="font-display text-2xl sm:text-[1.75rem] font-bold text-[#111111] mb-2">
                {item.title}
              </h3>
              <p className="text-xs sm:text-[13px] text-[#57534E] leading-relaxed mb-5 max-w-xl">
                {item.description}
              </p>
              <div>
                <button
                  type="button"
                  onClick={() => onSelectStayType(item.type)}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#bb1e07] text-white text-[11px] font-bold uppercase tracking-[0.06em] hover:bg-[#941705] transition-colors cursor-pointer"
                >
                  Book Now
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
