import { useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { STUDENT_PROPERTIES } from '../data/properties';
import type { CountryFilter, Property } from '../types';
import { BuildingSketch } from './BuildingSketch';
import { Reveal } from './Reveal';

interface LocationsSectionProps {
  onSelectProperty: (property: Property) => void;
  onQuickBook: (property: Property) => void;
}

const FILTERS: Array<{ id: CountryFilter; label: string }> = [
  { id: 'All', label: 'ALL' },
  { id: 'East Africa', label: 'EAST AFRICA' },
  { id: 'Gulf of Guinea', label: 'GULF OF GUINEA' },
  { id: 'North Africa & Gateways', label: 'NORTH AFRICA & GATEWAYS' },
  { id: 'Southern Arc', label: 'SOUTHERN ARC' },
  { id: 'Sahel', label: 'SAHEL' },
  { id: 'Central Africa', label: 'CENTRAL AFRICA' },
];

export function LocationsSection({ onSelectProperty }: LocationsSectionProps) {
  const [filter, setFilter] = useState<CountryFilter>('All');
  const trackRef = useRef<HTMLDivElement | null>(null);

  const visibleProperties = useMemo(() => {
    if (filter === 'All') return STUDENT_PROPERTIES;
    return STUDENT_PROPERTIES.filter((p) => p.country === filter);
  }, [filter]);

  const scrollTrack = (dir: 'prev' | 'next') => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({
      left: dir === 'next' ? el.clientWidth * 0.72 : -el.clientWidth * 0.72,
      behavior: 'smooth',
    });
  };

  return (
    <section id="locations" className="bg-[#B7FFBF] py-14 sm:py-20 overflow-x-clip">
      <div className="max-w-[1720px] mx-auto px-5 sm:px-8 xl:px-12">
        <Reveal>
          <h2 className="font-display text-3xl sm:text-[2.5rem] lg:text-[2.75rem] font-bold tracking-[-0.03em] leading-[1.08] text-[#111111]">
            Find your new home across 6 corridors
          </h2>

          {/* Filter Pills — exact Basecamp style */}
          <div className="mt-6 flex items-center gap-2 overflow-x-auto no-scrollbar pb-2">
            {FILTERS.map((f) => {
              const active = filter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFilter(f.id)}
                  className={`shrink-0 px-4 py-1.5 rounded-full text-[11px] font-bold uppercase tracking-[0.06em] border transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#111111] border-[#111111] text-white'
                      : 'bg-transparent border-[#111111]/45 text-[#111111] hover:border-[#111111]'
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>
        </Reveal>

        {/* Horizontal White Sketch Card Carousel — exact Basecamp blueprint */}
        <div
          key={filter}
          ref={trackRef}
          className="animate-panel-swap mt-8 flex gap-5 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-2"
        >
          {visibleProperties.map((prop) => (
            <button
              key={prop.code}
              type="button"
              onClick={() => onSelectProperty(prop)}
              className="snap-start shrink-0 w-[78vw] max-w-[300px] sm:w-[270px] bg-white rounded-xl p-5 flex flex-col justify-between text-left hover:-translate-y-1 transition-transform duration-200 shadow-[0_6px_20px_rgba(0,0,0,0.04)] cursor-pointer group min-h-[320px]"
            >
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#57534E]">
                  {prop.countryName}
                </p>
              </div>

              <div className="my-5 h-36 flex items-center justify-center">
                <BuildingSketch code={prop.code} name={prop.name} />
              </div>

              <div>
                <h3 className="font-display text-2xl font-bold text-[#111111] group-hover:text-[#bb1e07] transition-colors leading-tight">
                  {prop.name}
                </h3>
                <p className="text-xs text-[#57534E] mt-1 tabular-nums">
                  Pods from ${prop.startingMonthly}/mo · Pass ${prop.startingDailyPass}/day
                </p>
              </div>
            </button>
          ))}
        </div>

        {/* Bottom-right Carousel Arrows */}
        <div className="mt-6 flex items-center justify-end gap-2">
          <button
            type="button"
            aria-label="Previous locations"
            onClick={() => scrollTrack('prev')}
            className="w-9 h-9 rounded-full border border-[#111111]/45 hover:bg-white text-[#111111] flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            aria-label="Next locations"
            onClick={() => scrollTrack('next')}
            className="w-9 h-9 rounded-full bg-[#111111] hover:bg-[#bb1e07] text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
