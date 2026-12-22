import { useEffect, useState } from 'react';
import { ArrowRight, Calendar, MapPin, Search, Tag, Users } from 'lucide-react';
import { HERO_SLIDES, STUDENT_PROPERTIES } from '../data/properties';
import type { PropertyCode, StayType } from '../types';
import { ResilientImage } from './ResilientImage';

const ROTATING_WORDS = ['thinker', 'dreamer', 'go-getter'];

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

function getDefaultDate(offsetDays: number): string {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().split('T')[0];
}

export function HeroSection({ onSearchBooking }: HeroSectionProps) {
  const [wordIndex, setWordIndex] = useState(0);
  const [slideIndex, setSlideIndex] = useState(0);
  const [propertyCode, setPropertyCode] = useState<PropertyCode | ''>('');
  const [checkIn, setCheckIn] = useState('');
  const [guests, setGuests] = useState(1);
  const [promoCode, setPromoCode] = useState('');

  useEffect(() => {
    const wordTimer = window.setInterval(() => {
      setWordIndex((prev) => (prev + 1) % ROTATING_WORDS.length);
    }, 2600);
    return () => window.clearInterval(wordTimer);
  }, []);

  useEffect(() => {
    const slideTimer = window.setInterval(() => {
      setSlideIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6500);
    return () => window.clearInterval(slideTimer);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const chosenCode = (propertyCode || 'WWEN') as PropertyCode;
    const start = checkIn || getDefaultDate(14);
    const endDate = new Date(`${start}T00:00:00Z`);
    endDate.setDate(endDate.getDate() + 180);
    const end = endDate.toISOString().split('T')[0];
    onSearchBooking({
      stayType: 'student',
      propertyCode: chosenCode,
      checkIn: start,
      checkOut: end,
      guests,
      promoCode: promoCode.trim().toUpperCase(),
    });
  };

  return (
    <section id="top" className="bg-white pt-3 pb-10 sm:pb-12">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8 relative">
        {/* Rounded Hero Media Card */}
        <div className="relative rounded-2xl overflow-hidden min-h-[430px] sm:min-h-[500px] lg:min-h-[530px] flex items-center bg-[#201F1F]">
          {HERO_SLIDES.map((slide, idx) => (
            <div
              key={slide.src}
              className={`absolute inset-0 transition-opacity duration-500 ${
                idx === slideIndex ? 'opacity-100' : 'opacity-0 pointer-events-none'
              }`}
            >
              <ResilientImage
                src={slide.src}
                alt={slide.alt}
                loading={idx === 0 ? 'eager' : 'lazy'}
                fallbackGradient="from-[#2a2725] via-[#3c3834] to-[#077b80]"
                className="w-full h-full object-cover"
              />
            </div>
          ))}
          <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/30 to-transparent" />

          {/* Text Block */}
          <div className="relative z-10 px-6 sm:px-12 lg:px-16 pb-16 sm:pb-12 max-w-4xl">
            <h1 className="font-display font-bold tracking-tight text-white text-[clamp(2.25rem,5vw,4rem)] leading-[1.12]">
              Living spaces for{' '}
              <span className="inline-block bg-[#bb1e07] text-white px-3.5 py-0.5 sm:px-4 sm:py-1 leading-[1.08] align-baseline">
                {ROTATING_WORDS[wordIndex]}
              </span>
            </h1>
            <p className="mt-3 text-base sm:text-lg font-medium text-white/95">
              Student accommodation &amp; short stay
            </p>
            <a
              href="#locations"
              className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#bb1e07] text-white text-[11px] font-bold uppercase tracking-[0.06em] hover:bg-[#941705] transition-colors"
            >
              Explore Locations
              <MapPin className="w-3.5 h-3.5" />
            </a>
          </div>

          {/* Right Arrow Slide Trigger */}
          <button
            type="button"
            aria-label="Next hero slide"
            onClick={() => setSlideIndex((prev) => (prev + 1) % HERO_SLIDES.length)}
            className="hidden sm:flex absolute right-6 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white text-[#201F1F] hover:bg-[#B7FFBF] transition-colors items-center justify-center shadow-md cursor-pointer"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Floating White Pill Booking Bar straddling hero bottom edge */}
        <form
          onSubmit={handleSubmit}
          className="relative z-20 -mt-9 sm:-mt-8 mx-auto max-w-[920px] bg-white rounded-2xl lg:rounded-full border border-[#D9D6D2] shadow-[0_12px_32px_rgba(0,0,0,0.08)] px-4 sm:px-6 py-3 lg:py-2.5"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[1.35fr_1fr_1fr_1fr_auto] items-center gap-3 lg:gap-0">
            {/* Location */}
            <div className="lg:pr-4 lg:border-r lg:border-[#EFEEEA]">
              <label
                htmlFor="hero-loc"
                className="block text-[9px] font-bold uppercase tracking-[0.12em] text-[#57534E] mb-0.5 pl-5"
              >
                Location
              </label>
              <div className="relative flex items-center">
                <MapPin className="w-3.5 h-3.5 text-[#8A8580] shrink-0 mr-1.5" />
                <select
                  id="hero-loc"
                  value={propertyCode}
                  onChange={(e) => setPropertyCode(e.target.value as PropertyCode | '')}
                  className="w-full bg-transparent text-xs font-medium text-[#201F1F] focus:outline-none cursor-pointer"
                >
                  <option value="">Select a Location</option>
                  {STUDENT_PROPERTIES.map((prop) => (
                    <option key={prop.code} value={prop.code}>
                      {prop.name} ({prop.country})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Study Term */}
            <div className="lg:px-4 lg:border-r lg:border-[#EFEEEA]">
              <label
                htmlFor="hero-start"
                className="block text-[9px] font-bold uppercase tracking-[0.12em] text-[#57534E] mb-0.5 pl-5"
              >
                Study Term
              </label>
              <div className="relative flex items-center">
                <Calendar className="w-3.5 h-3.5 text-[#8A8580] shrink-0 mr-1.5" />
                <input
                  id="hero-start"
                  type="date"
                  value={checkIn}
                  onChange={(e) => setCheckIn(e.target.value)}
                  className="w-full bg-transparent text-xs font-medium text-[#201F1F] focus:outline-none tabular-nums"
                />
              </div>
            </div>

            {/* Residents */}
            <div className="lg:px-4 lg:border-r lg:border-[#EFEEEA]">
              <label
                htmlFor="hero-res"
                className="block text-[9px] font-bold uppercase tracking-[0.12em] text-[#57534E] mb-0.5 pl-5"
              >
                Residents
              </label>
              <div className="relative flex items-center">
                <Users className="w-3.5 h-3.5 text-[#8A8580] shrink-0 mr-1.5" />
                <select
                  id="hero-res"
                  value={guests}
                  onChange={(e) => setGuests(Number(e.target.value))}
                  className="w-full bg-transparent text-xs font-medium text-[#201F1F] focus:outline-none cursor-pointer"
                >
                  <option value={1}>1 resident</option>
                  <option value={2}>2 residents</option>
                  <option value={3}>3 residents</option>
                </select>
              </div>
            </div>

            {/* Promo code */}
            <div className="lg:px-4">
              <label
                htmlFor="hero-promo"
                className="block text-[9px] font-bold uppercase tracking-[0.12em] text-[#57534E] mb-0.5 pl-5"
              >
                Promo code
              </label>
              <div className="relative flex items-center">
                <Tag className="w-3.5 h-3.5 text-[#8A8580] shrink-0 mr-1.5" />
                <input
                  id="hero-promo"
                  type="text"
                  maxLength={32}
                  placeholder="Promo code"
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value)}
                  className="w-full bg-transparent text-xs font-medium text-[#201F1F] placeholder:text-[#8A8580] focus:outline-none uppercase placeholder:normal-case"
                />
              </div>
            </div>

            {/* Red Circle Search Button */}
            <div className="flex justify-end lg:pl-2">
              <button
                type="submit"
                aria-label="Search available rooms"
                className="w-10 h-10 rounded-full bg-[#bb1e07] text-white hover:bg-[#941705] transition-colors flex items-center justify-center shrink-0 cursor-pointer"
              >
                <Search className="w-4 h-4" />
              </button>
            </div>
          </div>
        </form>
      </div>
    </section>
  );
}
