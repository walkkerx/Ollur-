import { useState } from 'react';
import type { User } from 'firebase/auth';
import { ChevronDown, Menu, X } from 'lucide-react';
import { HOTEL_PROPERTIES, STUDENT_PROPERTIES } from '../data/properties';
import type { Property } from '../types';

interface NavbarProps {
  user: User | null;
  onOpenBooking: () => void;
  onOpenPortal: () => void;
  onOpenContact: () => void;
  onSelectProperty: (property: Property) => void;
}

const LANGUAGES = ['ENG', 'PL', 'DE', 'DA', 'ES'] as const;

export function Navbar({
  user,
  onOpenBooking,
  onOpenPortal,
  onOpenContact,
  onSelectProperty,
}: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [hotelMenuOpen, setHotelMenuOpen] = useState(false);
  const [accMenuOpen, setAccMenuOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [lang, setLang] = useState<(typeof LANGUAGES)[number]>('ENG');

  const closeAllMenus = () => {
    setHotelMenuOpen(false);
    setAccMenuOpen(false);
    setLangMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-[#EFEEEA]">
      <div className="max-w-[1380px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top Utility Strip (desktop, matching screenshot) */}
        <div className="hidden lg:flex items-center justify-end gap-5 pt-2 pb-0.5 text-[11px] font-medium text-[#57534E]">
          {/* Hotel dropdown */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setHotelMenuOpen((v) => !v);
                setAccMenuOpen(false);
                setLangMenuOpen(false);
              }}
              className="inline-flex items-center gap-1 hover:text-[#201F1F] transition-colors cursor-pointer"
            >
              Hotel
              <ChevronDown className="w-3 h-3" />
            </button>
            {hotelMenuOpen && (
              <div className="absolute right-0 mt-1.5 w-44 rounded-lg bg-white border border-[#D9D6D2] shadow-lg py-1.5 z-50">
                {HOTEL_PROPERTIES.map((h) => (
                  <button
                    key={h.code}
                    type="button"
                    onClick={() => {
                      closeAllMenus();
                      onSelectProperty(h);
                    }}
                    className="w-full text-left px-3.5 py-1.5 text-xs text-[#201F1F] hover:bg-[#F6F5F1] cursor-pointer"
                  >
                    {h.name}
                  </button>
                ))}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              closeAllMenus();
              onOpenPortal();
            }}
            className="hover:text-[#201F1F] transition-colors cursor-pointer"
          >
            {user ? 'My Basecamp' : 'My Basecamp'}
          </button>

          {/* Language selector */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setLangMenuOpen((v) => !v);
                setHotelMenuOpen(false);
                setAccMenuOpen(false);
              }}
              className="inline-flex items-center gap-1.5 hover:text-[#201F1F] transition-colors cursor-pointer"
            >
              <span className="inline-block w-3.5 h-2.5 rounded-[1px] bg-[#012169] relative overflow-hidden" aria-hidden="true">
                <span className="absolute inset-x-0 top-1/2 -translate-y-1/2 h-[2px] bg-[#C8102E]" />
                <span className="absolute inset-y-0 left-1/2 -translate-x-1/2 w-[2px] bg-[#C8102E]" />
              </span>
              {lang}
              <ChevronDown className="w-3 h-3" />
            </button>
            {langMenuOpen && (
              <div className="absolute right-0 mt-1.5 w-24 rounded-lg bg-white border border-[#D9D6D2] shadow-lg py-1 z-50">
                {LANGUAGES.map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => {
                      setLang(code);
                      setLangMenuOpen(false);
                    }}
                    className={`w-full text-left px-3 py-1.5 text-xs hover:bg-[#F6F5F1] cursor-pointer ${
                      lang === code ? 'font-bold text-[#bb1e07]' : 'text-[#201F1F]'
                    }`}
                  >
                    {code}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Main Navigation Row */}
        <div className="h-[58px] flex items-center justify-between gap-4">
          {/* Stacked BASECAMP by XIOR Lockup */}
          <a
            href="#top"
            className="inline-flex flex-col leading-none shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#bb1e07] rounded"
          >
            <span className="font-display text-[17px] font-extrabold tracking-[0.06em] text-[#201F1F]">
              BASECAMP
            </span>
            <span className="text-[10px] font-medium tracking-[0.04em] text-[#57534E] flex items-center gap-0.5 -mt-0.5 pl-4">
              by{' '}
              <span className="font-display font-bold tracking-[0.08em] text-[#201F1F]">
                <span className="text-[#bb1e07]">X</span>IOR
              </span>
            </span>
          </a>

          {/* Desktop Links */}
          <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-6">
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setAccMenuOpen((v) => !v);
                  setHotelMenuOpen(false);
                  setLangMenuOpen(false);
                }}
                className="inline-flex items-center gap-1 text-[13px] font-medium text-[#201F1F] hover:text-[#bb1e07] transition-colors whitespace-nowrap cursor-pointer"
              >
                Student Accommodation
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
              {accMenuOpen && (
                <div className="absolute left-0 mt-2 w-60 rounded-xl bg-white border border-[#D9D6D2] shadow-xl py-2 z-50 grid grid-cols-1 max-h-80 overflow-y-auto">
                  {STUDENT_PROPERTIES.map((prop) => (
                    <button
                      key={prop.code}
                      type="button"
                      onClick={() => {
                        closeAllMenus();
                        onSelectProperty(prop);
                      }}
                      className="w-full text-left px-4 py-1.5 text-xs text-[#201F1F] hover:bg-[#B7FFBF]/40 flex items-center justify-between cursor-pointer"
                    >
                      <span className="font-medium">{prop.name}</span>
                      <span className="text-[10px] uppercase text-[#57534E]">{prop.country}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
            <a
              href="#impact"
              className="text-[13px] font-medium text-[#201F1F] hover:text-[#bb1e07] transition-colors whitespace-nowrap"
            >
              About
            </a>
            <a
              href="#faqs"
              className="text-[13px] font-medium text-[#201F1F] hover:text-[#bb1e07] transition-colors whitespace-nowrap"
            >
              FAQs
            </a>
            <button
              type="button"
              onClick={onOpenContact}
              className="text-[13px] font-medium text-[#201F1F] hover:text-[#bb1e07] transition-colors whitespace-nowrap cursor-pointer"
            >
              Contact
            </button>
            <button
              type="button"
              onClick={onOpenBooking}
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-md bg-[#111111] text-white text-[11px] font-bold uppercase tracking-[0.06em] hover:bg-[#bb1e07] transition-colors whitespace-nowrap cursor-pointer"
            >
              Book Now
            </button>
          </nav>

          {/* Mobile Controls */}
          <div className="flex lg:hidden items-center gap-2">
            <button
              type="button"
              onClick={onOpenBooking}
              className="px-4 py-2 rounded-md bg-[#111111] text-white text-[11px] font-bold uppercase tracking-[0.06em] cursor-pointer"
            >
              Book Now
            </button>
            <button
              type="button"
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              onClick={() => setMenuOpen((prev) => !prev)}
              className="p-2 rounded-lg text-[#201F1F] hover:bg-[#F6F5F1] cursor-pointer"
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div className="lg:hidden bg-white border-t border-[#EFEEEA] px-4 py-4 space-y-1">
          <a
            href="#locations"
            onClick={() => setMenuOpen(false)}
            className="block px-3 py-2 rounded-lg text-sm font-medium text-[#201F1F] hover:bg-[#F6F5F1]"
          >
            Student Accommodation
          </a>
          <a
            href="#impact"
            onClick={() => setMenuOpen(false)}
            className="block px-3 py-2 rounded-lg text-sm font-medium text-[#201F1F] hover:bg-[#F6F5F1]"
          >
            About
          </a>
          <a
            href="#faqs"
            onClick={() => setMenuOpen(false)}
            className="block px-3 py-2 rounded-lg text-sm font-medium text-[#201F1F] hover:bg-[#F6F5F1]"
          >
            FAQs
          </a>
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              onOpenContact();
            }}
            className="block w-full text-left px-3 py-2 rounded-lg text-sm font-medium text-[#201F1F] hover:bg-[#F6F5F1] cursor-pointer"
          >
            Contact
          </button>
          <button
            type="button"
            onClick={() => {
              setMenuOpen(false);
              onOpenPortal();
            }}
            className="block w-full text-left px-3 py-2 rounded-lg text-sm font-medium text-[#bb1e07] hover:bg-[#F6F5F1] cursor-pointer"
          >
            My Basecamp
          </button>
        </div>
      )}
    </header>
  );
}
