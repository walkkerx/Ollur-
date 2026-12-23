import { ArrowUpRight } from 'lucide-react';
import { CORRIDOR_META, STUDENT_PROPERTIES } from '../data/properties';
import type { Property } from '../types';
import { Reveal } from './Reveal';

interface FooterProps {
  onSelectProperty: (property: Property) => void;
  onNavigateAbout: () => void;
  onNavigateHome: (scrollTarget?: string) => void;
  onOpenBooking: () => void;
  onOpenContact: () => void;
  onOpenPortal: () => void;
  onOpenPolicy: (policy: 'privacy' | 'terms' | 'cookies') => void;
}

export function Footer({
  onSelectProperty,
  onNavigateAbout,
  onNavigateHome,
  onOpenBooking,
  onOpenContact,
  onOpenPortal,
  onOpenPolicy,
}: FooterProps) {
  const linkClass =
    'inline-block hover:text-[#111111] hover:translate-x-1 transition-all duration-200 cursor-pointer text-left';

  return (
    <footer className="bg-[#C8C5C0] text-[#3F3C39] pt-14 pb-8 overflow-x-clip">
      <div className="max-w-[1720px] mx-auto px-5 sm:px-8 xl:px-12">
        <Reveal y={14}>
          <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#4A4744] mb-8">
            © Ollur Network
          </p>
        </Reveal>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pb-16 border-b border-black/10">
          {/* Left: Giant Start your journey today. — exact Basecamp footer */}
          <div className="lg:col-span-5">
            <Reveal delayMs={60} y={24}>
              <h2 className="font-display text-4xl sm:text-[3.5rem] font-bold text-white leading-[1.06] tracking-tight max-w-sm">
                Start your journey today.
              </h2>
              <button
                type="button"
                aria-label="Book your stay now"
                onClick={onOpenBooking}
                className="group mt-7 w-13 h-13 rounded-full bg-[#e34b2a] text-white hover:bg-[#bb1e07] hover:scale-105 hover:shadow-lg transition-all duration-300 ease-out flex items-center justify-center cursor-pointer"
              >
                <ArrowUpRight className="w-5 h-5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </button>
              <p className="mt-6 text-xs text-white/90">
                Tours Mon–Sat at 10am &amp; 4pm · hello@ollur.network
              </p>
            </Reveal>
          </div>

          {/* Right: Directory & 6 Corridors */}
          <div className="lg:col-span-7 space-y-10 text-sm">
            <Reveal delayMs={140} y={20}>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
                <div className="space-y-2 text-white/95 font-medium">
                  <button type="button" onClick={onOpenPortal} className={linkClass}>
                    My Ollur
                  </button>
                  <br />
                  <button type="button" onClick={onOpenBooking} className={linkClass}>
                    Book Now
                  </button>
                </div>
                <div className="space-y-2 text-white/95 font-medium">
                  <button type="button" onClick={() => onNavigateHome('reviews')} className={linkClass}>
                    Reviews
                  </button>
                  <br />
                  <button type="button" onClick={() => onNavigateHome('faqs')} className={linkClass}>
                    Help &amp; FAQs
                  </button>
                  <br />
                  <button type="button" onClick={onOpenContact} className={linkClass}>
                    Contact
                  </button>
                </div>
                <div className="space-y-2 text-white/95 font-medium">
                  <button type="button" onClick={onNavigateAbout} className={linkClass}>
                    About Us
                  </button>
                  <br />
                  <button type="button" onClick={() => onNavigateHome('passport-card')} className={linkClass}>
                    Passport Card
                  </button>
                </div>
              </div>
            </Reveal>

            <Reveal delayMs={220} y={20}>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-6 gap-y-6">
                {CORRIDOR_META.map((corridor) => {
                  const hubs = STUDENT_PROPERTIES.filter((p) => p.country === corridor.id);
                  return (
                    <div key={corridor.id}>
                      <h3 className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#4A4744] mb-2.5">
                        {corridor.id}
                      </h3>
                      <ul className="space-y-1.5 text-white/95 font-medium">
                        {hubs.map((p) => (
                          <li key={p.code}>
                            <button
                              type="button"
                              onClick={() => onSelectProperty(p)}
                              className={linkClass}
                            >
                              {p.name}
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  );
                })}
              </div>
            </Reveal>
          </div>
        </div>

        <Reveal delayMs={280} y={10}>
          <div className="pt-6 flex flex-wrap items-center justify-start sm:justify-end gap-x-6 gap-y-3 text-[10px] font-medium text-[#4A4744]">
            <button type="button" onClick={() => onOpenPolicy('terms')} className="hover:text-[#111111] transition-colors cursor-pointer">
              Terms &amp; House Rules
            </button>
            <button type="button" onClick={() => onOpenPolicy('privacy')} className="hover:text-[#111111] transition-colors cursor-pointer">
              Privacy Policy
            </button>
            <button type="button" onClick={() => onOpenPolicy('cookies')} className="hover:text-[#111111] transition-colors cursor-pointer">
              Cookie Policy
            </button>
          </div>
        </Reveal>
      </div>
    </footer>
  );
}
