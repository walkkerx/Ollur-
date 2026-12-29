import { useMemo, useState } from 'react';
import { ArrowRight, Check, Home, Minus, ShieldCheck, Sparkles, TrendingUp } from 'lucide-react';
import { useLocale } from '../contexts/LocaleContext';
import { Reveal } from './Reveal';

interface OwnershipPathSectionProps {
  onBookNow: () => void;
  onClaimFounder: () => void;
}

const COMPARISON_ROWS: Array<{
  label: string;
  sub?: string;
  ollur: boolean;
  hostel: boolean | 'partial';
  rental: boolean | 'partial';
  airbnb: boolean | 'partial';
  mortgage: boolean | 'partial';
}> = [
  {
    label: 'No 3–6 months upfront rent',
    sub: 'Pay daily, weekly, or monthly in local currency',
    ollur: true,
    hostel: false,
    rental: false,
    airbnb: true,
    mortgage: false,
  },
  {
    label: 'No lump-sum security deposit',
    sub: 'Protected by Ollur Cover damage protection',
    ollur: true,
    hostel: false,
    rental: false,
    airbnb: 'partial',
    mortgage: false,
  },
  {
    label: 'Path to future homeownership',
    sub: 'Portable Rent-to-Earn™ co-op credits toward your own future home',
    ollur: true,
    hostel: false,
    rental: false,
    airbnb: false,
    mortgage: true,
  },
  {
    label: 'Builds portable credit history',
    sub: 'Verified on-time payment streak for partner banks',
    ollur: true,
    hostel: false,
    rental: false,
    airbnb: false,
    mortgage: true,
  },
  {
    label: '24/7 solar power, fibre & desk',
    sub: 'Uptime credit guarantee if power or Wi-Fi drops',
    ollur: true,
    hostel: false,
    rental: false,
    airbnb: 'partial',
    mortgage: false,
  },
  {
    label: 'Move cities mid-month',
    sub: 'Transfer your stay balance across 10 global regions',
    ollur: true,
    hostel: false,
    rental: false,
    airbnb: 'partial',
    mortgage: false,
  },
  {
    label: 'Earn free nights & skills via Build-to-Belong',
    sub: 'Verified retrofit, ops, or tutoring hours',
    ollur: true,
    hostel: false,
    rental: false,
    airbnb: false,
    mortgage: false,
  },
  {
    label: 'Zero crypto or token risk',
    sub: 'Regulated local-currency co-op savings — no fractional building shares with strangers',
    ollur: true,
    hostel: true,
    rental: true,
    airbnb: true,
    mortgage: true,
  },
];

const PLANS = [
  { id: 'micropass', name: 'Micro-Pass', monthlyUsd: 35, note: 'Desk, power & Wi-Fi' },
  { id: 'pod', name: 'Builder Pod', monthlyUsd: 40, note: 'Bed + desk + all utilities' },
  { id: 'pod-plus', name: 'Commercial Pod', monthlyUsd: 85, note: 'Major-city anchor pod' },
  { id: 'ensuite', name: 'Private En-suite', monthlyUsd: 430, note: 'Private room & bathroom' },
] as const;

const DURATION_OPTIONS = [12, 24, 36, 60] as const;

function CellMark({ value, highlight = false }: { value: boolean | 'partial'; highlight?: boolean }) {
  if (value === true) {
    return (
      <span
        className={`inline-flex w-6 h-6 rounded-full items-center justify-center ${
          highlight ? 'bg-[#0aa3a9] text-white' : 'bg-[#111111]/10 text-[#111111]'
        }`}
        aria-label="Included"
      >
        <Check className="w-3.5 h-3.5 stroke-[2.5]" />
      </span>
    );
  }
  if (value === 'partial') {
    return (
      <span className="text-[11px] font-semibold text-[#57534E]" aria-label="Partial">
        Partial
      </span>
    );
  }
  return (
    <span className="inline-flex text-[#B8B4AE]" aria-label="Not included">
      <Minus className="w-4 h-4" />
    </span>
  );
}

export function OwnershipPathSection({ onBookNow, onClaimFounder }: OwnershipPathSectionProps) {
  const { formatFromUsd } = useLocale();
  const [planId, setPlanId] = useState<(typeof PLANS)[number]['id']>('pod');
  const [months, setMonths] = useState<(typeof DURATION_OPTIONS)[number]>(24);
  const [workHours, setWorkHours] = useState<number>(6);
  const [roundUpUsd, setRoundUpUsd] = useState<boolean>(true);
  const [isFounder, setIsFounder] = useState<boolean>(true);

  const selectedPlan = PLANS.find((p) => p.id === planId) || PLANS[1];

  const calc = useMemo(() => {
    let stayCreditsUsd = 0;
    let escrowFromStaysUsd = 0;

    for (let m = 1; m <= months; m += 1) {
      const rate = m >= 12 ? 0.1 : m >= 4 ? 0.08 : 0.05;
      const monthRebate = selectedPlan.monthlyUsd * rate;
      // Half stays spendable for meals/passes/roaming; half routes to bank-held Ownership Escrow
      stayCreditsUsd += monthRebate * 0.5;
      escrowFromStaysUsd += monthRebate * 0.5;
    }

    // Verified Build-to-Belong hours: ~$2/hr value credited toward escrow + Freestay nights (1 night per 8 hrs)
    const totalWorkHours = workHours * months;
    const workEscrowUsd = totalWorkHours * 2;
    const freestayNights = Math.floor(totalWorkHours / 8);

    // Optional round-ups / family home-savings boost ($15/mo)
    const roundUpTotalUsd = roundUpUsd ? 15 * months : 0;

    // Route Founder perk: Year-1 1:1 match on stay-derived co-op credits (capped at $120/yr)
    const founderMatchUsd = isFounder ? Math.min(120, escrowFromStaysUsd * (Math.min(12, months) / months)) : 0;

    const totalEscrowUsd = escrowFromStaysUsd + workEscrowUsd + roundUpTotalUsd + founderMatchUsd;
    const starterHomeCreditTargetUsd = 1500;
    const stretchHomeTargetUsd = 3000;
    const homePct = Math.min(100, Math.round((totalEscrowUsd / starterHomeCreditTargetUsd) * 100));
    const stretchPct = Math.min(100, Math.round((totalEscrowUsd / stretchHomeTargetUsd) * 100));
    const currentTierRate = months >= 12 ? 10 : months >= 4 ? 8 : 5;

    return {
      stayCreditsUsd,
      escrowFromStaysUsd,
      workEscrowUsd,
      roundUpTotalUsd,
      founderMatchUsd,
      totalEscrowUsd,
      freestayNights,
      starterHomeCreditTargetUsd,
      stretchHomeTargetUsd,
      homePct,
      stretchPct,
      currentTierRate,
    };
  }, [selectedPlan, months, workHours, roundUpUsd, isFounder]);

  return (
    <section id="ownership-path" className="bg-[#F6F5F1] py-16 sm:py-24">
      <div className="max-w-[1720px] mx-auto px-5 sm:px-8 xl:px-12 space-y-16 sm:space-y-20">
        {/* Part 1: "Different, by design." Side-by-Side Comparison Matrix */}
        <div>
          <Reveal>
            <div className="border-t border-[#111111]/35 pt-4 mb-10 flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-[0.12em] text-[#201F1F]">
              <span className="inline-flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#111111]" aria-hidden="true" />
                Why residents choose Ollur
              </span>
              <span>Zero “coming soon” promises</span>
            </div>

            <div className="max-w-3xl mb-10">
              <h2 className="font-display text-3xl sm:text-[2.65rem] font-bold tracking-[-0.03em] text-[#111111] leading-[1.08]">
                Different, by design.
              </h2>
              <p className="mt-3 text-sm sm:text-base text-[#57534E] leading-relaxed">
                Hostels sell beds. Coworking spaces sell desks. Mortgages demand years of credit history. Ollur combines flexible stays with a regulated, crypto-free path toward real ownership.
              </p>
            </div>
          </Reveal>

          <Reveal delayMs={70}>
            <p className="md:hidden text-[11px] font-semibold text-[#57534E] mb-2">
              Swipe table sideways to compare all options →
            </p>
            <div className="overflow-x-auto rounded-2xl border border-[#D9D6D2] bg-white shadow-sm">
              <table className="w-full min-w-[720px] text-left text-sm border-collapse">
                <thead>
                  <tr className="border-b border-[#EFEEEA] text-[11px] font-bold uppercase tracking-[0.1em] text-[#57534E]">
                    <th className="py-4 px-5 w-[38%]">What matters to residents</th>
                    <th className="py-4 px-4 text-center bg-[#E9FFED] text-[#111111]">
                      Ollur
                    </th>
                    <th className="py-4 px-4 text-center">Hostel</th>
                    <th className="py-4 px-4 text-center">Rental</th>
                    <th className="py-4 px-4 text-center">Airbnb</th>
                    <th className="py-4 px-4 text-center">Mortgage</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFEEEA]">
                  {COMPARISON_ROWS.map((row) => (
                    <tr key={row.label} className="hover:bg-[#FAF9F6] transition-colors">
                      <td className="py-3.5 px-5">
                        <p className="font-semibold text-[#111111] text-[13px]">{row.label}</p>
                        {row.sub && (
                          <p className="text-[11px] text-[#57534E] mt-0.5">{row.sub}</p>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-center bg-[#E9FFED]/55">
                        <CellMark value={row.ollur} highlight />
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <CellMark value={row.hostel} />
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <CellMark value={row.rental} />
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <CellMark value={row.airbnb} />
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <CellMark value={row.mortgage} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Reveal>
        </div>

        {/* Part 2: Interactive Path-to-Ownership Calculator */}
        <Reveal delayMs={100}>
          <div className="rounded-3xl bg-[#111111] text-white p-6 sm:p-10 lg:p-12 shadow-xl">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              {/* Controls */}
              <div className="lg:col-span-6 space-y-6">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#B7FFBF]">
                    Rent-to-Earn™ Co-op Calculator
                  </p>
                  <h3 className="font-display text-2xl sm:text-4xl font-bold tracking-[-0.025em] leading-[1.1] mt-2">
                    Turn your stay into Dynamic Equity™ for your future home.
                  </h3>
                  <p className="mt-2.5 text-sm text-white/75 leading-relaxed">
                    Every on-time payment builds portable co-op savings that travel with you — redeemable after 3–5+ years toward your own future home down payment, starting from a {formatFromUsd(35)}/mo Micro-Pass.
                  </p>
                </div>

                {/* Plan choice */}
                <div className="space-y-2">
                  <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-white/60">
                    1. Choose your starting plan
                  </p>
                  <div className="grid grid-cols-2 gap-2.5">
                    {PLANS.map((plan) => {
                      const active = plan.id === planId;
                      return (
                        <button
                          key={plan.id}
                          type="button"
                          onClick={() => setPlanId(plan.id)}
                          className={`p-3.5 rounded-xl text-left border transition-all cursor-pointer ${
                            active
                              ? 'bg-white text-[#111111] border-white'
                              : 'bg-white/5 text-white border-white/15 hover:bg-white/10'
                          }`}
                        >
                          <p className="font-display text-sm font-bold">{plan.name}</p>
                          <p className={`text-xs font-semibold tabular-nums mt-0.5 ${active ? 'text-[#bb1e07]' : 'text-[#B7FFBF]'}`}>
                            {formatFromUsd(plan.monthlyUsd)}/mo
                          </p>
                          <p className={`text-[10px] mt-0.5 ${active ? 'text-[#57534E]' : 'text-white/60'}`}>
                            {plan.note}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Tenure */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.12em]">
                    <span className="text-white/60">2. Cumulative stay in network</span>
                    <span className="text-[#FFF000] tabular-nums">{months} months</span>
                  </div>
                  <div className="grid grid-cols-4 gap-2">
                    {DURATION_OPTIONS.map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => setMonths(m)}
                        className={`py-2 rounded-full text-xs font-bold tabular-nums border transition-colors cursor-pointer ${
                          months === m
                            ? 'bg-[#bb1e07] border-[#bb1e07] text-white'
                            : 'bg-white/5 border-white/15 text-white/80 hover:border-white/40'
                        }`}
                      >
                        {m} mo
                      </button>
                    ))}
                  </div>
                </div>

                {/* Build-to-Belong hours */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.12em]">
                    <label htmlFor="calc-hours" className="text-white/60">
                      3. Build-to-Belong hours / month
                    </label>
                    <span className="text-[#B7FFBF] tabular-nums">{workHours} hrs/mo</span>
                  </div>
                  <input
                    id="calc-hours"
                    type="range"
                    min={0}
                    max={20}
                    step={2}
                    value={workHours}
                    onChange={(e) => setWorkHours(Number(e.target.value))}
                    className="w-full accent-[#0aa3a9] cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-white/50 tabular-nums">
                    <span>0 hrs (just live)</span>
                    <span>10 hrs (contributor)</span>
                    <span>20 hrs (steward track)</span>
                  </div>
                </div>

                {/* Toggles */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                  <label className="flex items-center gap-2.5 rounded-xl bg-white/5 border border-white/12 px-3.5 py-2.5 text-xs cursor-pointer hover:bg-white/10 transition-colors">
                    <input
                      type="checkbox"
                      checked={roundUpUsd}
                      onChange={(e) => setRoundUpUsd(e.target.checked)}
                      className="accent-[#0aa3a9] w-4 h-4 rounded"
                    />
                    <span className="text-white/90">
                      Round-ups / home-savings boost ({formatFromUsd(15)}/mo)
                    </span>
                  </label>
                  <label className="flex items-center gap-2.5 rounded-xl bg-white/5 border border-white/12 px-3.5 py-2.5 text-xs cursor-pointer hover:bg-white/10 transition-colors">
                    <input
                      type="checkbox"
                      checked={isFounder}
                      onChange={(e) => setIsFounder(e.target.checked)}
                      className="accent-[#FFF000] w-4 h-4 rounded"
                    />
                    <span className="text-white/90">Route Founder 1:1 Yr-1 match</span>
                  </label>
                </div>
              </div>

              {/* Live Projection Summary Card */}
              <div className="lg:col-span-6">
                <div className="rounded-2xl bg-[#1A1A1A] border border-white/12 p-6 space-y-5">
                  <div className="flex items-center justify-between gap-2 pb-4 border-b border-white/10">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#B7FFBF]">
                        Projected Dynamic Equity™ Fund
                      </p>
                      <p className="font-display text-4xl sm:text-5xl font-extrabold text-white mt-1 tabular-nums">
                        {formatFromUsd(calc.totalEscrowUsd)}
                      </p>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-[#FFF000] text-[#111111] text-[11px] font-bold uppercase tracking-wider shrink-0">
                      {calc.currentTierRate}% tier
                    </span>
                  </div>

                  {/* Progress Bars toward Future Home Milestones */}
                  <div className="space-y-3.5">
                    <div>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="inline-flex items-center gap-1.5 text-white/90 font-semibold">
                          <Home className="w-3.5 h-3.5 text-[#0aa3a9]" />
                          Starter Home Credit ({formatFromUsd(calc.starterHomeCreditTargetUsd)})
                        </span>
                        <span className="font-bold text-[#B7FFBF] tabular-nums">
                          {calc.homePct}%
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                        <div
                          className="h-full bg-[#B7FFBF] rounded-full transition-all duration-500"
                          style={{ width: `${calc.homePct}%` }}
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="inline-flex items-center gap-1.5 text-white/90 font-semibold">
                          <TrendingUp className="w-3.5 h-3.5 text-[#FFF000]" />
                          Down-Payment Milestone ({formatFromUsd(calc.stretchHomeTargetUsd)})
                        </span>
                        <span className="font-bold text-[#FFF000] tabular-nums">
                          {calc.stretchPct}%
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                        <div
                          className="h-full bg-[#FFF000] rounded-full transition-all duration-500"
                          style={{ width: `${calc.stretchPct}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Breakdown Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                    <div className="rounded-xl bg-white/5 border border-white/10 p-3.5">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-white/55">
                        Spendable Credits
                      </p>
                      <p className="font-display text-lg font-bold text-white mt-0.5 tabular-nums">
                        {formatFromUsd(calc.stayCreditsUsd)}
                      </p>
                      <p className="text-[10px] text-white/50 mt-0.5">Meals, passes &amp; travel</p>
                    </div>
                    <div className="rounded-xl bg-white/5 border border-white/10 p-3.5">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-white/55">
                        Freestay Nights
                      </p>
                      <p className="font-display text-lg font-bold text-[#B7FFBF] mt-0.5 tabular-nums">
                        {calc.freestayNights} night{calc.freestayNights === 1 ? '' : 's'}
                      </p>
                      <p className="text-[10px] text-white/50 mt-0.5">Roam any global outpost</p>
                    </div>
                    <div className="rounded-xl bg-white/5 border border-white/10 p-3.5">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-white/55">
                        Credit Streak
                      </p>
                      <p className="font-display text-lg font-bold text-[#0aa3a9] mt-0.5 tabular-nums">
                        {months} mo
                      </p>
                      <p className="text-[10px] text-white/50 mt-0.5">Bank-exportable history</p>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col sm:flex-row gap-2.5 pt-2">
                    <button
                      type="button"
                      onClick={onBookNow}
                      className="flex-1 py-3 px-5 rounded-full bg-[#FFF000] hover:bg-[#e5d800] text-[#111111] text-xs font-bold uppercase tracking-[0.06em] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                    >
                      Start building equity
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={onClaimFounder}
                      className="flex-1 py-3 px-5 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-bold uppercase tracking-[0.06em] border border-white/15 inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      Join Route Founders
                    </button>
                  </div>

                  <p className="text-[11px] text-white/55 flex items-start gap-2 pt-1 leading-relaxed">
                    <ShieldCheck className="w-4 h-4 text-[#0aa3a9] shrink-0 mt-0.5" />
                    <span>
                      Illustrative projection assuming consistent on-time stays and verified Build-to-Belong hours. Rent-to-Earn™ co-op credits are portable across cities — no crypto tokens and no messy fractional building co-ownership.
                    </span>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
