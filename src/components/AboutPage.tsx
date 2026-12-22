import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BedDouble,
  Building2,
  Flag,
  MapPin,
  UserCheck,
  Users,
} from 'lucide-react';
import { ResilientImage } from './ResilientImage';
import { Reveal } from './Reveal';

interface AboutPageProps {
  onDiscoverLocations: () => void;
  onOpenBooking: () => void;
}

const KEY_STATS = [
  { label: 'Beds', value: '5,341', icon: BedDouble },
  { label: 'Properties', value: '11', icon: Building2 },
  { label: 'Employees', value: '101', icon: UserCheck },
  { label: 'Basebuddies', value: '46', icon: Users },
  { label: 'Offices', value: '05', icon: MapPin },
  { label: 'Student Nationalities', value: '116', icon: Flag },
] as const;

interface StorySlide {
  num: string;
  year: string;
  title: string;
  body: string;
  imageUrl: string;
  imageAlt: string;
  bg: string;
  text: string;
  mutedText: string;
  border: string;
  dotActive: string;
  dotIdle: string;
  arrowBg: string;
  arrowText: string;
}

const STORY_SLIDES: StorySlide[] = [
  {
    num: '01.',
    year: '2015.',
    title: 'The dream',
    body: 'Back in 2015, we conceived the dream for Basecamp – living spaces for dreamers, thinkers and go-getters. We focused on creating communities for students while they complete their studies and being so much more than just standard accommodation. We’re very confident we’ve succeeded.',
    imageUrl: 'https://www.basecampstudent.com/wp-content/uploads/2022/04/Base-Camp-Rembielinskiego-44.png',
    imageAlt: 'Basecamp students relaxing in lounge swings',
    bg: 'bg-[#383838]',
    text: 'text-white',
    mutedText: 'text-white/80',
    border: 'border-white/20',
    dotActive: 'bg-white',
    dotIdle: 'bg-white/35',
    arrowBg: 'bg-white/15 hover:bg-white text-white hover:text-[#201F1F]',
    arrowText: 'text-white',
  },
  {
    num: '02.',
    year: '2016.',
    title: 'The first Basecamp',
    body: 'A year later, we were excited to open our very first Basecamp in Denmark, at Sølvgade in Copenhagen – and we’re still here today. It remains a haven for everything that Basecamp stands for – a secure space for our community to learn and grow together.',
    imageUrl:
      'https://www.basecampstudent.com/wp-content/uploads/2022/05/solvgade_exterior_mg_8131-copy_optimized-1-scaled.jpg',
    imageAlt: 'Basecamp Copenhagen student housing exterior at Sølvgade',
    bg: 'bg-[#0aa9ae]',
    text: 'text-[#111111]',
    mutedText: 'text-[#111111]/80',
    border: 'border-black/15',
    dotActive: 'bg-[#111111]',
    dotIdle: 'bg-[#111111]/30',
    arrowBg: 'bg-white/75 hover:bg-[#111111] text-[#111111] hover:text-white',
    arrowText: 'text-[#111111]',
  },
  {
    num: '03.',
    year: '2018.',
    title: 'Three more properties',
    body: 'Fast forward two years, and we’ve opened a further three properties: our first in Łódź in Poland, and a further two in Germany, in Potsdam and Leipzig. We’re getting to know all the wonderful students who pass through our doors, and taking pride in the communities that our living spaces cultivate.',
    imageUrl: 'https://www.basecampstudent.com/wp-content/uploads/2022/03/Base-Camp-Rembielinskiego-6-2.png',
    imageAlt: 'Basecamp furnished student room',
    bg: 'bg-[#B7FFBF]',
    text: 'text-[#111111]',
    mutedText: 'text-[#111111]/80',
    border: 'border-black/15',
    dotActive: 'bg-[#111111]',
    dotIdle: 'bg-[#111111]/30',
    arrowBg: 'bg-white/80 hover:bg-[#111111] text-[#111111] hover:text-white',
    arrowText: 'text-[#111111]',
  },
  {
    num: '04.',
    year: '2019.',
    title: 'Hitting 100 employees',
    body: 'We welcomed our 100th employee to the Basecamp team. It truly does take teamwork to make the dream work and every single person at Basecamp – from the Sales and Marketing team right through to our Basecamp Managers – makes the dream work every day.',
    imageUrl: 'https://www.basecampstudent.com/wp-content/uploads/2022/05/Lodz-2-reception4.jpg',
    imageAlt: 'Students at the reception of Basecamp Łódź Rembielińskiego',
    bg: 'bg-[#383838]',
    text: 'text-white',
    mutedText: 'text-white/80',
    border: 'border-white/20',
    dotActive: 'bg-white',
    dotIdle: 'bg-white/35',
    arrowBg: 'bg-white/15 hover:bg-white text-white hover:text-[#201F1F]',
    arrowText: 'text-white',
  },
  {
    num: '05.',
    year: '2022.',
    title: 'A growing portfolio',
    body: 'Basecamp continues to go from strength to strength, with new and exciting properties added to our portfolio in Denmark, Germany, Sweden and Poland. But the great news is, we’re not stopping there – we’re broadening our horizons with new and exciting locations.',
    imageUrl: 'https://www.basecampstudent.com/wp-content/uploads/2022/05/Wroclaw-exterior1.jpg',
    imageAlt: 'Street view of Basecamp Wrocław student residence',
    bg: 'bg-[#C4A9FF]',
    text: 'text-[#111111]',
    mutedText: 'text-[#111111]/80',
    border: 'border-black/15',
    dotActive: 'bg-[#111111]',
    dotIdle: 'bg-[#111111]/30',
    arrowBg: 'bg-white/80 hover:bg-[#111111] text-[#111111] hover:text-white',
    arrowText: 'text-[#111111]',
  },
];

interface AboutFeatureSlide {
  title: string;
  body: string;
  portraitUrl: string;
  portraitAlt: string;
  landscapeUrl: string;
  landscapeAlt: string;
}

const ABOUT_SLIDES: AboutFeatureSlide[] = [
  {
    title: 'Ready. Set. Live!',
    body: 'Getting settled into your new student home or hotel room couldn’t be easier than it is with Basecamp by Xior. Simply use our flexible booking system to choose one of our centrally-located properties to suit you, and let our friendly Basecamp Managers team do the rest for you.',
    portraitUrl: 'https://www.basecampstudent.com/wp-content/uploads/2022/08/IMG_5670-1-1.png',
    portraitAlt: 'Smiling Basecamp residents relaxing together on a couch',
    landscapeUrl: 'https://www.basecampstudent.com/wp-content/uploads/2025/04/05-gym.webp',
    landscapeAlt: 'Modern Basecamp fitness gym with weights and machines',
  },
  {
    title: 'Everything a student needs',
    body: 'Everything has been prepared. All students have to do is move in and start their studies. We have a combination of flats with common kitchens and studio rooms. All rooms come fully furnished with high speed WIFI throughout the building as well as in all common areas.',
    portraitUrl: 'https://www.basecampstudent.com/wp-content/uploads/2022/03/student-bg.jpg',
    portraitAlt: 'Students enjoying communal spaces inside Basecamp',
    landscapeUrl: 'https://www.basecampstudent.com/wp-content/uploads/2025/04/10-social-areas.webp',
    landscapeAlt: 'Shared Basecamp lounge and social area',
  },
];

const VALUES = [
  'empowering.',
  'nurturing.',
  'experienced.',
  'personal.',
  'creative.',
  'pioneering.',
] as const;

interface Partner {
  name: string;
  shortLabel: string;
  href: string;
  logoUrl: string;
}

const PARTNERS: Partner[] = [
  {
    name: 'University of Copenhagen',
    shortLabel: 'University of Copenhagen',
    href: 'https://www.ku.dk/english/',
    logoUrl: 'https://www.basecampstudent.com/wp-content/uploads/2022/05/Ku-ucph-logo-svg-1.png',
  },
  {
    name: 'Copenhagen School of Design and Technology',
    shortLabel: 'KEA',
    href: 'https://kea.dk/en/',
    logoUrl: 'https://www.basecampstudent.com/wp-content/uploads/2022/05/KEA1_UK_logo_black-01-1-1.png',
  },
  {
    name: 'DIS Abroad',
    shortLabel: 'DIS',
    href: 'https://disabroad.org/',
    logoUrl: 'https://www.basecampstudent.com/wp-content/uploads/2022/05/logo-1.svg',
  },
  {
    name: 'CIEE',
    shortLabel: 'ciee',
    href: 'https://www.ciee.org/',
    logoUrl: 'https://www.basecampstudent.com/wp-content/uploads/2022/05/ciee_logo_bluorg_cmyk_0-1.png',
  },
  {
    name: 'Lancaster University',
    shortLabel: 'Lancaster University',
    href: 'https://www.lancaster.ac.uk/',
    logoUrl: 'https://www.basecampstudent.com/wp-content/uploads/2022/05/lu-logo-1.svg',
  },
];

function PartnerLogo({ partner }: { partner: Partner }) {
  const [failed, setFailed] = useState(false);

  return (
    <a
      href={partner.href}
      target="_blank"
      rel="noreferrer"
      aria-label={partner.name}
      className="flex items-center justify-center h-[88px] sm:h-[116px] min-w-[200px] sm:min-w-[260px] px-8 sm:px-10 border-r border-black/15 shrink-0 hover:bg-black/5 transition-colors"
    >
      {failed ? (
        <span className="font-display font-bold text-base sm:text-lg tracking-tight text-[#111111] whitespace-nowrap">
          {partner.shortLabel}
        </span>
      ) : (
        <img
          src={partner.logoUrl}
          alt={partner.name}
          loading="lazy"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="max-h-11 sm:max-h-14 w-auto max-w-[165px] object-contain opacity-90 grayscale contrast-125"
        />
      )}
    </a>
  );
}

export function AboutPage({ onDiscoverLocations, onOpenBooking }: AboutPageProps) {
  const [storyIdx, setStoryIdx] = useState(0);
  const [aboutIdx, setAboutIdx] = useState(0);
  const [valueIdx, setValueIdx] = useState(5); // Starts on "pioneering." with "personal." & "creative." faded above

  useEffect(() => {
    const id = window.setInterval(() => {
      setValueIdx((prev) => (prev + 1) % VALUES.length);
    }, 2800);
    return () => window.clearInterval(id);
  }, []);

  const currentStory = STORY_SLIDES[storyIdx];
  const currentAbout = ABOUT_SLIDES[aboutIdx];

  const prevValue2 = VALUES[(valueIdx - 2 + VALUES.length) % VALUES.length];
  const prevValue1 = VALUES[(valueIdx - 1 + VALUES.length) % VALUES.length];
  const activeValue = VALUES[valueIdx];

  const ribbonTopItems = [...PARTNERS, ...PARTNERS, ...PARTNERS, ...PARTNERS];
  const ribbonBottomItems = [
    ...PARTNERS.slice(3),
    ...PARTNERS.slice(0, 3),
    ...PARTNERS.slice(3),
    ...PARTNERS.slice(0, 3),
    ...PARTNERS.slice(3),
    ...PARTNERS.slice(0, 3),
    ...PARTNERS.slice(3),
    ...PARTNERS.slice(0, 3),
  ];

  return (
    <div className="bg-white text-[#111111] overflow-x-clip">
      {/* 1. Hero — full-height above-the-fold framing matching live blueprint */}
      <section className="max-w-[1720px] mx-auto px-5 sm:px-8 lg:px-10 pt-10 sm:pt-14 lg:pt-20 pb-14 sm:pb-20 lg:pb-24">
        <h1 className="font-display text-[clamp(2.35rem,5.4vw,5.45rem)] font-semibold tracking-[-0.032em] leading-[1.04] text-center max-w-[1120px] mx-auto text-[#111111] text-balance">
          Residences designed to transform the guest experience
        </h1>
        <div className="mt-10 sm:mt-14 lg:mt-16 rounded-2xl sm:rounded-[20px] overflow-hidden bg-[#EFEEEA] shadow-sm">
          <ResilientImage
            src="https://www.basecampstudent.com/wp-content/uploads/2022/04/Base-Camp-Rembielinskiego-44.png"
            alt="Students hanging out together in the Basecamp common lounge"
            loading="eager"
            fallbackLabel="Basecamp Community Lounge"
            className="w-full aspect-[16/10] sm:aspect-[16/8.6] lg:aspect-[2.08/1] object-cover object-center"
          />
        </div>
      </section>

      {/* 2. Smart living spaces */}
      <section className="max-w-[1720px] mx-auto px-5 sm:px-8 lg:px-10 pb-20 sm:pb-28 lg:pb-32">
        <Reveal>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            <div className="lg:col-span-4 lg:pt-2">
              <p className="inline-flex items-center gap-2.5 text-[11px] sm:text-[12px] font-bold uppercase tracking-[0.12em] text-[#3F3C39]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#111111]" aria-hidden="true" />
                Smart Living Spaces
              </p>
            </div>
            <div className="lg:col-span-8 max-w-[820px]">
              <p className="font-display text-xl sm:text-[26px] lg:text-[29px] font-medium leading-[1.36] tracking-[-0.015em] text-[#111111]">
                Basecamp by Xior creates smart and exciting living spaces for dreamers, thinkers and
                go-getters. Our projects breathe new life into neighbourhoods, spice up the social
                scene with events and create a strong sense of community and belonging.
              </p>
              <p className="font-display text-xl sm:text-[26px] lg:text-[29px] font-medium leading-[1.36] tracking-[-0.015em] text-[#111111] mt-2.5">
                Located near city centres in vibrant neighbourhoods, our residences are designed to
                transform the guest experience. From the many communal spaces and facilities to the
                rich social calendar curated by our in-house teams, Basecamp offers much more than a
                bed and a desk. It’s an invitation to explore, discover, and grow.
              </p>
              <button
                type="button"
                onClick={onDiscoverLocations}
                className="mt-9 sm:mt-11 inline-flex items-center justify-center px-8 py-4 rounded-full bg-[#bb1e07] hover:bg-[#941705] hover:scale-[1.02] text-white text-[11px] sm:text-[12px] font-bold uppercase tracking-[0.08em] transition-all duration-200 cursor-pointer"
              >
                Discover our locations
              </button>
            </div>
          </div>
        </Reveal>
      </section>

      {/* 3. Key Callouts */}
      <section className="max-w-[1720px] mx-auto px-5 sm:px-8 lg:px-10 pb-24 sm:pb-32">
        <Reveal>
          <div className="border-t border-black/15 pt-5 mb-12 sm:mb-16 flex flex-wrap items-center justify-between sm:justify-start gap-x-6 gap-y-1 sm:gap-x-40 lg:gap-x-[34%]">
            <p className="inline-flex items-center gap-2.5 text-[11px] sm:text-[12px] font-bold uppercase tracking-[0.12em] text-[#3F3C39]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#111111]" aria-hidden="true" />
              Key Callouts
            </p>
            <p className="text-[11px] sm:text-[12px] font-bold uppercase tracking-[0.12em] text-[#3F3C39]">
              Basecamp by Xior in numbers
            </p>
          </div>
        </Reveal>

        <Reveal delayMs={80}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-start">
          <div className="lg:col-span-4">
            <h2 className="font-display text-3xl sm:text-[42px] lg:text-[50px] font-semibold tracking-[-0.028em] leading-[1.08] text-[#111111] max-w-[320px]">
              Our Portfolio at a glance.
            </h2>
          </div>

          <div className="lg:col-span-8 grid grid-cols-2 gap-x-8 sm:gap-x-16 lg:gap-x-24 gap-y-12 sm:gap-y-16">
            {KEY_STATS.map((stat) => {
              const Icon = stat.icon;
              return (
                <div key={stat.label} className="flex items-start gap-4 sm:gap-5">
                  <span className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-[#0aa3a9] text-white flex items-center justify-center shrink-0 mt-0.5">
                    <Icon className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                  </span>
                  <div>
                    <p className="text-[13px] sm:text-[15px] font-medium text-[#3F3C39] leading-tight">
                      {stat.label}
                    </p>
                    <p className="font-display text-4xl sm:text-[60px] lg:text-[74px] font-semibold tracking-[-0.032em] leading-[1.02] text-[#111111] tabular-nums mt-2">
                      {stat.value}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
          </div>
        </Reveal>
      </section>

      {/* 4. The story behind Basecamp by Xior. (Color-changing 5-slide timeline) */}
      <section className={`transition-colors duration-500 ${currentStory.bg} ${currentStory.text}`}>
        <div className="max-w-[1720px] mx-auto px-5 sm:px-8 lg:px-10 pt-8 sm:pt-12 pb-20 sm:pb-28 lg:pb-32">
          <div className={`border-t ${currentStory.border} pt-5 mb-12 sm:mb-16 flex flex-wrap items-center justify-between sm:justify-start gap-x-6 gap-y-1 sm:gap-x-40 lg:gap-x-[34%]`}>
            <p className={`inline-flex items-center gap-2.5 text-[11px] sm:text-[12px] font-bold uppercase tracking-[0.12em] ${currentStory.mutedText}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${currentStory.dotActive}`} aria-hidden="true" />
              Get to know us
            </p>
            <p className={`text-[11px] sm:text-[12px] font-bold uppercase tracking-[0.12em] ${currentStory.mutedText}`}>
              Achievements throughout the years
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-12 sm:mb-16">
            <h2 className="font-display text-4xl sm:text-5xl lg:text-[66px] font-semibold tracking-[-0.03em] leading-[1.04] max-w-3xl">
              The story behind Basecamp by Xior.
            </h2>

            {/* Pagination Dots */}
            <div className="flex items-center gap-3 pb-2" role="tablist" aria-label="Company timeline years">
              {STORY_SLIDES.map((slide, idx) => (
                <button
                  key={slide.year}
                  type="button"
                  role="tab"
                  aria-selected={idx === storyIdx}
                  aria-label={`View year ${slide.year}`}
                  onClick={() => setStoryIdx(idx)}
                  className={`h-2.5 rounded-full transition-all cursor-pointer ${
                    idx === storyIdx ? `w-3 ${currentStory.dotActive}` : `w-2.5 ${currentStory.dotIdle}`
                  }`}
                />
              ))}
            </div>
          </div>

          <div
            key={currentStory.year}
            className="animate-panel-swap grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch"
          >
            {/* Image + overlapping oversized year */}
            <div className="lg:col-span-7 relative pb-8 sm:pb-12">
              <div className="rounded-2xl overflow-hidden shadow-lg bg-black/10">
                <ResilientImage
                  key={currentStory.imageUrl}
                  src={currentStory.imageUrl}
                  alt={currentStory.imageAlt}
                  fallbackLabel={currentStory.title}
                  className="w-full aspect-[16/10.5] object-cover"
                />
              </div>
              <span
                aria-hidden="true"
                className={`font-display text-6xl sm:text-[116px] lg:text-[156px] xl:text-[176px] font-semibold tracking-[-0.04em] leading-none tabular-nums absolute -bottom-1 sm:-bottom-2 lg:-bottom-4 right-2 sm:right-4 lg:-right-28 pointer-events-none select-none ${currentStory.text} drop-shadow-[0_2px_12px_rgba(0,0,0,0.14)]`}
              >
                {currentStory.year}
              </span>
            </div>

            {/* Numbered Story Text + Arrows */}
            <div className="lg:col-span-5 flex flex-col justify-between lg:pl-12">
              <div className="max-w-md pt-2">
                <h3 className="font-display text-2xl sm:text-[32px] font-semibold tracking-[-0.02em] leading-tight">
                  <span className="mr-1.5">{currentStory.num}</span>
                  {currentStory.title}
                </h3>
                <p className={`mt-5 text-[15px] sm:text-[17px] leading-[1.6] ${currentStory.mutedText}`}>
                  {currentStory.body}
                </p>
              </div>

              <div className="mt-10 lg:mt-auto flex items-center justify-start lg:justify-end gap-3.5 pt-8">
                <button
                  type="button"
                  aria-label="Previous milestone"
                  onClick={() =>
                    setStoryIdx((prev) => (prev - 1 + STORY_SLIDES.length) % STORY_SLIDES.length)
                  }
                  className={`w-12 h-12 rounded-full transition-colors flex items-center justify-center cursor-pointer ${currentStory.arrowBg}`}
                >
                  <ArrowLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  aria-label="Next milestone"
                  onClick={() => setStoryIdx((prev) => (prev + 1) % STORY_SLIDES.length)}
                  className={`w-12 h-12 rounded-full transition-colors flex items-center justify-center cursor-pointer ${currentStory.arrowBg}`}
                >
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. About Us Carousel (White) */}
      <section className="max-w-[1720px] mx-auto px-5 sm:px-8 lg:px-10 py-20 sm:py-28 lg:py-32">
        <div className="border-t border-black/15 pt-5 mb-12 sm:mb-16 flex flex-wrap items-center justify-between sm:justify-start gap-x-6 gap-y-1 sm:gap-x-40 lg:gap-x-[34%]">
          <p className="inline-flex items-center gap-2.5 text-[11px] sm:text-[12px] font-bold uppercase tracking-[0.12em] text-[#3F3C39]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#111111]" aria-hidden="true" />
            About Us
          </p>
          <p className="text-[11px] sm:text-[12px] font-bold uppercase tracking-[0.12em] text-[#3F3C39]">
            Some things to take note of
          </p>
        </div>

        <div
          key={currentAbout.title}
          className="animate-panel-swap grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-8 items-stretch"
        >
          {/* Col 1: Text + CTA + Bottom Arrows */}
          <div className="lg:col-span-4 flex flex-col justify-between">
            <div className="max-w-[400px]">
              <h2 className="font-display text-4xl sm:text-[46px] lg:text-[54px] font-semibold tracking-[-0.03em] leading-[1.06] text-[#111111]">
                {currentAbout.title}
              </h2>
              <p className="mt-6 text-[15px] sm:text-[17px] leading-[1.58] text-[#201F1F]">
                {currentAbout.body}
              </p>
              <button
                type="button"
                onClick={onOpenBooking}
                className="mt-8 inline-flex items-center justify-center px-8 py-4 rounded-full bg-[#bb1e07] hover:bg-[#941705] text-white text-[11px] sm:text-[12px] font-bold uppercase tracking-[0.08em] transition-colors cursor-pointer"
              >
                Book a room
              </button>
            </div>

            <div className="mt-10 lg:mt-16 flex items-center gap-3.5">
              <button
                type="button"
                aria-label="Previous highlight"
                onClick={() =>
                  setAboutIdx((prev) => (prev - 1 + ABOUT_SLIDES.length) % ABOUT_SLIDES.length)
                }
                className="w-11 h-11 rounded-full border border-[#D9D6D2] bg-white hover:border-[#111111] text-[#111111] flex items-center justify-center transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label="Next highlight"
                onClick={() => setAboutIdx((prev) => (prev + 1) % ABOUT_SLIDES.length)}
                className="w-11 h-11 rounded-full bg-[#111111] hover:bg-[#bb1e07] text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Col 2: Tall portrait photo */}
          <div className="lg:col-span-4">
            <div className="rounded-2xl overflow-hidden bg-[#EFEEEA] h-full">
              <ResilientImage
                key={currentAbout.portraitUrl}
                src={currentAbout.portraitUrl}
                alt={currentAbout.portraitAlt}
                fallbackLabel="Basecamp Community"
                className="w-full h-[380px] sm:h-[480px] lg:h-[580px] object-cover object-top"
              />
            </div>
          </div>

          {/* Col 3: Shorter landscape photo aligned to top */}
          <div className="lg:col-span-4 flex flex-col">
            <div className="rounded-2xl overflow-hidden bg-[#EFEEEA]">
              <ResilientImage
                key={currentAbout.landscapeUrl}
                src={currentAbout.landscapeUrl}
                alt={currentAbout.landscapeAlt}
                fallbackLabel="Basecamp Facilities"
                className="w-full h-[260px] sm:h-[320px] lg:h-[390px] object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 6. Our Values Vertical Showcase — clipped right at top border like blueprint */}
      <section className="max-w-[1720px] mx-auto px-5 sm:px-8 lg:px-10 pt-2 pb-24 sm:pb-32">
        <div className="border-t border-black/15 relative overflow-hidden pt-12 md:pt-0 pb-6 sm:pb-10">
          <div className="absolute top-5 left-0 z-10">
            <p className="inline-flex items-center gap-2.5 text-[11px] sm:text-[12px] font-bold uppercase tracking-[0.12em] text-[#3F3C39]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#111111]" aria-hidden="true" />
              Our Values
            </p>
          </div>

          <div className="flex flex-col md:flex-row md:items-end gap-2 md:gap-6 md:-mt-8 lg:-mt-11">
            <h2 className="font-display text-4xl sm:text-6xl lg:text-[84px] xl:text-[98px] font-semibold tracking-[-0.035em] leading-[0.98] text-[#111111] shrink-0">
              We strive to be
            </h2>

            <div
              className="flex flex-col select-none leading-[0.98]"
              role="button"
              tabIndex={0}
              aria-label={`Current value: ${activeValue}. Click to show next value.`}
              onClick={() => setValueIdx((prev) => (prev + 1) % VALUES.length)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setValueIdx((prev) => (prev + 1) % VALUES.length);
                }
              }}
            >
              <span className="font-display text-4xl sm:text-6xl lg:text-[84px] xl:text-[98px] font-semibold tracking-[-0.035em] text-[#bb1e07]/35 transition-all duration-500 cursor-pointer">
                {prevValue2}
              </span>
              <span className="font-display text-4xl sm:text-6xl lg:text-[84px] xl:text-[98px] font-semibold tracking-[-0.035em] text-[#bb1e07]/45 transition-all duration-500 cursor-pointer">
                {prevValue1}
              </span>
              <span className="font-display text-4xl sm:text-6xl lg:text-[84px] xl:text-[98px] font-semibold tracking-[-0.035em] text-[#bb1e07] transition-all duration-500 cursor-pointer">
                {activeValue}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 7. University Partnerships Diagonal Marquee Ribbons */}
      <section className="pt-2 pb-24 sm:pb-32 overflow-hidden">
        <div className="max-w-[1720px] mx-auto px-5 sm:px-8 lg:px-10">
          <div className="border-t border-black/15 pt-5 mb-12 sm:mb-16 flex flex-wrap items-center justify-between sm:justify-start gap-x-6 gap-y-1 sm:gap-x-40 lg:gap-x-[34%]">
            <p className="inline-flex items-center gap-2.5 text-[11px] sm:text-[12px] font-bold uppercase tracking-[0.12em] text-[#3F3C39]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#111111]" aria-hidden="true" />
              Our Partnerships
            </p>
            <p className="text-[11px] sm:text-[12px] font-bold uppercase tracking-[0.12em] text-[#3F3C39]">
              See who we work with
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start mb-16 sm:mb-20">
            <div className="lg:col-span-6">
              <h2 className="font-display text-4xl sm:text-5xl lg:text-[62px] font-semibold tracking-[-0.03em] leading-[1.05] text-[#111111] max-w-2xl">
                Discover our university partnerships.
              </h2>
            </div>
            <div className="lg:col-span-6 max-w-xl lg:ml-auto">
              <p className="text-[15px] sm:text-[17px] leading-[1.58] text-[#201F1F]">
                If you’re moving to a new city and your university doesn’t have accommodation to
                suit your needs, then you’re in luck. We have great connections to the universities
                in our locations – meaning we can help find you the perfect place to stay during
                your studies.
              </p>
              <button
                type="button"
                onClick={onDiscoverLocations}
                className="mt-7 inline-flex items-center justify-center px-8 py-4 rounded-full bg-[#bb1e07] hover:bg-[#941705] text-white text-[11px] sm:text-[12px] font-bold uppercase tracking-[0.08em] transition-colors cursor-pointer"
              >
                Find a room
              </button>
            </div>
          </div>
        </div>

        {/* Crossed Diagonal Marquee Ribbons */}
        <div className="marquee-wrapper relative py-12 sm:py-16 space-y-6 sm:space-y-8 overflow-hidden">
          {/* Top ribbon: light warm grey tilted upward */}
          <div className="-mx-12 rotate-[-2.6deg] bg-[#E2E0DB] border-y border-black/15 overflow-hidden shadow-xs">
            <div className="flex w-max animate-marquee-left">
              {ribbonTopItems.map((partner, i) => (
                <PartnerLogo key={`top-${partner.name}-${i}`} partner={partner} />
              ))}
            </div>
          </div>

          {/* Bottom ribbon: mint green tilted downward */}
          <div className="-mx-12 rotate-[3.2deg] bg-[#B7FFBF] border-y border-black/15 overflow-hidden shadow-xs">
            <div className="flex w-max animate-marquee-right">
              {ribbonBottomItems.map((partner, i) => (
                <PartnerLogo key={`bot-${partner.name}-${i}`} partner={partner} />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 8. Join our global community. CTA Banner */}
      <section className="relative h-[340px] sm:h-[460px] lg:h-[540px] w-full overflow-hidden bg-[#201F1F]">
        <ResilientImage
          src="https://www.basecampstudent.com/wp-content/uploads/2022/04/Mask-Group.png"
          alt="Students talking inside a bright Basecamp lounge"
          fallbackGradient="from-[#201F1F] via-[#383838] to-[#0aa3a9]"
          fallbackLabel="Basecamp Global Community"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/42" aria-hidden="true" />
        <Reveal className="relative z-10 h-full">
          <div className="h-full max-w-[1720px] mx-auto px-5 sm:px-8 lg:px-10 flex flex-col items-center justify-center text-center">
            <h2 className="font-display text-4xl sm:text-5xl lg:text-[64px] font-semibold tracking-[-0.03em] leading-[1.05] text-white max-w-xl">
              Join our global community.
            </h2>
            <button
              type="button"
              onClick={onOpenBooking}
              className="mt-8 inline-flex items-center justify-center px-9 py-4 rounded-full bg-[#bb1e07] hover:bg-[#941705] hover:scale-[1.03] text-white text-[11px] sm:text-[12px] font-bold uppercase tracking-[0.08em] transition-all duration-200 cursor-pointer"
            >
              Book a room
            </button>
          </div>
        </Reveal>
      </section>
    </div>
  );
}
