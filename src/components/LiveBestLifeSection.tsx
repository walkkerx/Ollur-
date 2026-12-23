import { CreditCard, KeyRound, Zap } from 'lucide-react';
import { ResilientImage } from './ResilientImage';
import { Reveal } from './Reveal';

const IMG_BASE = 'https://www.basecampstudent.com/wp-content/uploads';

const PASSPORT_CARDS = [
  {
    icon: CreditCard,
    title: 'Pay anywhere with one balance',
    copy: 'Load with MoMo, M-Pesa, bank transfer or Apple Pay. Spend anywhere Visa or Mastercard is accepted.',
    imageUrl: `${IMG_BASE}/2025/04/01-wifi.webp`,
  },
  {
    icon: KeyRound,
    title: 'Unlock doors — even offline',
    copy: 'Tap the same card on gates, pods and the work lounge. Works even when your phone battery dies.',
    imageUrl: `${IMG_BASE}/2025/04/07-security.webp`,
  },
  {
    icon: Zap,
    title: 'Earn 5% → 8% → 10% Stay Credits',
    copy: 'Every stay and swipe returns credits off your next month, meals, micro-passes, or Route travel.',
    imageUrl: `${IMG_BASE}/2025/04/10-social-areas.webp`,
  },
];

export function LiveBestLifeSection() {
  return (
    <section id="passport-card" className="bg-[#0aa3a9] text-[#111111] py-16 sm:py-24">
      <div className="max-w-[1720px] mx-auto px-5 sm:px-8 xl:px-12">
        <Reveal>
          <div className="border-t border-[#111111]/30 pt-4 mb-10 flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.12em]">
            <span className="w-1.5 h-1.5 rounded-full bg-[#111111]" aria-hidden="true" />
            <span>The Ollur Passport Card</span>
          </div>

          <h2 className="font-display text-3xl sm:text-[2.65rem] font-bold tracking-[-0.03em] text-[#111111] max-w-2xl">
            Live your best builder life with one card
          </h2>
          <p className="mt-3 text-base text-[#111111]/85 max-w-xl">
            A co-branded Visa/Mastercard that is also your room key. Funded by local rails, settled in local currency — no smartphone required.
          </p>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
          {PASSPORT_CARDS.map((item, idx) => {
            const Icon = item.icon;
            return (
              <Reveal key={item.title} delayMs={idx * 70}>
                <article className="space-y-3">
                  <div className="relative rounded-2xl overflow-hidden aspect-[4/3] bg-black/10 shadow-md">
                    <ResilientImage
                      src={item.imageUrl}
                      alt={item.title}
                      className="w-full h-full object-cover hover:scale-[1.04] transition-transform duration-500"
                    />
                    <span className="absolute top-3 left-3 w-9 h-9 rounded-full bg-white text-[#0aa3a9] flex items-center justify-center shadow">
                      <Icon className="w-4 h-4" />
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#111111] leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#111111]/80 leading-relaxed">{item.copy}</p>
                </article>
              </Reveal>
            );
          })}
        </div>

        {/* Simple 3-tier Stay Credits bar matching blueprint restraint */}
        <Reveal delayMs={180}>
          <div className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { rate: '5%', label: 'Months 1–3', note: 'of every stay and swipe returns as credits' },
              { rate: '8%', label: 'Months 4–11', note: 'credits grow as you stay longer' },
              { rate: '10%', label: 'Month 12+', note: 'the maximum rate across every outpost' },
            ].map((tier) => (
              <div key={tier.label} className="rounded-xl bg-white/95 p-5 flex items-baseline gap-4">
                <span className="font-display text-3xl sm:text-4xl font-extrabold text-[#111111] tabular-nums shrink-0">
                  {tier.rate}
                </span>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-[#0aa3a9]">
                    {tier.label}
                  </p>
                  <p className="text-xs text-[#57534E] mt-0.5">{tier.note}</p>
                </div>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
