import { useEffect, useState } from 'react';
import { ArrowRight, Calendar, MapPin, Search, Tag, Users } from 'lucide-react';
import { CORRIDOR_META, HERO_SLIDES, STUDENT_PROPERTIES } from '../data/properties';
import { useLocale } from '../contexts/LocaleContext';
import type { PropertyCode, StayType } from '../types';
import { ResilientImage } from './ResilientImage';

export interface SearchBookingParams {
  stayType: StayType;
  propertyCode: PropertyCode;
  checkIn: string;
  checkOut: string;
  guests: number;
  promoCode: string;
}

interface HeroSectionProps {
  onSearchBooking: (params: SearchBookingParams) => void;
}

const ROTATING_WORDS = ['builders', 'students', 'thinkers', 'founders'];

export function HeroSection({ onSearchBooking }: HeroSectionProps) {
  const { formatFromUsd, t } = useLocale();
  const [slideIdx, setSlideIdx] = useState(0);
  const [wordIdx, setWordIdx] = useState(0);
  const [propertyCode, setPropertyCode] = useState<PropertyCode>('KLA');
  const [checkIn, setCheckIn] = useState('2026-01-06');
  const [guests, setGuests] = useState(1);
  const [promoCode, setPromoCode] = useState('');

  useEffect(() => {
    const id = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6500);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    const id = window.setInterval(() => {
      setWordIdx((prev) => (prev + 1) % ROTATING_WORDS.length);
    }, 2800);
    return () => window.clearInterval(id);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const outDate = new Date(`${checkIn}T00:00:00Z`);
    if (!Number.isNaN(outDate.getTime())) {
      outDate.setMonth(outDate.getMonth() + 3);
    }
    const checkOut = Number.isNaN(outDate.getTime())
      ? '2026-04-06'
      : outDate.toISOString().split('T')[0];

    onSearchBooking({
      stayType: 'student',
      propertyCode,
      checkIn,
      checkOut,
      guests,
      promoCode: promoCode.trim().toUpperCase(),
    });
  };

  const scrollToLocations = () => {
    const el = document.getElementById('locations');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section className="bg-white pt-3 sm:pt-4 pb-10 sm:pb-12">
      <div className="max-w-[1720px] mx-auto px-4 sm:px-8 xl:px-12">
        <div className="relative">
          {/* Rounded full-bleed hero frame — exact Basecamp blueprint */}
          <div className="relative rounded-2xl overflow-hidden min-h-[420px] sm:min-h-[500px] lg:min-h-[560px] flex items-center bg-[#1A1A1A]">
            {HERO_SLIDES.map((slide, idx) => (
              <div
                key={slide.src}
                className={`absolute inset-0 transition-opacity duration-1000 ${
                  idx === slideIdx ? 'opacity-100' : 'opacity-0'
                }`}
              >
                <ResilientImage
                  src={slide.src}
                  alt={slide.alt}
                  loading={idx === 0 ? 'eager' : 'lazy'}
                  className="w-full h-full object-cover"
                />
              </div>
            ))}
            <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-black/15" />

            {/* Left Headline Block */}
            <div className="relative z-10 px-5 sm:px-10 lg:px-14 py-14 sm:py-20 max-w-3xl">
              <h1 className="font-display text-[32px] sm:text-[54px] lg:text-[66px] font-bold tracking-[-0.03em] leading-[1.08] text-white">
                {t('hero_prefix')}{' '}
                <span className="inline-block bg-[#bb1e07] text-white px-2.5 sm:px-3 py-0.5 leading-[1.06]">
                  {ROTATING_WORDS[wordIdx]}
                </span>
              </h1>
              <p className="mt-4 text-sm sm:text-lg text-white/95 font-medium max-w-xl">
                {t('hero_sub')} {formatFromUsd(2.5)}/{t('loc_day')}.
              </p>

              <button
                type="button"
                onClick={scrollToLocations}
                className="mt-7 inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#bb1e07] hover:bg-[#941705] text-white text-[11px] font-bold uppercase tracking-[0.08em] transition-colors cursor-pointer"
              >
                {t('hero_cta')}
                <MapPin className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Right Next-Slide Circular Arrow Button */}
            <button
              type="button"
              aria-label="Next hero photo"
              onClick={() => setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length)}
              className="hidden sm:flex absolute right-6 lg:right-8 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white text-[#111111] hover:bg-[#B7FFBF] items-center justify-center shadow-lg transition-colors cursor-pointer"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Floating White Pill Search Bar overlapping bottom edge */}
          <form
            onSubmit={handleSubmit}
            className="relative z-20 mx-auto max-w-[1040px] -mt-8 sm:-mt-9 bg-white rounded-2xl lg:rounded-full shadow-[0_14px_40px_rgba(0,0,0,0.14)] border border-[#EFEEEA] px-4 sm:px-6 py-3.5 sm:py-3"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.35fr_1fr_0.9fr_1fr_auto] gap-3 lg:gap-0 items-center">
              <div className="lg:pr-5 lg:border-r lg:border-[#EFEEEA]">
                <label
                  htmlFor="hero-location"
                  className="block text-[9px] font-bold uppercase tracking-[0.12em] text-[#57534E] mb-0.5 pl-6"
                >
                  {t('hero_location')}
                </label>
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-[#8A8580] shrink-0" />
                  <select
                    id="hero-location"
                    value={propertyCode}
                    onChange={(e) => setPropertyCode(e.target.value as PropertyCode)}
                    className="w-full bg-transparent text-sm font-medium text-[#111111] focus:outline-none cursor-pointer"
                  >
                    {CORRIDOR_META.map((c) => (
                      <optgroup key={c.id} label={c.label}>
                        {STUDENT_PROPERTIES.filter((p) => p.country === c.id).map((p) => (
                          <option key={p.code} value={p.code}>
                            {p.name} ({p.countryName})
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                </div>
              </div>

              <div className="lg:px-5 lg:border-r lg:border-[#EFEEEA]">
                <label
                  htmlFor="hero-start"
                  className="block text-[9px] font-bold uppercase tracking-[0.12em] text-[#57534E] mb-0.5 pl-6"
                >
                  {t('hero_move_in')}
                </label>
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-[#8A8580] shrink-0" />
                  <input
                    id="hero-start"
                    type="date"
                    value={checkIn}
                    onChange={(e) => setCheckIn(e.target.value)}
                    className="w-full bg-transparent text-sm font-medium text-[#111111] focus:outline-none tabular-nums"
                  />
                </div>
              </div>

              <div className="lg:px-5 lg:border-r lg:border-[#EFEEEA]">
                <label
                  htmlFor="hero-guests"
                  className="block text-[9px] font-bold uppercase tracking-[0.12em] text-[#57534E] mb-0.5 pl-6"
                >
                  {t('hero_residents')}
                </label>
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-[#8A8580] shrink-0" />
                  <select
                    id="hero-guests"
                    value={guests}
                    onChange={(e) => setGuests(Number(e.target.value))}
                    className="w-full bg-transparent text-sm font-medium text-[#111111] focus:outline-none cursor-pointer"
                  >
                    {[1, 2, 3, 4].map((n) => (
                      <option key={n} value={n}>
                        {n} Resident{n > 1 ? 's' : ''}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="lg:px-5">
                <label
                  htmlFor="hero-promo"
                  className="block text-[9px] font-bold uppercase tracking-[0.12em] text-[#57534E] mb-0.5 pl-6"
                >
                  {t('hero_promo')}
                </label>
                <div className="flex items-center gap-2">
                  <Tag className="w-4 h-4 text-[#8A8580] shrink-0" />
                  <input
                    id="hero-promo"
                    type="text"
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value)}
                    placeholder={t('hero_promo')}
                    className="w-full bg-transparent text-sm font-medium text-[#111111] placeholder:text-[#8A8580] focus:outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                aria-label="Search available pods and rooms"
                className="w-full lg:w-12 h-12 rounded-full bg-[#bb1e07] hover:bg-[#941705] text-white flex items-center justify-center gap-2 transition-colors shrink-0 cursor-pointer"
              >
                <Search className="w-4 h-4" />
                <span className="lg:hidden text-xs font-bold uppercase tracking-wider">{t('hero_search')}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
}
