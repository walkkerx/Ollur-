import { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CalendarCheck,
  Check,
  ChevronDown,
  CreditCard,
  Globe,
  Hammer,
  Home,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
} from 'lucide-react';
import { OLLUR_MEDIA } from '../data/ollurMedia';
import { useLocale } from '../contexts/LocaleContext';
import { ResilientImage } from './ResilientImage';
import { Reveal } from './Reveal';

interface BecomeMemberPageProps {
  onBackHome: () => void;
  onOpenBooking: () => void;
  onOpenPortal: () => void;
  onFindCommunity: () => void;
}

const BENEFITS = [
  {
    icon: CreditCard,
    title: 'Ollur Passport Card',
    copy: 'One balance across 10 regions that doubles as your tap-to-enter room and lounge key — works even if your phone battery dies.',
  },
  {
    icon: TrendingUp,
    title: 'Rent-to-Earn™ Savings',
    copy: 'Stop throwing rent away. Every stay adds real future-home savings to your account that travels with you anywhere.',
  },
  {
    icon: ShieldCheck,
    title: 'No Big Security Deposit',
    copy: 'Ollur Cover damage protection replaces lump-sum deposits and 3–6 month upfront rent demands.',
  },
  {
    icon: CalendarCheck,
    title: 'Priority Booking',
    copy: 'Get early notice when new houses open and reserve seats before public release.',
  },
  {
    icon: Globe,
    title: 'One-Tap City-Hop',
    copy: 'Move your remaining monthly stay balance between any two Ollur houses with no penalty.',
  },
  {
    icon: Hammer,
    title: 'Help-Out Shifts',
    copy: 'Help with hosting, mentoring, or upkeep to earn rent credits, free nights, and extra home savings.',
  },
  {
    icon: Sparkles,
    title: 'Verified Rent History',
    copy: 'Every on-time payment builds a record you can share with banks and home lenders.',
  },
  {
    icon: Users,
    title: 'Welcoming House Communities',
    copy: 'Live alongside students, makers, founders, and learners — not random drop-in tourists.',
  },
  {
    icon: Home,
    title: 'Future Home Path',
    copy: 'After 3–5+ years of consistent stays, put your saved earnings toward a down payment on your own home.',
  },
];

const JOURNEY_MILESTONES = [
  {
    period: 'Year 1',
    rate: '5% → 8% back',
    title: 'Open your Passport & start saving',
    copy: 'Move into a shared pod, private room, or day pass with no big deposit. On-time payments immediately grow your future-home savings and rent history.',
  },
  {
    period: 'Years 2–3',
    rate: '10% top rate',
    title: 'Move cities & keep growing',
    copy: 'Your balance travels wherever you move — Kampala, Nairobi, Lisbon, or Bengaluru. Add Help-Out shifts or step into paid House Host roles to save faster.',
  },
  {
    period: 'Years 3–5+',
    rate: 'Down-payment ready',
    title: 'Step toward your own home',
    copy: 'Combine your saved earnings, yearly bonuses, and verified multi-year rent history to qualify for partner starter-home programs and bank mortgages.',
  },
];

const MEMBER_FAQS = [
  {
    q: 'Is there an annual membership fee?',
    a: 'No annual fee. Opening your Ollur Passport account is free — you only pay for the day pass, room, or night you actually use. Your card and savings start on your very first stay.',
  },
  {
    q: 'Do I co-own a building with thousands of strangers?',
    a: 'No. We avoid complicated shared building ownership. Instead, Rent-to-Earn™ tracks real savings that stay yours and travel with you — ready for a down payment on your own home after multi-year stays.',
  },
  {
    q: 'What is the difference between a Founding Member and a regular Member?',
    a: 'The first 500 Founding Members in each of our 10 regions get an engraved Passport Card, early booking priority, locked early rates, and a Year-1 dollar-for-dollar match on stay savings.',
  },
  {
    q: 'Is there any crypto token involved?',
    a: 'Never. Your Rent-to-Earn™ balance and Stay Credits are tracked in real money through regular banks and local mobile-money options.',
  },
  {
    q: 'What happens if I leave Ollur for a few months?',
    a: 'Your saved earnings and verified rent history stay safe in your Passport account so you can pick up where you left off at any house.',
  },
];

export function BecomeMemberPage({
  onBackHome,
  onOpenBooking,
  onOpenPortal,
  onFindCommunity,
}: BecomeMemberPageProps) {
  const { formatFromUsd } = useLocale();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <div className="bg-white text-[#111111]">
      {/* Hero */}
      <section className="bg-white pt-8 pb-16 sm:pb-20">
        <div className="max-w-[1720px] mx-auto px-5 sm:px-8 xl:px-12">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.1em] text-[#57534E] hover:text-[#111111] mb-8 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to home
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-5">
              <p className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#bb1e07]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#bb1e07]" aria-hidden="true" />
                Become a Resident &amp; Member
              </p>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-bold tracking-[-0.03em] leading-[1.06] text-[#111111]">
                Stop throwing rent away. Build toward your own home.
              </h1>
              <p className="text-base text-[#57534E] leading-relaxed max-w-xl">
                Ollur combines the flexibility of renting with a long-term, co-op path toward future homeownership — through portable Rent-to-Earn™ savings, verified rental credit, and a global network of builder communities. No annual fee — pay only when you stay or work.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={onOpenPortal}
                  className="px-7 py-3.5 rounded-full bg-[#bb1e07] hover:bg-[#941705] text-white text-xs font-bold uppercase tracking-[0.08em] inline-flex items-center gap-2 transition-colors cursor-pointer"
                >
                  Open your Passport
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={onFindCommunity}
                  className="px-7 py-3.5 rounded-full border border-[#111111]/20 hover:border-[#111111] text-[#111111] text-xs font-bold uppercase tracking-[0.08em] transition-colors cursor-pointer"
                >
                  Find a community
                </button>
              </div>
              <p className="text-xs text-[#57534E] pt-1">
                No annual fee · Daily Micro-Pass from {formatFromUsd(2.5)}/day · Builder Pods from {formatFromUsd(40)}/mo
              </p>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-3xl overflow-hidden aspect-[4/3] bg-[#EFEEEA] shadow-lg">
                <ResilientImage
                  src={OLLUR_MEDIA.cityMakers}
                  alt="Diverse Ollur resident members smiling in their city community"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Three Pillars: Live / Work / Own */}
      <section className="bg-[#F6F5F1] py-16 sm:py-20">
        <div className="max-w-[1720px] mx-auto px-5 sm:px-8 xl:px-12">
          <Reveal>
            <div className="border-t border-[#111111]/35 pt-4 mb-10 flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.12em] text-[#201F1F]">
              <span className="inline-flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#111111]" aria-hidden="true" />
                How membership works
              </span>
              <span>Live · Work · Earn toward home</span>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                label: 'Live',
                title: 'Flexible stays, zero deposit.',
                copy: 'Book a Builder Pod, Private En-suite, or Flex Night weekly or monthly — move cities anytime with zero lease penalty.',
                image: OLLUR_MEDIA.builderPod,
              },
              {
                label: 'Work',
                title: 'Solar, fibre & builder peers.',
                copy: 'Show up to 24/7 focus lounges, evening cohort demos, and a global network of people building meaningful projects.',
                image: OLLUR_MEDIA.workLounge,
              },
              {
                label: 'Own',
                title: 'Portable Rent-to-Earn™ savings.',
                copy: 'Grow future-home savings and verified rent history at every house — one real step toward owning your own home.',
                image: OLLUR_MEDIA.rooftopWellness,
              },
            ].map((item) => (
              <article
                key={item.label}
                className="rounded-2xl bg-white border border-[#D9D6D2]/70 overflow-hidden flex flex-col"
              >
                <div className="aspect-[16/10] bg-[#EFEEEA] overflow-hidden">
                  <ResilientImage
                    src={item.image}
                    alt={item.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-6 space-y-2">
                  <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#077b80]">
                    {item.label}
                  </span>
                  <h2 className="font-display text-xl font-bold text-[#111111]">{item.title}</h2>
                  <p className="text-sm text-[#57534E] leading-relaxed">{item.copy}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 9-Card Member Benefits Grid */}
      <section className="bg-white py-16 sm:py-24">
        <div className="max-w-[1720px] mx-auto px-5 sm:px-8 xl:px-12">
          <Reveal>
            <div className="border-t border-[#111111]/35 pt-4 mb-10 flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.12em] text-[#201F1F]">
              <span className="inline-flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#111111]" aria-hidden="true" />
                Member benefits
              </span>
              <span>One membership, global mobility</span>
            </div>
            <h2 className="font-display text-3xl sm:text-[2.65rem] font-bold tracking-[-0.03em] text-[#111111] mb-10 max-w-2xl">
              One membership. Every step toward home.
            </h2>
          </Reveal>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {BENEFITS.map((b, idx) => {
              const Icon = b.icon;
              return (
                <div
                  key={b.title}
                  className="rounded-2xl bg-[#F6F5F1] border border-[#EFEEEA] p-6 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <span className="w-9 h-9 rounded-full bg-[#0aa3a9] text-white flex items-center justify-center">
                      <Icon className="w-4 h-4" />
                    </span>
                    <span className="text-[10px] font-bold text-[#57534E] tabular-nums">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#111111]">{b.title}</h3>
                  <p className="text-xs sm:text-[13px] text-[#57534E] leading-relaxed">{b.copy}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Rent-to-Earn Multi-Year Co-op Path */}
      <section className="bg-[#B7FFBF]/60 py-16 sm:py-20">
        <div className="max-w-[1720px] mx-auto px-5 sm:px-8 xl:px-12">
          <div className="max-w-2xl mb-10">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#111111]">
              Rent-to-Earn™ Co-op Model
            </p>
            <h2 className="font-display text-3xl sm:text-[2.5rem] font-bold tracking-[-0.03em] text-[#111111] mt-1">
              Future home savings that travel with you — wherever you go.
            </h2>
            <p className="mt-2.5 text-sm sm:text-base text-[#201F1F]/80 leading-relaxed">
              No complicated shared ownership managed with a million strangers. Your savings grow cleanly the longer you stay and go toward your down payment when you are ready for your own home.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {JOURNEY_MILESTONES.map((m) => (
              <div
                key={m.period}
                className="rounded-2xl bg-white border border-[#111111]/10 p-6 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-xl font-extrabold text-[#111111]">
                    {m.period}
                  </span>
                  <span className="px-2.5 py-1 rounded-full bg-[#E9FFED] text-[#077b80] text-[10px] font-bold uppercase tracking-wider">
                    {m.rate}
                  </span>
                </div>
                <h3 className="font-display text-lg font-bold text-[#111111]">{m.title}</h3>
                <p className="text-xs sm:text-[13px] text-[#57534E] leading-relaxed">{m.copy}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Free Route Founders Card */}
      <section className="bg-white py-16 sm:py-20">
        <div className="max-w-[1180px] mx-auto px-5 sm:px-8">
          <div className="rounded-3xl bg-[#F6F5F1] border border-[#D9D6D2] p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 space-y-2 border-b lg:border-b-0 lg:border-r border-[#D9D6D2] pb-6 lg:pb-0 lg:pr-8">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#bb1e07]">
                Founding Members · 500 per region
              </p>
              <p className="font-display text-3xl sm:text-4xl font-extrabold text-[#111111] leading-tight">
                No annual fee
              </p>
              <p className="text-xs sm:text-sm text-[#57534E] leading-relaxed">
                Pay only when you stay or work. Your Passport Card and Rent-to-Earn™ savings start automatically with your first day pass, room, or stay.
              </p>
              <button
                type="button"
                onClick={onOpenBooking}
                className="mt-4 w-full sm:w-auto px-7 py-3 rounded-full bg-[#bb1e07] hover:bg-[#941705] text-white text-xs font-bold uppercase tracking-[0.08em] transition-colors cursor-pointer"
              >
                Book your first stay
              </button>
            </div>
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-[#201F1F]">
              {[
                'Engraved Ollur Passport Card',
                'Early booking priority across 10 regions',
                'Year-1 1:1 savings match',
                'Locked early member rates',
                'Access to paid Help-Out host roles',
                'Verified rent history from Day 1',
              ].map((perk) => (
                <p key={perk} className="flex items-start gap-2.5">
                  <Check className="w-4 h-4 text-[#0aa3a9] shrink-0 mt-0.5 stroke-[2.5]" />
                  <span>{perk}</span>
                </p>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Member FAQs */}
      <section className="bg-[#F6F5F1] py-16 sm:py-20">
        <div className="max-w-[1040px] mx-auto px-5 sm:px-8 space-y-8">
          <div className="text-center space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#bb1e07]">
              Member FAQs
            </p>
            <h2 className="font-display text-3xl font-bold text-[#111111]">
              Common questions before you join
            </h2>
          </div>

          <div className="divide-y divide-[#D9D6D2] bg-white rounded-2xl border border-[#D9D6D2] px-6">
            {MEMBER_FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={faq.q}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full py-4 sm:py-5 flex items-center justify-between gap-4 text-left cursor-pointer"
                  >
                    <span className="font-display text-base font-bold text-[#111111]">{faq.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#57534E] shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="pb-5 text-sm text-[#57534E] leading-relaxed">{faq.a}</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
}
