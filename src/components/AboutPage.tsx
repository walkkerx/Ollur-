import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BedDouble,
  Building2,
  CreditCard,
  Globe2,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { OLLUR_MEDIA } from '../data/ollurMedia';
import { ResilientImage } from './ResilientImage';
import { Reveal } from './Reveal';

interface AboutPageProps {
  onDiscoverLocations: () => void;
  onOpenBooking: () => void;
}

const STORY_SLIDES = [
  {
    year: '01',
    title: 'Built to beat the squeeze',
    body: 'Most city hostels demand 3–6 months of rent upfront before you even get a key, while daily transport and mobile data eat up the rest. Ollur replaces all those separate bills with one affordable membership.',
    image: OLLUR_MEDIA.heroLounge,
  },
  {
    year: '02',
    title: 'A normal house, rebuilt around you',
    body: 'We take welcoming houses and warehouses near universities and historic ports and turn them into small campuses: lockable pods, private en-suites, a 24/7 work lounge, backup power, fast fibre or Starlink, and a canteen.',
    image: OLLUR_MEDIA.campusExterior,
  },
  {
    year: '03',
    title: 'One Passport Card for every door',
    body: 'Every member receives a co-branded Visa/Mastercard that doubles as a physical NFC room key. Load with MoMo, M-Pesa, UPI, Pix, bank transfer or Apple Pay, unlock pods even with a dead phone, and earn Stay Credits.',
    image: OLLUR_MEDIA.passportNfc,
  },
  {
    year: '04',
    title: 'A global Hanseatic network for builders',
    body: 'Inspired by historic trade guilds connecting port cities, one membership links Kampala, Nairobi, Lagos, Lisbon, Hamburg, Tallinn, Bengaluru, Singapore, Tokyo, Medellín, New York, and Austin.',
    image: OLLUR_MEDIA.heroCourtyard,
  },
];

const KEY_NUMBERS = [
  { icon: Globe2, label: 'Global Regions', value: '10' },
  { icon: Building2, label: 'Anchor Cities', value: '43' },
  { icon: Users, label: 'Countries', value: '30+' },
  { icon: BedDouble, label: 'Micro-Pass / day', value: '$2.50' },
  { icon: CreditCard, label: 'Stay Credits Back', value: '5–10%' },
  { icon: ShieldCheck, label: 'Power & Internet', value: '24/7' },
];

const PARTNERS = [
  'Kampala Kikoni',
  'Nairobi Kilimani',
  'Lagos Yaba',
  'Hamburg HafenCity',
  'Tallinn Kalamaja',
  'Lisbon Ribeira',
  'Bengaluru Indiranagar',
  'Singapore Kampong',
  'Tokyo Shibuya',
  'Medellín El Poblado',
  'Austin Eastside',
  'São Paulo Vila Madalena',
];

export function AboutPage({ onDiscoverLocations, onOpenBooking }: AboutPageProps) {
  const [slideIdx, setSlideIdx] = useState(0);
  const currentStory = STORY_SLIDES[slideIdx];

  return (
    <div className="bg-white text-[#111111] overflow-x-clip">
      {/* Centered Giant Hero Heading + Wide Rounded Photo — exact Basecamp About blueprint */}
      <section className="max-w-[1720px] mx-auto px-5 sm:px-8 xl:px-12 pt-14 sm:pt-20 pb-12 sm:pb-16">
        <Reveal>
          <h1 className="font-display text-center text-[36px] sm:text-[54px] lg:text-[66px] font-bold tracking-[-0.03em] leading-[1.06] text-[#111111] max-w-4xl mx-auto">
            A normal house, rebuilt around you
          </h1>
          <div className="mt-10 sm:mt-12 rounded-2xl overflow-hidden aspect-[16/8.2] max-w-6xl mx-auto bg-[#EFEEEA]">
            <ResilientImage
              src={OLLUR_MEDIA.heroDining}
              alt="Diverse builders gathered for dinner inside an Ollur coliving lounge"
              className="w-full h-full object-cover"
            />
          </div>
        </Reveal>

        {/* Split Intro Row */}
        <div className="mt-14 sm:mt-18 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start max-w-6xl mx-auto">
          <div className="lg:col-span-4 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.12em] text-[#201F1F]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#111111]" aria-hidden="true" />
            <span>Smart Living Spaces</span>
          </div>
          <div className="lg:col-span-8 space-y-5 text-base sm:text-lg text-[#201F1F] leading-relaxed">
            <p>
              Ollur creates welcoming live-work campuses for students, junior developers and young founders. We take neighborhood villas and turn them into bright homes with lockable pods, private en-suites, desks, solar backup power, fast internet and a canteen — all under one simple membership.
            </p>
            <p className="text-[#57534E]">
              Move in for a night, a week, a month or a full term. Pay weekly or monthly with no 3–6 months upfront rent, and bring one Ollur Passport Card that works as both your payment card and your room key.
            </p>
            <button
              type="button"
              onClick={onDiscoverLocations}
              className="mt-2 px-6 py-3 rounded-full bg-[#bb1e07] hover:bg-[#941705] text-white text-[11px] font-bold uppercase tracking-[0.08em] transition-colors cursor-pointer"
            >
              Discover our locations
            </button>
          </div>
        </div>
      </section>

      {/* Key Callouts / Ollur in Numbers — exact Basecamp layout */}
      <section className="max-w-[1720px] mx-auto px-5 sm:px-8 xl:px-12 py-12 sm:py-18">
        <div className="border-t border-[#111111]/40 pt-4 mb-10 flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-[0.12em] text-[#201F1F]">
          <span className="inline-flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#111111]" aria-hidden="true" />
            Key Callouts
          </span>
          <span>Ollur in Numbers</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-4">
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-[-0.03em] leading-tight">
              One campus at a glance.
            </h2>
          </div>
          <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-3 gap-x-8 gap-y-10">
            {KEY_NUMBERS.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.label} className="space-y-2">
                  <div className="flex items-center gap-2.5 text-xs font-semibold text-[#57534E]">
                    <span className="w-7 h-7 rounded-full bg-[#0aa3a9] text-white flex items-center justify-center shrink-0">
                      <Icon className="w-3.5 h-3.5" />
                    </span>
                    {item.label}
                  </div>
                  <p className="font-display text-4xl sm:text-5xl font-bold text-[#111111] tabular-nums">
                    {item.value}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Dark Charcoal Story Slider — exact Basecamp page 2 layout */}
      <section className="bg-[#2D2D2D] text-white py-16 sm:py-22">
        <div className="max-w-[1720px] mx-auto px-5 sm:px-8 xl:px-12">
          <div className="border-t border-white/25 pt-4 mb-10 flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-[0.12em] text-white/80">
            <span className="inline-flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-white" aria-hidden="true" />
              Get to know us
            </span>
            <span>How Ollur works</span>
          </div>

          <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
            <h2 className="font-display text-3xl sm:text-[2.75rem] font-bold tracking-[-0.03em] max-w-lg leading-tight">
              The story behind Ollur.
            </h2>
            <div className="flex items-center gap-2">
              {STORY_SLIDES.map((s, idx) => (
                <button
                  key={s.year}
                  type="button"
                  aria-label={`View slide ${s.year}`}
                  onClick={() => setSlideIdx(idx)}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    idx === slideIdx ? 'w-6 bg-white' : 'w-2 bg-white/35'
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-7 relative">
              <div className="rounded-2xl overflow-hidden aspect-[16/10] bg-white/5">
                <ResilientImage
                  src={currentStory.image}
                  alt={currentStory.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <span className="hidden sm:block absolute -bottom-4 right-6 font-display text-7xl lg:text-8xl font-extrabold text-white leading-none select-none drop-shadow">
                {currentStory.year}.
              </span>
            </div>

            <div className="lg:col-span-5 space-y-5">
              <h3 className="font-display text-2xl sm:text-3xl font-bold">
                {currentStory.year}. {currentStory.title}
              </h3>
              <p className="text-sm sm:text-base text-white/80 leading-relaxed">
                {currentStory.body}
              </p>
              <div className="pt-4 flex items-center gap-2">
                <button
                  type="button"
                  aria-label="Previous story"
                  onClick={() =>
                    setSlideIdx((prev) => (prev - 1 + STORY_SLIDES.length) % STORY_SLIDES.length)
                  }
                  className="w-10 h-10 rounded-full border border-white/30 hover:bg-white hover:text-[#111111] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  aria-label="Next story"
                  onClick={() => setSlideIdx((prev) => (prev + 1) % STORY_SLIDES.length)}
                  className="w-10 h-10 rounded-full bg-white text-[#111111] hover:bg-[#B7FFBF] flex items-center justify-center transition-colors cursor-pointer"
                >
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Ready. Set. Live! — exact Basecamp onboarding section */}
      <section className="max-w-[1720px] mx-auto px-5 sm:px-8 xl:px-12 py-16 sm:py-24">
        <div className="border-t border-[#111111]/40 pt-4 mb-10 flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-[0.12em] text-[#201F1F]">
          <span className="inline-flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#111111]" aria-hidden="true" />
            How to join
          </span>
          <span>Four steps to your pod</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5 space-y-5">
            <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.03em] leading-tight">
              Ready. Set. Live!
            </h2>
            <p className="text-sm sm:text-base text-[#57534E] leading-relaxed">
              1. Pick your plan (pod, private en-suite, flex night or micro-pass). 2. Book a tour (Mon–Sat, 10am &amp; 4pm). 3. Reserve your bed with one month’s refundable deposit. 4. Move in and collect your Passport Card the same day.
            </p>
            <p className="text-sm font-semibold text-[#111111]">
              Next intake: 6 January 2026 across all corridors.
            </p>
            <button
              type="button"
              onClick={onOpenBooking}
              className="px-6 py-3 rounded-full bg-[#bb1e07] hover:bg-[#941705] text-white text-[11px] font-bold uppercase tracking-[0.08em] transition-colors cursor-pointer"
            >
              Book a room
            </button>
          </div>

          <div className="lg:col-span-7 grid grid-cols-2 gap-5">
            <div className="rounded-2xl overflow-hidden aspect-[4/5] bg-[#EFEEEA]">
              <ResilientImage
                src={OLLUR_MEDIA.builderPod}
                alt="Ollur builder pod interior"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="rounded-2xl overflow-hidden aspect-[4/5] bg-[#EFEEEA] mt-8">
              <ResilientImage
                src={OLLUR_MEDIA.workLounge}
                alt="24/7 work lounge desks"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Values Statement */}
      <section className="max-w-[1720px] mx-auto px-5 sm:px-8 xl:px-12 py-14 sm:py-20 border-t border-[#EFEEEA]">
        <div className="text-center space-y-2">
          <p className="font-display text-3xl sm:text-5xl font-bold text-[#bb1e07]/25">personal.</p>
          <p className="font-display text-3xl sm:text-5xl font-bold text-[#bb1e07]/45">affordable.</p>
          <p className="font-display text-3xl sm:text-5xl font-bold text-[#111111]">
            We strive to be <span className="text-[#bb1e07]">built for builders.</span>
          </p>
        </div>
      </section>

      {/* University & Hub Marquee Bands (grey & mint tilted strips matching Basecamp About PDF) */}
      <section className="py-12 overflow-x-clip">
        <div className="max-w-[1720px] mx-auto px-5 sm:px-8 xl:px-12 mb-8">
          <div className="border-t border-[#111111]/40 pt-4 mb-8 flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-[0.12em] text-[#201F1F]">
            <span className="inline-flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#111111]" aria-hidden="true" />
              Community hubs
            </span>
            <span>Universities, bootcamps &amp; cohorts</span>
          </div>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <h2 className="font-display text-3xl sm:text-[2.6rem] font-bold tracking-[-0.03em] max-w-md leading-tight">
              You will not be the only builder here.
            </h2>
            <div className="space-y-4 max-w-md">
              <p className="text-sm text-[#57534E] leading-relaxed">
                Members come from universities, coding bootcamps, NGOs and founder cohorts — demo days, study groups and dinners happen right in the lounge.
              </p>
              <button
                type="button"
                onClick={onDiscoverLocations}
                className="px-6 py-2.5 rounded-full bg-[#bb1e07] hover:bg-[#941705] text-white text-[11px] font-bold uppercase tracking-[0.08em] transition-colors cursor-pointer"
              >
                Find a room
              </button>
            </div>
          </div>
        </div>

        <div className="space-y-3 py-4 marquee-wrapper">
          <div className="-rotate-1 bg-[#EFEEEA] py-4 overflow-hidden">
            <div className="animate-marquee-left flex gap-10 w-max px-6 font-display text-lg font-extrabold tracking-tight text-[#111111]/75 uppercase">
              {[...PARTNERS, ...PARTNERS, ...PARTNERS].map((name, i) => (
                <span key={`p1-${i}`} className="shrink-0">
                  {name}
                </span>
              ))}
            </div>
          </div>
          <div className="rotate-1 bg-[#B7FFBF] py-4 overflow-hidden">
            <div className="animate-marquee-right flex gap-10 w-max px-6 font-display text-lg font-extrabold tracking-tight text-[#111111] uppercase">
              {[...PARTNERS, ...PARTNERS, ...PARTNERS].map((name, i) => (
                <span key={`p2-${i}`} className="shrink-0">
                  {name}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Bottom Hero Banner — exact Basecamp "Join our global community." */}
      <section className="relative min-h-[340px] sm:min-h-[420px] flex items-center justify-center text-center text-white overflow-hidden mt-8">
        <ResilientImage
          src={OLLUR_MEDIA.campusExterior}
          alt="Join the Ollur global community"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/45" />
        <div className="relative z-10 px-5 space-y-6">
          <h2 className="font-display text-4xl sm:text-6xl font-bold tracking-[-0.03em]">
            Join our global community.
          </h2>
          <button
            type="button"
            onClick={onOpenBooking}
            className="px-7 py-3 rounded-full bg-[#bb1e07] hover:bg-[#941705] text-white text-[11px] font-bold uppercase tracking-[0.08em] transition-colors cursor-pointer"
          >
            Book a room
          </button>
        </div>
      </section>
    </div>
  );
}
