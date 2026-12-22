import {
  Bath,
  BookOpen,
  CalendarDays,
  Coffee,
  Dumbbell,
  Film,
  Globe,
  GraduationCap,
  ShieldCheck,
  Users,
  Utensils,
  WashingMachine,
  Wifi,
} from 'lucide-react';
import { AMENITIES } from '../data/properties';
import { ResilientImage } from './ResilientImage';

const ICON_MAP = {
  Wifi,
  Bath,
  Utensils,
  ShieldCheck,
  Dumbbell,
  GraduationCap,
  Coffee,
  BookOpen,
  WashingMachine,
  Film,
  Users,
  CalendarDays,
  Globe,
} as const;

interface FeaturesSectionProps {
  onBookNow: () => void;
}

export function FeaturesSection({ onBookNow }: FeaturesSectionProps) {
  return (
    <section id="included" className="bg-white py-16 sm:py-24">
      <div className="max-w-[1720px] mx-auto px-5 sm:px-8 lg:px-10">
        {/* Eyebrow Rule */}
        <div className="border-t border-[#111111]/40 pt-4 mb-10 flex items-center gap-2 text-[11px] sm:text-[12px] font-bold uppercase tracking-[0.12em] text-[#201F1F]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#111111]" aria-hidden="true" />
          <span>What’s included in the rent</span>
        </div>

        <h2 className="font-display text-3xl sm:text-[2.65rem] font-bold tracking-tight text-[#111111] mb-10">
          What’s included in the rent
        </h2>

        {/* Exact 3-Column Grid of all 13 Amenities */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-7">
          {AMENITIES.map((item) => {
            const Icon = ICON_MAP[item.iconName as keyof typeof ICON_MAP] || Wifi;
            return (
              <div
                key={item.id}
                className="rounded-2xl overflow-hidden bg-[#EFEEEA] flex flex-col"
              >
                <div className="aspect-[16/10] w-full overflow-hidden bg-[#E5E3DF]">
                  <ResilientImage
                    src={item.imageUrl}
                    alt={item.title}
                    fallbackGradient="from-[#EFEEEA] to-[#D9D6D2]"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-5 flex items-start gap-3.5">
                  <div className="w-9 h-9 rounded-full bg-[#0aa3a9] text-white flex items-center justify-center shrink-0 mt-0.5">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-display text-[17px] font-bold text-[#111111] leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-[13px] text-[#4A4744] mt-1 leading-relaxed">
                      {item.subtitle}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Centered Red Pill CTA */}
        <div className="mt-12 text-center">
          <button
            type="button"
            onClick={onBookNow}
            className="inline-flex items-center justify-center px-8 py-3.5 rounded-full bg-[#bb1e07] text-white text-[12px] font-bold uppercase tracking-[0.06em] hover:bg-[#941705] transition-colors cursor-pointer"
          >
            Book Your Room
          </button>
        </div>
      </div>
    </section>
  );
}
