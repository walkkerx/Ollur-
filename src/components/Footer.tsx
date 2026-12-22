import { ArrowUpRight } from 'lucide-react';
import { STUDENT_PROPERTIES } from '../data/properties';
import type { Property } from '../types';

interface FooterProps {
  onSelectProperty: (property: Property) => void;
  onOpenBooking: () => void;
  onOpenContact: () => void;
  onOpenPortal: () => void;
  onOpenPolicy: (policy: 'privacy' | 'terms' | 'cookies') => void;
}

export function Footer({
  onSelectProperty,
  onOpenBooking,
  onOpenContact,
  onOpenPortal,
  onOpenPolicy,
}: FooterProps) {
  const poland = STUDENT_PROPERTIES.filter((p) => p.country === 'Poland');
  const germany = STUDENT_PROPERTIES.filter((p) => p.country === 'Germany');
  const denmark = STUDENT_PROPERTIES.filter((p) => p.country === 'Denmark');
  const sweden = STUDENT_PROPERTIES.filter((p) => p.country === 'Sweden');

  return (
    <footer className="bg-[#C8C5C0] text-[#3F3C39] pt-14 pb-8">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8">
        <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#57534E] mb-8">
          © Basecamp Student
        </p>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 pb-16 border-b border-black/10">
          {/* Left: Giant Start your journey today. */}
          <div className="lg:col-span-5">
            <h2 className="font-display text-4xl sm:text-5xl font-bold text-white leading-[1.08] tracking-tight max-w-xs">
              Start your journey today.
            </h2>
            <button
              type="button"
              aria-label="Book your stay now"
              onClick={onOpenBooking}
              className="mt-6 w-11 h-11 rounded-full bg-white text-[#201F1F] hover:bg-[#bb1e07] hover:text-white transition-colors flex items-center justify-center cursor-pointer"
            >
              <ArrowUpRight className="w-5 h-5" />
            </button>
          </div>

          {/* Right: 3-column directory */}
          <div className="lg:col-span-7 space-y-10 text-xs">
            {/* Top Row */}
            <div className="grid grid-cols-3 gap-6">
              <div className="space-y-2 text-white/95 font-medium">
                <button
                  type="button"
                  onClick={onOpenPortal}
                  className="block hover:text-[#111111] transition-colors cursor-pointer"
                >
                  My Account
                </button>
                <button
                  type="button"
                  onClick={onOpenBooking}
                  className="block hover:text-[#111111] transition-colors cursor-pointer"
                >
                  Book Now
                </button>
              </div>
              <div className="space-y-2 text-white/95 font-medium">
                <a href="#reviews" className="block hover:text-[#111111] transition-colors">
                  Blog
                </a>
                <a href="#faqs" className="block hover:text-[#111111] transition-colors">
                  Help
                </a>
                <button
                  type="button"
                  onClick={onOpenContact}
                  className="block hover:text-[#111111] transition-colors cursor-pointer"
                >
                  Contact
                </button>
              </div>
              <div className="space-y-2 text-white/95 font-medium">
                <a href="#impact" className="block hover:text-[#111111] transition-colors">
                  About Us
                </a>
                <a href="#included" className="block hover:text-[#111111] transition-colors">
                  Sustainability
                </a>
              </div>
            </div>

            {/* Bottom Row: Countries */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
              <div>
                <h3 className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#4A4744] mb-2.5">
                  Poland
                </h3>
                <ul className="space-y-1.5 text-white/95 font-medium">
                  {poland.map((p) => (
                    <li key={p.code}>
                      <button
                        type="button"
                        onClick={() => onSelectProperty(p)}
                        className="hover:text-[#111111] transition-colors cursor-pointer text-left"
                      >
                        {p.name}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#4A4744] mb-2.5">
                  Germany
                </h3>
                <ul className="space-y-1.5 text-white/95 font-medium">
                  {germany.map((p) => (
                    <li key={p.code}>
                      <button
                        type="button"
                        onClick={() => onSelectProperty(p)}
                        className="hover:text-[#111111] transition-colors cursor-pointer text-left"
                      >
                        {p.name}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#4A4744] mb-2.5">
                  Denmark
                </h3>
                <ul className="space-y-1.5 text-white/95 font-medium mb-4">
                  {denmark.map((p) => (
                    <li key={p.code}>
                      <button
                        type="button"
                        onClick={() => onSelectProperty(p)}
                        className="hover:text-[#111111] transition-colors cursor-pointer text-left"
                      >
                        {p.name}
                      </button>
                    </li>
                  ))}
                </ul>
                <h3 className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#4A4744] mb-2">
                  Sweden
                </h3>
                <ul className="space-y-1.5 text-white/95 font-medium">
                  {sweden.map((p) => (
                    <li key={p.code}>
                      <button
                        type="button"
                        onClick={() => onSelectProperty(p)}
                        className="hover:text-[#111111] transition-colors cursor-pointer text-left"
                      >
                        {p.name}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Policy Bar */}
        <div className="pt-6 flex flex-wrap items-center justify-end gap-6 text-[10px] font-medium text-[#4A4744]">
          <button type="button" onClick={() => onOpenPolicy('terms')} className="hover:text-[#111111] cursor-pointer">
            Impressum
          </button>
          <button type="button" onClick={() => onOpenPolicy('terms')} className="hover:text-[#111111] cursor-pointer">
            Terms &amp; Conditions
          </button>
          <button type="button" onClick={() => onOpenPolicy('privacy')} className="hover:text-[#111111] cursor-pointer">
            Privacy Policy
          </button>
          <button type="button" onClick={() => onOpenPolicy('cookies')} className="hover:text-[#111111] cursor-pointer">
            Cookie Policy
          </button>
          <button type="button" onClick={() => onOpenPolicy('privacy')} className="hover:text-[#111111] cursor-pointer">
            Xior Policies
          </button>
        </div>
      </div>
    </footer>
  );
}
