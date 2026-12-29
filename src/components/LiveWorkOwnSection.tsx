import {
  ArrowRight,
  Building2,
  Compass,
  Hammer,
  Home,
  KeyRound,
  ShieldCheck,
  Sparkles,
  Users,
  Zap,
} from 'lucide-react';
import { OLLUR_MEDIA } from '../data/ollurMedia';
import { ResilientImage } from './ResilientImage';
import { Reveal } from './Reveal';

interface LiveWorkOwnSectionProps {
  onBookNow: () => void;
  onOpenContact: () => void;
  onOpenListProperty: () => void;
}

const PILLARS = [
  {
    step: '01',
    verb: 'Live.',
    title: 'Zero-upfront, move-in-ready living',
    copy: 'Skip the 3–6 month upfront rent and deposit trap. Protected by Ollur Cover damage insurance, with one-tap city transfers across 10 global regions.',
    image: OLLUR_MEDIA.builderPod,
    accent: '#bb1e07',
  },
  {
    step: '02',
    verb: 'Work.',
    title: 'Desk, power & your builder tribe',
    copy: '24/7 work lounges with solar backup and Starlink/fibre — plus cohort matchmaking across hubs so you meet founders, engineers, and mentors building your next chapter.',
    image: OLLUR_MEDIA.workLounge,
    accent: '#0aa3a9',
  },
  {
    step: '03',
    verb: 'Own.',
    title: 'From rent to your future home — zero crypto',
    copy: 'Ollur’s Rent-to-Earn™ co-op model turns stays and Build-to-Belong hours into portable Dynamic Equity™ savings that travel with you toward your own future home — no messy fractional shares.',
    image: OLLUR_MEDIA.rooftopWellness,
    accent: '#111111',
  },
];

const STEWARD_LADDER = [
  { stage: '01', role: 'Resident', note: 'Live or work on a Micro-Pass, Pod, or En-suite', icon: Home },
  { stage: '02', role: 'Contributor', note: 'Log Build-to-Belong hours for rent discounts & Freestay nights', icon: Hammer },
  { stage: '03', role: 'Hub Steward', note: 'Paid on-site community & operations lead', icon: Users },
  { stage: '04', role: 'Hub Manager', note: 'Run an outpost and mentor incoming cohorts', icon: Compass },
  { stage: '05', role: 'Home-Ready Member', note: 'Redeem portable Rent-to-Earn™ savings toward your own future home', icon: Sparkles },
];

const DAY_ONE_GUARANTEES = [
  {
    icon: ShieldCheck,
    title: 'Ollur Cover (no deposit)',
    copy: 'Built-in damage protection replaces lump-sum security deposits so you move in for the cost of your stay.',
  },
  {
    icon: Zap,
    title: 'Uptime credit guarantee',
    copy: 'If solar backup or fibre/Starlink drops beyond threshold on any day, that day’s pass credits back automatically.',
  },
  {
    icon: KeyRound,
    title: 'One-tap city-hop',
    copy: 'Transfer your remaining monthly balance between any two outposts (e.g. Kampala → Zanzibar → Lisbon) with zero penalty.',
  },
];

export function LiveWorkOwnSection({
  onBookNow,
  onOpenContact,
  onOpenListProperty,
}: LiveWorkOwnSectionProps) {

  return (
    <section id="live-work-own" className="bg-white py-16 sm:py-24">
      <div className="max-w-[1720px] mx-auto px-5 sm:px-8 xl:px-12 space-y-16 sm:space-y-20">
        {/* Three-beat Pillar Cards: Live / Work / Own */}
        <div>
          <Reveal>
            <div className="border-t border-[#111111]/40 pt-4 mb-10 flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-[0.12em] text-[#201F1F]">
              <span className="inline-flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#111111]" aria-hidden="true" />
                Live · Work · Own
              </span>
              <span>Built for residents, not tourists</span>
            </div>

            <div className="max-w-3xl mb-10">
              <h2 className="font-display text-3xl sm:text-[2.65rem] font-bold tracking-[-0.03em] text-[#111111] leading-[1.08]">
                A home that pays you forward.
              </h2>
              <p className="mt-3 text-sm sm:text-base text-[#57534E] leading-relaxed">
                Most platforms stop at selling a room. Ollur turns every month you live, build, and contribute into portable credit history, verified skills, and real ownership savings.
              </p>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {PILLARS.map((pillar, idx) => (
              <Reveal key={pillar.verb} delayMs={idx * 70}>
                <article className="h-full rounded-2xl border border-[#EFEEEA] bg-[#F6F5F1] overflow-hidden flex flex-col group hover:shadow-[0_12px_30px_rgba(0,0,0,0.06)] transition-shadow">
                  <div className="aspect-[16/10] overflow-hidden bg-[#EFEEEA] relative">
                    <ResilientImage
                      src={pillar.image}
                      alt={pillar.title}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                    />
                    <span
                      className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-white text-[10px] font-bold uppercase tracking-[0.12em]"
                      style={{ backgroundColor: pillar.accent }}
                    >
                      {pillar.step} · {pillar.verb}
                    </span>
                  </div>
                  <div className="p-5 sm:p-6 flex-1 flex flex-col">
                    <h3 className="font-display text-xl font-bold text-[#111111] leading-snug">
                      {pillar.title}
                    </h3>
                    <p className="text-sm text-[#57534E] leading-relaxed mt-2">
                      {pillar.copy}
                    </p>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>

        {/* Zero-Bad-Day Day-1 Guarantees */}
        <Reveal delayMs={90}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {DAY_ONE_GUARANTEES.map((g) => {
              const Icon = g.icon;
              return (
                <div
                  key={g.title}
                  className="rounded-2xl bg-[#E9FFED] border border-[#111111]/10 p-5 flex items-start gap-3.5"
                >
                  <span className="w-9 h-9 rounded-full bg-white text-[#0aa3a9] flex items-center justify-center shrink-0 border border-[#111111]/8">
                    <Icon className="w-4 h-4" />
                  </span>
                  <div>
                    <h3 className="font-display text-base font-bold text-[#111111]">
                      {g.title}
                    </h3>
                    <p className="text-xs sm:text-[13px] text-[#3F3C39] leading-relaxed mt-1">
                      {g.copy}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </Reveal>

        {/* Build-to-Belong & Hub Steward Career Ladder */}
        <Reveal delayMs={120}>
          <div className="rounded-3xl bg-[#F6F5F1] border border-[#D9D6D2] p-6 sm:p-8 lg:p-10">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-7">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#077b80]">
                  Build-to-Belong Ladder
                </p>
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#111111] mt-1">
                  From first desk to paid steward to home-ready member.
                </h3>
              </div>
              <button
                type="button"
                onClick={onOpenContact}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#111111] hover:text-[#bb1e07] transition-colors cursor-pointer"
              >
                Ask about steward roles
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
              {STEWARD_LADDER.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.role}
                    className="rounded-2xl bg-white border border-[#111111]/8 p-4 flex flex-col justify-between gap-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#57534E] tabular-nums">
                        Step {item.stage}
                      </span>
                      <Icon className="w-4 h-4 text-[#0aa3a9]" />
                    </div>
                    <div>
                      <h4 className="font-display text-base font-bold text-[#111111]">
                        {item.role}
                      </h4>
                      <p className="text-xs text-[#57534E] leading-relaxed mt-1">
                        {item.note}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </Reveal>

        {/* Route Founders Banner (free entry, per-corridor scarcity, zero paid wall) */}
        <Reveal delayMs={150}>
          <div className="rounded-3xl bg-[#111111] text-white p-7 sm:p-10 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative overflow-hidden">
            <div className="absolute -right-24 -top-24 w-72 h-72 rounded-full bg-[#bb1e07]/25 blur-3xl pointer-events-none" />
            <div className="lg:col-span-7 relative z-10 space-y-4">
              <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#FFF000]">
                Route Founders · 500 spots per corridor
              </p>
              <h3 className="font-display text-3xl sm:text-[2.5rem] font-bold tracking-[-0.025em] leading-[1.08]">
                No annual fee. Build first. Own alongside us.
              </h3>
              <p className="text-sm sm:text-base text-white/80 leading-relaxed max-w-2xl">
                Pay only when you stay or work — no separate yearly membership paywall. Your Passport Card and Rent-to-Earn™ ledger activate on your first pass or stay, and the first 500 Route Founders in each of our 10 global regions get priority booking, locked early rates, and a 1:1 Year-1 match on co-op credits.
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={onBookNow}
                  className="px-6 py-3 rounded-full bg-[#bb1e07] hover:bg-[#941705] text-white text-xs font-bold uppercase tracking-[0.08em] inline-flex items-center gap-2 transition-colors cursor-pointer"
                >
                  Book a stay to join
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={onOpenListProperty}
                  className="px-6 py-3 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-bold uppercase tracking-[0.08em] inline-flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <Building2 className="w-3.5 h-3.5" />
                  Own a building? List it
                </button>
              </div>
            </div>

            <div className="lg:col-span-5 relative z-10 grid grid-cols-2 gap-3">
              {[
                { value: 'None', label: 'Annual paywall' },
                { value: '500', label: 'Founders per corridor' },
                { value: '1:1', label: 'Year-1 escrow match' },
                { value: '10', label: 'Global regions' },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl bg-white/8 border border-white/12 p-4 sm:p-5"
                >
                  <p className="font-display text-2xl sm:text-3xl font-extrabold text-white tabular-nums">
                    {stat.value}
                  </p>
                  <p className="text-[11px] uppercase tracking-[0.08em] text-white/65 mt-1">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
