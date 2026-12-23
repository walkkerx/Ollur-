import { AMENITIES } from '../data/properties';
import { ResilientImage } from './ResilientImage';
import { Reveal } from './Reveal';

interface FeaturesSectionProps {
  onBookNow: () => void;
}

const IMG_BASE = 'https://www.basecampstudent.com/wp-content/uploads';

const EXTRA_RESIDENT_FEATURES = [
  {
    id: 'passport',
    title: 'Ollur Passport Card',
    subtitle: 'One Visa/Mastercard that doubles as your NFC room key — no app needed',
    imageUrl: `${IMG_BASE}/2025/04/02-bathroom.webp`,
  },
  {
    id: 'credits',
    title: 'Stay Credits (5–10%)',
    subtitle: 'Earn credits on every stay and swipe — redeem for beds, meals and travel',
    imageUrl: `${IMG_BASE}/2025/04/05-gym.webp`,
  },
  {
    id: 'kitchen',
    title: 'Shared kitchen & canteen',
    subtitle: 'Cook your own food or grab canteen bowls and coffee from $0.80',
    imageUrl: `${IMG_BASE}/2025/04/03-kitchenette.webp`,
  },
  {
    id: 'security',
    title: '24/7 security & house lead',
    subtitle: 'A house lead lives on site with NFC access control and a night guard',
    imageUrl: `${IMG_BASE}/2025/04/07-security.webp`,
  },
  {
    id: 'flexible',
    title: 'Pay weekly or monthly',
    subtitle: 'No 3–6 months upfront rent — one month deposit refunded on 30 days’ notice',
    imageUrl: `${IMG_BASE}/2025/04/08-laundry.webp`,
  },
  {
    id: 'events',
    title: 'Cohorts & demo days',
    subtitle: 'Evening study groups, guest builders and quarterly Zanzibar sprints',
    imageUrl: `${IMG_BASE}/2025/04/12-community-spaces.webp`,
  },
];

export function FeaturesSection({ onBookNow }: FeaturesSectionProps) {
  const allItems = [...AMENITIES, ...EXTRA_RESIDENT_FEATURES];

  return (
    <section id="included" className="bg-white py-16 sm:py-24">
      <div className="max-w-[1720px] mx-auto px-5 sm:px-8 xl:px-12">
        <Reveal>
          <div className="border-t border-[#111111]/40 pt-4 mb-10 flex flex-wrap items-center gap-x-6 gap-y-1 text-[11px] font-bold uppercase tracking-[0.12em] text-[#201F1F]">
            <span className="inline-flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#111111]" aria-hidden="true" />
              What’s included in the rent
            </span>
          </div>

          <h2 className="font-display text-3xl sm:text-[2.65rem] font-bold tracking-[-0.03em] text-[#111111] mb-10">
            What’s included in one membership
          </h2>
        </Reveal>

        {/* Exact Basecamp 3-column rounded photo cards with teal numbered badges */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 sm:gap-6">
          {allItems.map((item, idx) => (
            <Reveal key={item.id} delayMs={(idx % 3) * 50}>
              <article className="bg-[#F6F5F1] rounded-xl overflow-hidden flex flex-col h-full group hover:shadow-[0_12px_28px_rgba(0,0,0,0.06)] transition-shadow">
                <div className="aspect-[16/10] w-full overflow-hidden bg-[#EFEEEA]">
                  <ResilientImage
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                  />
                </div>
                <div className="p-4 sm:p-5 flex items-start gap-3">
                  <span className="w-7 h-7 rounded-full bg-[#0aa3a9] text-white text-[11px] font-bold flex items-center justify-center shrink-0 tabular-nums mt-0.5">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-display text-base font-bold text-[#111111] leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-xs sm:text-[13px] text-[#57534E] mt-1 leading-relaxed">
                      {item.subtitle}
                    </p>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>

        <div className="mt-12 text-center">
          <button
            type="button"
            onClick={onBookNow}
            className="px-8 py-3.5 rounded-full bg-[#bb1e07] hover:bg-[#941705] text-white text-[11px] font-bold uppercase tracking-[0.08em] transition-colors cursor-pointer"
          >
            Book your room
          </button>
        </div>
      </div>
    </section>
  );
}
