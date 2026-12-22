import { MORE_THAN_WALLS_CARDS } from '../data/properties';
import { ResilientImage } from './ResilientImage';

export function LiveBestLifeSection() {
  return (
    <section className="bg-[#0aa3a9] py-16 sm:py-24">
      <div className="max-w-[1720px] mx-auto px-5 sm:px-8 lg:px-10">
        <div className="border-t border-black/30 pt-4 mb-8 flex items-center gap-2 text-[11px] sm:text-[12px] font-bold uppercase tracking-[0.12em] text-[#111111]">
          <span className="w-1.5 h-1.5 rounded-full bg-[#111111]" aria-hidden="true" />
          <span>More than just 4 walls</span>
        </div>

        <h2 className="font-display text-3xl sm:text-[2.85rem] font-bold tracking-tight text-[#111111] mb-12">
          Live your best <span className="text-white">student life</span>
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {MORE_THAN_WALLS_CARDS.map((card) => (
            <figure key={card.title} className="flex flex-col">
              <div className="aspect-[16/9] rounded-xl overflow-hidden bg-black/10 mb-3">
                <ResilientImage
                  src={card.imageUrl}
                  alt={card.title}
                  fallbackGradient="from-[#077b80] to-[#111111]"
                  className="w-full h-full object-cover"
                />
              </div>
              <figcaption className="font-display text-base sm:text-lg font-bold text-[#111111] leading-snug">
                {card.title}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
