import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { FAQS, HOUSE_RULES, WHAT_TO_BRING } from '../data/properties';

const CATEGORIES = ['All', 'Booking', 'Living', 'Payments'] as const;

export function FaqSection({ onOpenContact }: { onOpenContact: () => void }) {
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('All');
  const [openId, setOpenId] = useState<string | null>(FAQS[0].id);

  const visible = FAQS.filter((f) => category === 'All' || f.category === category);

  return (
    <section id="faqs" className="py-16 sm:py-24 bg-[#EFEEEA] border-t border-[#D9D6D2]">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#bb1e07] mb-2">
            Common questions
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#201F1F]">
            Frequently asked questions
          </h2>
        </div>

        <div className="flex flex-wrap justify-center gap-2 mb-8">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer border ${
                category === cat
                  ? 'bg-[#201F1F] border-[#201F1F] text-white'
                  : 'bg-white border-[#D9D6D2] text-[#3F3C39] hover:border-[#201F1F]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="space-y-3">
          {visible.map((faq) => {
            const isOpen = openId === faq.id;
            return (
              <div key={faq.id} className="bg-white rounded-2xl border border-[#D9D6D2] overflow-hidden">
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenId(isOpen ? null : faq.id)}
                  className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 cursor-pointer hover:bg-[#F6F5F1]/60 transition-colors"
                >
                  <span className="font-display text-base font-bold text-[#201F1F]">
                    {faq.question}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-[#57534E] shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 pt-1 text-sm text-[#57534E] leading-relaxed border-t border-[#EFEEEA]">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Compact House Rules & What to Bring */}
        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div className="bg-white rounded-2xl border border-[#D9D6D2] p-5">
            <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-[#bb1e07] mb-3">
              House rules
            </h3>
            <ul className="space-y-2 text-sm text-[#3F3C39]">
              {HOUSE_RULES.map((r) => (
                <li key={r}>• {r}</li>
              ))}
            </ul>
          </div>
          <div className="bg-white rounded-2xl border border-[#D9D6D2] p-5">
            <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-[#077b80] mb-3">
              What to bring
            </h3>
            <ul className="space-y-2 text-sm text-[#3F3C39]">
              {WHAT_TO_BRING.map((item) => (
                <li key={item}>• {item}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 text-center">
          <p className="text-sm text-[#57534E]">
            Moving in from another city or want to book a tour?{' '}
            <button
              type="button"
              onClick={onOpenContact}
              className="font-semibold text-[#bb1e07] hover:underline cursor-pointer"
            >
              Send an inquiry to our house lead
            </button>
          </p>
        </div>
      </div>
    </section>
  );
}
