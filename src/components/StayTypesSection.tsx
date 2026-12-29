import { ArrowRight } from 'lucide-react';
import { OLLUR_MEDIA } from '../data/ollurMedia';
import { NETWORK_RATE_CARD } from '../data/properties';
import { useLocale } from '../contexts/LocaleContext';
import type { StayType } from '../types';
import { ResilientImage } from './ResilientImage';
import { Reveal } from './Reveal';

interface StayTypesSectionProps {
  onSelectStayType: (stayType: StayType) => void;
}

function convertUsdRange(range: string, formatFromUsd: (n: number) => string): string {
  const parts = range.replace(/\$/g, '').split('–').map((s) => Number(s.trim()));
  if (parts.length === 2 && parts.every((n) => Number.isFinite(n))) {
    return `${formatFromUsd(parts[0])}–${formatFromUsd(parts[1])}`;
  }
  return range;
}

export function StayTypesSection({ onSelectStayType }: StayTypesSectionProps) {
  const { currency, formatFromUsd, t } = useLocale();
  return (
    <section id="stay-types" className="bg-white py-12 sm:py-16">
      <div className="max-w-[1720px] mx-auto px-5 sm:px-8 xl:px-12">
        <Reveal>
          <div className="border-t border-[#111111]/40 pt-4 mb-6 flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-[0.12em] text-[#201F1F]">
            <span className="inline-flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#111111]" aria-hidden="true" />
              Stay types
            </span>
            <span>Find your space</span>
          </div>

          <h2 className="font-display text-3xl sm:text-[2.5rem] font-bold tracking-[-0.03em] text-[#111111] mb-8">
            {t('stays_title')}
          </h2>
        </Reveal>

        {/* Exact Basecamp asymmetric 3-column shape layout (rounded rect + 2 tall oval pills) */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          {/* Card 1: Large Rounded Rectangle — Builder Pod */}
          <Reveal className="md:col-span-6">
            <div className="space-y-4">
              <div className="rounded-3xl overflow-hidden aspect-[4/3] bg-[#EFEEEA]">
                <ResilientImage
                  src={OLLUR_MEDIA.builderPod}
                  alt="Ollur Builder Pod"
                  className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-500"
                />
              </div>
              <div className="space-y-2">
                <h3 className="font-display text-2xl font-bold text-[#111111]">
                  Builder Pod.{' '}
                  <span className="text-[#bb1e07] font-semibold text-lg tabular-nums">
                    from {formatFromUsd(40)}/{t('loc_mo')}
                  </span>
                </h3>
                <p className="text-sm text-[#57534E] leading-relaxed max-w-md">
                  Lockable pod with mattress, shelf, light and curtain — plus 24/7 work lounge desk, backup power, Starlink/fibre and canteen access. Weekly from {formatFromUsd(12)}.
                </p>
                <button
                  type="button"
                  onClick={() => onSelectStayType('student')}
                  className="mt-2 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#bb1e07] hover:bg-[#941705] text-white text-[11px] font-bold uppercase tracking-[0.08em] transition-colors cursor-pointer"
                >
                  {t('stays_book')}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </Reveal>

          {/* Card 2: Tall Pill Oval — Private En-suite */}
          <Reveal delayMs={70} className="md:col-span-3">
            <div className="space-y-4">
              <div className="rounded-full overflow-hidden aspect-[3/4.3] bg-[#EFEEEA]">
                <ResilientImage
                  src={OLLUR_MEDIA.privateEnsuite}
                  alt="Ollur Private En-suite"
                  className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-500"
                />
              </div>
              <div className="space-y-2">
                <h3 className="font-display text-2xl font-bold text-[#111111]">
                  Private En-suite.
                </h3>
                <p className="text-sm text-[#57534E] leading-relaxed">
                  Private room with bathroom, study desk &amp; wardrobe. From{' '}
                  <strong className="text-[#111111] tabular-nums">
                    {formatFromUsd(430)}/{t('loc_mo')}
                  </strong>{' '}
                  — all utilities included.
                </p>
                <button
                  type="button"
                  onClick={() => onSelectStayType('student')}
                  className="mt-2 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#bb1e07] hover:bg-[#941705] text-white text-[11px] font-bold uppercase tracking-[0.08em] transition-colors cursor-pointer"
                >
                  {t('stays_book')}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </Reveal>

          {/* Card 3: Tall Pill Oval — Micro-Pass & Flex Night */}
          <Reveal delayMs={140} className="md:col-span-3">
            <div className="space-y-4">
              <div className="rounded-full overflow-hidden aspect-[3/4.3] bg-[#EFEEEA]">
                <ResilientImage
                  src={OLLUR_MEDIA.workLounge}
                  alt="Ollur Micro-Pass desk and Flex Night"
                  className="w-full h-full object-cover hover:scale-[1.03] transition-transform duration-500"
                />
              </div>
              <div className="space-y-2">
                <h3 className="font-display text-2xl font-bold text-[#111111]">
                  Day Pass &amp; Flex Nights.
                </h3>
                <p className="text-sm text-[#57534E] leading-relaxed tabular-nums">
                  Desk, solar power &amp; Wi-Fi from{' '}
                  <strong className="text-[#111111]">
                    {formatFromUsd(2.5)}/{t('loc_day')}
                  </strong>{' '}
                  ({formatFromUsd(12)}/wk · {formatFromUsd(35)}/{t('loc_mo')}), or Flex Night pods from{' '}
                  <strong className="text-[#111111]">
                    {formatFromUsd(6)}/{t('loc_nt')}
                  </strong>
                  .
                </p>
                <button
                  type="button"
                  onClick={() => onSelectStayType('short-stay')}
                  className="mt-2 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#bb1e07] hover:bg-[#941705] text-white text-[11px] font-bold uppercase tracking-[0.08em] transition-colors cursor-pointer"
                >
                  {t('stays_book')}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </Reveal>
        </div>

        {/* Clean Resident Rate Card Table (compact, zero investor jargon) */}
        <Reveal delayMs={160}>
          <div id="rate-card" className="mt-12 pt-10 border-t border-[#EFEEEA]">
            <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#bb1e07]">
                  Standard Rates
                </p>
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#111111] mt-1">
                  {t('stays_rate_heading')}
                </h3>
              </div>
              <p className="text-xs text-[#57534E]">
                Showing approximate rates in <strong className="text-[#111111]">{currency}</strong>. Local-currency equivalents settled at check-in.
              </p>
            </div>
            <p className="md:hidden text-[11px] font-semibold text-[#57534E] mb-2">
              Swipe table sideways to view all tiers →
            </p>
            <div className="overflow-x-auto rounded-xl border border-[#D9D6D2]">
              <table className="w-full min-w-[600px] text-left text-sm">
                <thead className="bg-[#F6F5F1] text-[11px] font-bold uppercase tracking-[0.1em] text-[#57534E]">
                  <tr>
                    <th className="py-3.5 px-5">Plan</th>
                    <th className="py-3.5 px-5">Emerging Cities</th>
                    <th className="py-3.5 px-5">Major Cities</th>
                    <th className="py-3.5 px-5">Coastal &amp; Gateways</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFEEEA] bg-white">
                  {NETWORK_RATE_CARD.map((row) => (
                    <tr key={row.plan}>
                      <td className="py-3.5 px-5 font-bold text-[#111111]">
                        {row.plan}{' '}
                        <span className="font-normal text-xs text-[#57534E]">{row.unit}</span>
                      </td>
                      <td className="py-3.5 px-5 tabular-nums text-[#201F1F]">
                        {convertUsdRange(row.emerging, formatFromUsd)}
                      </td>
                      <td className="py-3.5 px-5 tabular-nums text-[#201F1F]">
                        {convertUsdRange(row.commercial, formatFromUsd)}
                      </td>
                      <td className="py-3.5 px-5 tabular-nums text-[#201F1F]">
                        {convertUsdRange(row.coastal, formatFromUsd)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
