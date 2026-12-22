import { useRef, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { STUDENT_PROPERTIES } from '../data/properties';
import type { CountryFilter, Property } from '../types';
import { BuildingSketch } from './BuildingSketch';

interface LocationsSectionProps {
  onSelectProperty: (property: Property) => void;
  onQuickBook: (property: Property) => void;
}

const FILTERS: CountryFilter[] = ['All', 'Denmark', 'Germany', 'Poland', 'Sweden'];

export function LocationsSection({ onSelectProperty }: LocationsSectionProps) {
  const [activeCountry, setActiveCountry] = useState<CountryFilter>('All');
  const trackRef = useRef<HTMLDivElement | null>(null);

  const visibleProperties = STUDENT_PROPERTIES.filter(
    (p) => activeCountry === 'All' || p.country === activeCountry
  );

  const scrollTrack = (direction: 'prev' | 'next') => {
    const el = trackRef.current;
    if (!el) return;
    const step = Math.max(280, el.clientWidth * 0.7);
    el.scrollBy({ left: direction === 'next' ? step : -step, behavior: 'smooth' });
  };

  return (
    <section id="locations" className="bg-[#B7FFBF] py-14 sm:py-20">
      <div className="max-w-[1720px] mx-auto px-5 sm:px-8 lg:px-10">
        <h2 className="font-display text-3xl sm:text-[2.65rem] font-bold tracking-tight text-[#111111] mb-5">
          Find your new home in one of our 14 locations
        </h2>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center gap-2.5 mb-9">
          {FILTERS.map((country) => (
            <button
              key={country}
              type="button"
              onClick={() => {
                setActiveCountry(country);
                trackRef.current?.scrollTo({ left: 0, behavior: 'smooth' });
              }}
              className={`px-5 py-2 rounded-full text-[12px] font-bold uppercase tracking-[0.06em] transition-colors cursor-pointer border ${
                activeCountry === country
                  ? 'bg-[#111111] border-[#111111] text-white'
                  : 'bg-white/85 border-[#111111]/15 text-[#111111] hover:bg-white'
              }`}
            >
              {country}
            </button>
          ))}
        </div>

        {/* Horizontal Carousel of Tall Architectural Line-Art Cards */}
        <div
          ref={trackRef}
          className="flex gap-5 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-2"
        >
          {visibleProperties.map((property) => (
            <button
              key={property.code}
              type="button"
              onClick={() => onSelectProperty(property)}
              className="group snap-start shrink-0 w-[78vw] max-w-[280px] sm:w-[275px] h-[360px] bg-white rounded-2xl p-6 flex flex-col justify-between text-left border border-black/5 hover:border-black/25 transition-colors cursor-pointer"
            >
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#57534E]">
                  {property.country}
                </p>
                {property.isNew && (
                  <p className="text-[11px] text-[#57534E] leading-snug mt-0.5 line-clamp-1">
                    {property.address}
                  </p>
                )}
              </div>

              <div className="w-full h-[185px] flex items-end justify-center my-auto px-1 group-hover:scale-[1.03] transition-transform duration-200">
                <BuildingSketch code={property.code} name={property.name} />
              </div>

              <div>
                <h3 className="font-display text-[22px] font-bold text-[#111111] leading-tight">
                  {property.name}
                </h3>
              </div>
            </button>
          ))}
        </div>

        {/* Bottom-right Carousel Arrows */}
        <div className="mt-5 flex items-center justify-end gap-2">
          <button
            type="button"
            aria-label="Scroll locations left"
            onClick={() => scrollTrack('prev')}
            className="w-8 h-8 rounded-full border border-[#111111]/25 bg-transparent hover:bg-white text-[#111111] flex items-center justify-center transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            aria-label="Scroll locations right"
            onClick={() => scrollTrack('next')}
            className="w-8 h-8 rounded-full bg-[#111111] hover:bg-[#bb1e07] text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </section>
  );
}
