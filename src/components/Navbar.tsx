import { useEffect, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import { ChevronDown, Mail, Menu, Phone, X } from 'lucide-react';
import { HOTEL_PROPERTIES, STUDENT_PROPERTIES } from '../data/properties';
import type { Property } from '../types';
import { BuildingSketch } from './BuildingSketch';

interface NavbarProps {
  user: User | null;
  activePage: 'home' | 'about';
  contactInfo?: { phone: string; email: string } | null;
  onNavigate: (page: 'home' | 'about', scrollTarget?: string) => void;
  onOpenBooking: () => void;
  onOpenPortal: () => void;
  onOpenContact: () => void;
  onSelectProperty: (property: Property) => void;
}

const LANGUAGES = ['ENG', 'PL', 'DE', 'DA', 'ES'] as const;

type CountryKey = 'Denmark' | 'Sweden' | 'Poland' | 'Germany';

function CountryFlag({ country }: { country: CountryKey }) {
  if (country === 'Denmark') {
    return (
      <svg
        viewBox="0 0 28 20"
        className="w-6 h-[17px] rounded-[2px] shadow-[0_0_0_1px_rgba(0,0,0,0.08)] shrink-0"
        aria-hidden="true"
      >
        <rect width="28" height="20" fill="#C60C30" />
        <rect x="8" width="3.5" height="20" fill="#FFFFFF" />
        <rect y="8.25" width="28" height="3.5" fill="#FFFFFF" />
      </svg>
    );
  }
  if (country === 'Sweden') {
    return (
      <svg
        viewBox="0 0 28 20"
        className="w-6 h-[17px] rounded-[2px] shadow-[0_0_0_1px_rgba(0,0,0,0.08)] shrink-0"
        aria-hidden="true"
      >
        <rect width="28" height="20" fill="#006AA7" />
        <rect x="8" width="3.5" height="20" fill="#FECC00" />
        <rect y="8.25" width="28" height="3.5" fill="#FECC00" />
      </svg>
    );
  }
  if (country === 'Poland') {
    return (
      <svg
        viewBox="0 0 28 20"
        className="w-6 h-[17px] rounded-[2px] shadow-[0_0_0_1px_rgba(0,0,0,0.08)] shrink-0"
        aria-hidden="true"
      >
        <rect width="28" height="10" fill="#FFFFFF" />
        <rect y="10" width="28" height="10" fill="#DC143C" />
      </svg>
    );
  }
  return (
    <svg
      viewBox="0 0 28 20"
      className="w-6 h-[17px] rounded-[2px] shadow-[0_0_0_1px_rgba(0,0,0,0.08)] shrink-0"
      aria-hidden="true"
    >
      <rect width="28" height="6.67" fill="#000000" />
      <rect y="6.67" width="28" height="6.67" fill="#DD0000" />
      <rect y="13.34" width="28" height="6.66" fill="#FFCE00" />
    </svg>
  );
}

function LanguageFlag({ code }: { code: (typeof LANGUAGES)[number] }) {
  if (code === 'PL') {
    return (
      <svg
        viewBox="0 0 28 20"
        className="w-[18px] h-[13px] rounded-[1px] shadow-[0_0_0_1px_rgba(0,0,0,0.1)] shrink-0"
        aria-hidden="true"
      >
        <rect width="28" height="10" fill="#FFFFFF" />
        <rect y="10" width="28" height="10" fill="#DC143C" />
      </svg>
    );
  }
  if (code === 'DE') {
    return (
      <svg
        viewBox="0 0 28 20"
        className="w-[18px] h-[13px] rounded-[1px] shadow-[0_0_0_1px_rgba(0,0,0,0.1)] shrink-0"
        aria-hidden="true"
      >
        <rect width="28" height="6.67" fill="#000000" />
        <rect y="6.67" width="28" height="6.67" fill="#DD0000" />
        <rect y="13.34" width="28" height="6.66" fill="#FFCE00" />
      </svg>
    );
  }
  if (code === 'DA') {
    return (
      <svg
        viewBox="0 0 28 20"
        className="w-[18px] h-[13px] rounded-[1px] shadow-[0_0_0_1px_rgba(0,0,0,0.1)] shrink-0"
        aria-hidden="true"
      >
        <rect width="28" height="20" fill="#C60C30" />
        <rect x="8" width="3.5" height="20" fill="#FFFFFF" />
        <rect y="8.25" width="28" height="3.5" fill="#FFFFFF" />
      </svg>
    );
  }
  if (code === 'ES') {
    return (
      <svg
        viewBox="0 0 28 20"
        className="w-[18px] h-[13px] rounded-[1px] shadow-[0_0_0_1px_rgba(0,0,0,0.1)] shrink-0"
        aria-hidden="true"
      >
        <rect width="28" height="20" fill="#AA151B" />
        <rect y="5" width="28" height="10" fill="#F1BF00" />
      </svg>
    );
  }
  // ENG — UK Union Jack
  return (
    <svg
      viewBox="0 0 28 20"
      className="w-[18px] h-[13px] rounded-[1px] shadow-[0_0_0_1px_rgba(0,0,0,0.1)] shrink-0"
      aria-hidden="true"
    >
      <rect width="28" height="20" fill="#012169" />
      <path d="M0 0 L28 20 M28 0 L0 20" stroke="#FFFFFF" strokeWidth="4" />
      <path d="M0 0 L28 20 M28 0 L0 20" stroke="#C8102E" strokeWidth="2" />
      <rect x="11.5" width="5" height="20" fill="#FFFFFF" />
      <rect y="7.5" width="28" height="5" fill="#FFFFFF" />
      <rect x="12.5" width="3" height="20" fill="#C8102E" />
      <rect y="8.5" width="28" height="3" fill="#C8102E" />
    </svg>
  );
}

function BasecampLogo() {
  return (
    <svg
      viewBox="0 0 180 62"
      className="w-[126px] sm:w-[152px] lg:w-[162px] h-auto block"
      role="img"
      aria-label="Basecamp by Xior"
    >
      {/* Top wordmark: BASECAMP with stylized crossbar-free geometric A accents */}
      <text
        x="0"
        y="24"
        fill="#111111"
        fontFamily="Inter, system-ui, sans-serif"
        fontWeight="700"
        fontSize="27"
        letterSpacing="1.6"
      >
        BΛSECΛMP
      </text>
      {/* Signature crisp horizontal rule */}
      <line x1="0" y1="30.5" x2="177" y2="30.5" stroke="#111111" strokeWidth="1.4" />
      {/* Subtle right-offset "by" */}
      <text
        x="40"
        y="46"
        fill="#111111"
        fontFamily="Inter, system-ui, sans-serif"
        fontWeight="500"
        fontSize="13.5"
      >
        by
      </text>
      {/* Serif XIOR wordmark */}
      <text
        x="67"
        y="57"
        fill="#111111"
        fontFamily="Georgia, 'Times New Roman', serif"
        fontWeight="400"
        fontSize="31"
        letterSpacing="1.2"
      >
        XIOR
      </text>
      {/* Red signature crescent/accent bar right over the I of XIOR */}
      <path
        d="M101 36.2 C104.5 34.4, 108.5 34.4, 112 36.2"
        fill="none"
        stroke="#bb1e07"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

const COUNTRY_GROUPS: Array<{ country: CountryKey; twoColDesktop?: boolean }> = [
  { country: 'Denmark' },
  { country: 'Sweden' },
  { country: 'Poland', twoColDesktop: true },
  { country: 'Germany' },
];

export function Navbar({
  activePage,
  contactInfo,
  onNavigate,
  onOpenBooking,
  onOpenPortal,
  onOpenContact,
  onSelectProperty,
}: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileAccOpen, setMobileAccOpen] = useState(false);
  const [hotelMenuOpen, setHotelMenuOpen] = useState(false);
  const [accMenuOpen, setAccMenuOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [lang, setLang] = useState<(typeof LANGUAGES)[number]>('ENG');

  const headerRef = useRef<HTMLElement | null>(null);

  const closeAllMenus = () => {
    setHotelMenuOpen(false);
    setAccMenuOpen(false);
    setLangMenuOpen(false);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeAllMenus();
        setMenuOpen(false);
      }
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        closeAllMenus();
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <>
      {/* Dimmed backdrop behind hovering mega-menu */}
      <div
        aria-hidden="true"
        onClick={closeAllMenus}
        className={`hidden lg:block fixed inset-0 z-30 bg-black/20 backdrop-blur-[1px] transition-opacity duration-300 ${
          accMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      />

      <header ref={headerRef} className="sticky top-0 z-40 bg-white/98 backdrop-blur-sm border-b border-black/[0.05]">
        <div className="max-w-[1720px] mx-auto px-5 sm:px-8 lg:px-10">
          {/* Desktop unified header: logo vertically centered on left, utility + nav stacked on right */}
          <div className="py-3 lg:py-4 flex items-center justify-between gap-6">
            {/* Brand Logo */}
            <button
              type="button"
              onClick={() => {
                closeAllMenus();
                setMenuOpen(false);
                onNavigate('home');
              }}
              className="shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#bb1e07] rounded cursor-pointer text-left py-0.5"
            >
              <BasecampLogo />
            </button>

            {/* Right Stack (Desktop) */}
            <div className="hidden lg:flex flex-col items-end gap-2.5">
              {/* Top Utility Strip */}
              <div className="flex items-center justify-end gap-7 text-[13px] font-medium text-[#201F1F]">
                {/* Hotel dropdown */}
                <div className="relative">
                  <button
                    type="button"
                    aria-expanded={hotelMenuOpen}
                    onClick={() => {
                      setHotelMenuOpen((v) => !v);
                      setAccMenuOpen(false);
                      setLangMenuOpen(false);
                    }}
                    className="inline-flex items-center gap-1 hover:text-[#bb1e07] transition-colors cursor-pointer"
                  >
                    Hotel
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform duration-200 ${hotelMenuOpen ? 'rotate-180' : ''}`}
                    />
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
                  className="hover:text-[#bb1e07] transition-colors cursor-pointer"
                >
                  My Basecamp
                </button>

                {/* Language selector */}
                <div className="relative">
                  <button
                    type="button"
                    aria-expanded={langMenuOpen}
                    onClick={() => {
                      setLangMenuOpen((v) => !v);
                      setHotelMenuOpen(false);
                      setAccMenuOpen(false);
                    }}
                    className="inline-flex items-center gap-2 hover:text-[#bb1e07] transition-colors cursor-pointer"
                  >
                    <LanguageFlag code={lang} />
                    <span>{lang}</span>
                    <ChevronDown
                      className={`w-3.5 h-3.5 transition-transform duration-200 ${langMenuOpen ? 'rotate-180' : ''}`}
                    />
                  </button>
                  {langMenuOpen && (
                    <div className="absolute right-0 mt-1.5 w-28 rounded-lg bg-white border border-[#D9D6D2] shadow-lg py-1.5 z-50">
                      {LANGUAGES.map((code) => (
                        <button
                          key={code}
                          type="button"
                          onClick={() => {
                            setLang(code);
                            setLangMenuOpen(false);
                          }}
                          className={`w-full flex items-center gap-2 px-3 py-1.5 text-xs hover:bg-[#F6F5F1] cursor-pointer ${
                            lang === code ? 'font-bold text-[#bb1e07]' : 'text-[#201F1F]'
                          }`}
                        >
                          <LanguageFlag code={code} />
                          <span>{code}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Primary Nav Row */}
              <nav aria-label="Primary navigation" className="flex items-center gap-8 xl:gap-10">
                <button
                  type="button"
                  aria-expanded={accMenuOpen}
                  aria-controls="student-accommodation-mega-menu"
                  onClick={() => {
                    setAccMenuOpen((v) => !v);
                    setHotelMenuOpen(false);
                    setLangMenuOpen(false);
                  }}
                  className={`inline-flex items-center gap-1.5 text-[16px] xl:text-[17px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    accMenuOpen ? 'text-[#bb1e07]' : 'text-[#111111] hover:text-[#bb1e07]'
                  }`}
                >
                  Student Accommodation
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-300 ${
                      accMenuOpen ? 'rotate-180 text-[#bb1e07]' : ''
                    }`}
                  />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    closeAllMenus();
                    onNavigate('about');
                  }}
                  className={`text-[16px] xl:text-[17px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    activePage === 'about'
                      ? 'text-[#bb1e07]'
                      : 'text-[#111111] hover:text-[#bb1e07]'
                  }`}
                >
                  About
                </button>
                <button
                  type="button"
                  onClick={() => {
                    closeAllMenus();
                    onNavigate('home', 'faqs');
                  }}
                  className="text-[16px] xl:text-[17px] font-semibold text-[#111111] hover:text-[#bb1e07] transition-colors whitespace-nowrap cursor-pointer"
                >
                  FAQs
                </button>
                <button
                  type="button"
                  onClick={() => {
                    closeAllMenus();
                    onOpenContact();
                  }}
                  className="text-[16px] xl:text-[17px] font-semibold text-[#111111] hover:text-[#bb1e07] transition-colors whitespace-nowrap cursor-pointer"
                >
                  Contact
                </button>
                <button
                  type="button"
                  onClick={() => {
                    closeAllMenus();
                    onOpenBooking();
                  }}
                  className="inline-flex items-center justify-center px-8 py-3.5 rounded-full bg-[#bb1e07] hover:bg-[#941705] text-white text-[13px] font-bold uppercase tracking-[0.06em] transition-colors whitespace-nowrap cursor-pointer"
                >
                  Book Now
                </button>
              </nav>
            </div>

            {/* Mobile Controls */}
            <div className="flex lg:hidden items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenBooking();
                }}
                className="px-4 py-2.5 rounded-full bg-[#bb1e07] hover:bg-[#941705] text-white text-[11px] font-bold uppercase tracking-[0.06em] whitespace-nowrap cursor-pointer"
              >
                Book Now
              </button>
              <button
                type="button"
                aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((prev) => !prev)}
                className="p-2 rounded-lg text-[#201F1F] hover:bg-[#F6F5F1] cursor-pointer"
              >
                {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>

          {/* Location page contact strip inside header (matches live blueprint) */}
          {contactInfo && (
            <div className="hidden lg:flex items-center justify-end gap-7 pb-3 -mt-1 text-[13.5px] font-medium text-[#111111]">
              <a
                href={`tel:${contactInfo.phone.replace(/\s+/g, '')}`}
                className="inline-flex items-center gap-2 underline underline-offset-4 decoration-[#111111]/40 hover:text-[#bb1e07] transition-colors"
              >
                <Phone className="w-3.5 h-3.5" />
                {contactInfo.phone}
              </a>
              <a
                href={`mailto:${contactInfo.email}`}
                className="inline-flex items-center gap-2 underline underline-offset-4 decoration-[#111111]/40 hover:text-[#bb1e07] transition-colors"
              >
                <Mail className="w-3.5 h-3.5" />
                {contactInfo.email}
              </a>
            </div>
          )}
        </div>


        {/* Full-Width Slide-Down Mega-Menu (Desktop — hovering below header) */}
        <div
          id="student-accommodation-mega-menu"
          role="region"
          aria-label="Student Accommodation Locations"
          className={`hidden lg:grid absolute left-0 right-0 top-full z-50 transition-[grid-template-rows,opacity,transform] duration-300 ease-out origin-top ${
            accMenuOpen
              ? 'grid-rows-[1fr] opacity-100 translate-y-0 pointer-events-auto'
              : 'grid-rows-[0fr] opacity-0 -translate-y-2 pointer-events-none'
          }`}
        >
          <div className="overflow-hidden">
            <div className="bg-white border-t border-[#EFEEEA] shadow-[0_24px_48px_rgba(0,0,0,0.12)] max-h-[calc(100dvh-110px)] overflow-y-auto">
              <div className="max-w-[1720px] mx-auto px-5 sm:px-8 lg:px-10 py-8 lg:py-10">
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,2fr)_minmax(0,1fr)] gap-7 xl:gap-8 items-start">
                  {COUNTRY_GROUPS.map(({ country, twoColDesktop }) => {
                    const properties = STUDENT_PROPERTIES.filter((p) => p.country === country);
                    return (
                      <div key={country} className="min-w-0">
                        <div className="flex items-center gap-2.5 mb-3.5">
                          <CountryFlag country={country} />
                          <h3 className="font-display text-[22px] font-bold tracking-[-0.02em] text-[#111111] leading-none">
                            {country}
                          </h3>
                        </div>

                        <div
                          className={`grid gap-3 ${
                            twoColDesktop ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1'
                          }`}
                        >
                          {properties.map((prop) => (
                            <button
                              key={prop.code}
                              type="button"
                              onClick={() => {
                                closeAllMenus();
                                onSelectProperty(prop);
                              }}
                              className="group w-full min-h-[72px] rounded-xl bg-[#F0EFEA] hover:bg-[#B7FFBF]/50 border border-transparent hover:border-black/15 px-3.5 py-2.5 flex items-center gap-3.5 text-left transition-all duration-150 cursor-pointer"
                            >
                              <div className="w-[74px] h-[50px] shrink-0 flex items-end justify-center group-hover:scale-105 transition-transform duration-150">
                                <BuildingSketch code={prop.code} name={prop.name} />
                              </div>
                              <span className="font-display text-[13.5px] font-semibold text-[#111111] leading-snug">
                                {prop.name}
                              </span>
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Mobile / Tablet Slide-Down Navigation Drawer */}
        <div
          className={`lg:hidden grid transition-[grid-template-rows,opacity] duration-300 ease-out border-t border-[#EFEEEA] bg-white ${
            menuOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0 pointer-events-none'
          }`}
        >
          <div className="overflow-hidden">
            <div className="px-4 py-4 space-y-1 max-h-[calc(100dvh-64px)] overflow-y-auto">
              {/* Mobile Student Accommodation Accordion */}
              <button
                type="button"
                aria-expanded={mobileAccOpen}
                onClick={() => setMobileAccOpen((v) => !v)}
                className="w-full flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-semibold text-[#201F1F] hover:bg-[#F6F5F1] cursor-pointer"
              >
                <span>Student Accommodation</span>
                <ChevronDown
                  className={`w-4 h-4 transition-transform duration-200 ${
                    mobileAccOpen ? 'rotate-180 text-[#bb1e07]' : ''
                  }`}
                />
              </button>

              <div
                className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
                  mobileAccOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                }`}
              >
                <div className="overflow-hidden">
                  <div className="px-2 pt-1 pb-3 space-y-5">
                    {COUNTRY_GROUPS.map(({ country }) => {
                      const properties = STUDENT_PROPERTIES.filter((p) => p.country === country);
                      return (
                        <div key={country}>
                          <div className="flex items-center gap-2 mb-2 px-1">
                            <CountryFlag country={country} />
                            <h4 className="font-display text-sm font-bold text-[#111111]">
                              {country}
                            </h4>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {properties.map((prop) => (
                              <button
                                key={prop.code}
                                type="button"
                                onClick={() => {
                                  setMenuOpen(false);
                                  setMobileAccOpen(false);
                                  onSelectProperty(prop);
                                }}
                                className="w-full rounded-xl bg-[#F0EFEA] hover:bg-[#B7FFBF]/45 px-3 py-2 flex items-center gap-3 text-left transition-colors cursor-pointer"
                              >
                                <div className="w-14 h-9 shrink-0 flex items-end justify-center">
                                  <BuildingSketch code={prop.code} name={prop.name} />
                                </div>
                                <span className="font-display text-xs font-semibold text-[#111111] leading-snug">
                                  {prop.name}
                                </span>
                              </button>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onNavigate('about');
                }}
                className={`block w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold hover:bg-[#F6F5F1] cursor-pointer ${
                  activePage === 'about' ? 'text-[#bb1e07]' : 'text-[#201F1F]'
                }`}
              >
                About
              </button>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onNavigate('home', 'faqs');
                }}
                className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold text-[#201F1F] hover:bg-[#F6F5F1] cursor-pointer"
              >
                FAQs
              </button>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenContact();
                }}
                className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold text-[#201F1F] hover:bg-[#F6F5F1] cursor-pointer"
              >
                Contact
              </button>

              <div className="border-t border-[#EFEEEA] pt-3 mt-2 flex flex-wrap items-center justify-between gap-2 px-3">
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenPortal();
                  }}
                  className="text-sm font-semibold text-[#bb1e07] hover:underline cursor-pointer"
                >
                  My Basecamp
                </button>
                <div className="flex items-center gap-1.5">
                  {LANGUAGES.map((code) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => setLang(code)}
                      className={`px-2 py-1 rounded text-[11px] font-semibold cursor-pointer ${
                        lang === code
                          ? 'bg-[#111111] text-white'
                          : 'bg-[#F6F5F1] text-[#57534E]'
                      }`}
                    >
                      {code}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>
    </>
  );
}
