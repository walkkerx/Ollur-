import { useEffect, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import { ChevronDown, Mail, Menu, Phone, X } from 'lucide-react';
import { CORRIDOR_META, STUDENT_PROPERTIES } from '../data/properties';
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

const LANGUAGES = ['ENG', 'FR', 'SW', 'AR', 'PT'] as const;

export function OllurLogo({ light = false, size = 'md' }: { light?: boolean; size?: 'sm' | 'md' | 'lg' }) {
  const sizeClass =
    size === 'sm'
      ? 'text-[21px]'
      : size === 'lg'
      ? 'text-[32px]'
      : 'text-[24px] sm:text-[27px]';

  return (
    <span className="inline-flex flex-col leading-none select-none">
      <span
        className={`font-display font-extrabold tracking-[-0.04em] uppercase ${sizeClass} ${
          light ? 'text-white' : 'text-[#111111]'
        }`}
      >
        OLLUR
      </span>
      <span
        className={`text-[9px] font-semibold tracking-[0.14em] uppercase mt-0.5 ${
          light ? 'text-white/70' : 'text-[#57534E]'
        }`}
      >
        one campus
      </span>
    </span>
  );
}

export function Navbar({
  user,
  activePage,
  contactInfo,
  onNavigate,
  onOpenBooking,
  onOpenPortal,
  onOpenContact,
  onSelectProperty,
}: NavbarProps) {
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileCorridorsOpen, setMobileCorridorsOpen] = useState(true);
  const [stayMenuOpen, setStayMenuOpen] = useState(false);
  const [lang, setLang] = useState<(typeof LANGUAGES)[number]>('ENG');
  const [langOpen, setLangOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const navRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setMegaOpen(false);
        setLangOpen(false);
        setStayMenuOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMegaOpen(false);
        setLangOpen(false);
        setStayMenuOpen(false);
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onOutside);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onOutside);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const handleSelectHub = (prop: Property) => {
    setMegaOpen(false);
    setMobileMenuOpen(false);
    onSelectProperty(prop);
  };

  return (
    <header
      ref={navRef}
      className={`sticky top-0 z-40 bg-white transition-shadow duration-200 ${
        scrolled || megaOpen ? 'shadow-[0_4px_24px_rgba(0,0,0,0.06)]' : 'border-b border-[#EFEEEA]'
      }`}
    >
      {/* Top utility strip — exact Basecamp blueprint */}
      <div className="hidden lg:block max-w-[1720px] mx-auto px-8 xl:px-12 pt-2.5">
        <div className="flex items-center justify-end gap-5 text-[11px] font-medium text-[#3F3C39]">
          {contactInfo && (
            <>
              <a
                href={`tel:${contactInfo.phone.replace(/\s+/g, '')}`}
                className="inline-flex items-center gap-1.5 hover:text-[#bb1e07] transition-colors"
              >
                <Phone className="w-3 h-3" />
                {contactInfo.phone}
              </a>
              <a
                href={`mailto:${contactInfo.email}`}
                className="inline-flex items-center gap-1.5 hover:text-[#bb1e07] transition-colors"
              >
                <Mail className="w-3 h-3" />
                {contactInfo.email}
              </a>
              <span className="h-3 w-px bg-[#D9D6D2]" aria-hidden="true" />
            </>
          )}

          {/* Stay type dropdown ("Hotel ▾" slot) */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setStayMenuOpen((v) => !v);
                setLangOpen(false);
              }}
              className="inline-flex items-center gap-1 hover:text-[#bb1e07] transition-colors cursor-pointer"
            >
              Flex Night
              <ChevronDown className="w-3 h-3" />
            </button>
            {stayMenuOpen && (
              <div className="absolute right-0 mt-2 w-44 rounded-xl bg-white border border-[#D9D6D2] shadow-lg py-1.5 z-50 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setStayMenuOpen(false);
                    onNavigate('home', 'stay-types');
                  }}
                  className="w-full text-left px-3.5 py-2 hover:bg-[#F6F5F1] cursor-pointer"
                >
                  Builder Pod
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStayMenuOpen(false);
                    onNavigate('home', 'stay-types');
                  }}
                  className="w-full text-left px-3.5 py-2 hover:bg-[#F6F5F1] cursor-pointer"
                >
                  Micro-Pass ($0.80/day)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStayMenuOpen(false);
                    onNavigate('home', 'stay-types');
                  }}
                  className="w-full text-left px-3.5 py-2 hover:bg-[#F6F5F1] cursor-pointer"
                >
                  Flex Night
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onOpenPortal}
            className="hover:text-[#bb1e07] transition-colors cursor-pointer"
          >
            {user ? 'My Ollur' : 'My Ollur'}
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setLangOpen((v) => !v);
                setStayMenuOpen(false);
              }}
              className="inline-flex items-center gap-1 font-semibold hover:text-[#bb1e07] transition-colors cursor-pointer"
            >
              {lang}
              <ChevronDown className="w-3 h-3" />
            </button>
            {langOpen && (
              <div className="absolute right-0 mt-2 w-24 rounded-xl bg-white border border-[#D9D6D2] shadow-lg py-1 z-50 text-xs">
                {LANGUAGES.map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => {
                      setLang(code);
                      setLangOpen(false);
                    }}
                    className={`w-full text-left px-3 py-1.5 hover:bg-[#F6F5F1] cursor-pointer ${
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
      </div>

      {/* Main Navigation Row */}
      <div className="max-w-[1720px] mx-auto px-5 sm:px-8 xl:px-12 h-16 lg:h-[58px] flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => {
            setMegaOpen(false);
            onNavigate('home');
          }}
          className="cursor-pointer shrink-0"
          aria-label="Ollur home"
        >
          <OllurLogo />
        </button>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-7 text-[13px] font-semibold text-[#111111]">
          <button
            type="button"
            aria-expanded={megaOpen}
            onClick={() => setMegaOpen((v) => !v)}
            className={`inline-flex items-center gap-1 transition-colors cursor-pointer ${
              megaOpen ? 'text-[#bb1e07]' : 'hover:text-[#bb1e07]'
            }`}
          >
            Outposts
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform duration-200 ${
                megaOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          <button
            type="button"
            onClick={() => {
              setMegaOpen(false);
              onNavigate('about');
            }}
            className={`transition-colors cursor-pointer ${
              activePage === 'about' ? 'text-[#bb1e07]' : 'hover:text-[#bb1e07]'
            }`}
          >
            About
          </button>

          <button
            type="button"
            onClick={() => {
              setMegaOpen(false);
              onNavigate('home', 'faqs');
            }}
            className="hover:text-[#bb1e07] transition-colors cursor-pointer"
          >
            FAQs
          </button>

          <button
            type="button"
            onClick={() => {
              setMegaOpen(false);
              onOpenContact();
            }}
            className="hover:text-[#bb1e07] transition-colors cursor-pointer"
          >
            Contact
          </button>

          <button
            type="button"
            onClick={() => {
              setMegaOpen(false);
              onOpenBooking();
            }}
            className="px-6 py-2.5 rounded-full bg-[#bb1e07] hover:bg-[#941705] text-white text-[11px] font-bold uppercase tracking-[0.08em] transition-colors cursor-pointer"
          >
            Book Now
          </button>
        </nav>

        {/* Mobile Actions */}
        <div className="flex lg:hidden items-center gap-2">
          <button
            type="button"
            onClick={onOpenBooking}
            className="px-4 py-2 rounded-full bg-[#bb1e07] text-white text-[11px] font-bold uppercase tracking-[0.06em] cursor-pointer"
          >
            Book Now
          </button>
          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="p-2 rounded-lg text-[#111111] hover:bg-[#EFEEEA] cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Slide-down Mega Menu matching Basecamp blueprint */}
      <div
        className={`hidden lg:block absolute left-0 right-0 top-full bg-white border-t border-[#EFEEEA] shadow-[0_24px_48px_rgba(0,0,0,0.12)] transition-all duration-300 ease-out origin-top overflow-hidden ${
          megaOpen
            ? 'opacity-100 translate-y-0 pointer-events-auto max-h-[75vh]'
            : 'opacity-0 -translate-y-2 pointer-events-none max-h-0'
        }`}
      >
        <div className="max-w-[1720px] mx-auto px-8 xl:px-12 py-8 overflow-y-auto max-h-[72vh]">
          <div className="grid grid-cols-3 xl:grid-cols-6 gap-6">
            {CORRIDOR_META.map((corridor) => {
              const hubs = STUDENT_PROPERTIES.filter((p) => p.country === corridor.id);
              return (
                <div key={corridor.id} className="space-y-3">
                  <div className="flex items-center gap-2 pb-1">
                    <span
                      className="w-3 h-3 rounded-sm shrink-0"
                      style={{ backgroundColor: corridor.color }}
                    />
                    <h3 className="font-display text-sm font-bold text-[#111111] leading-tight">
                      {corridor.id === 'North Africa & Gateways' ? 'North Africa & Gateways' : corridor.id}
                    </h3>
                  </div>
                  <div className="space-y-2.5">
                    {hubs.map((prop) => (
                      <button
                        key={prop.code}
                        type="button"
                        onClick={() => handleSelectHub(prop)}
                        className="w-full flex items-center gap-3 p-2 rounded-lg bg-[#EFEEEA] hover:bg-[#B7FFBF]/60 transition-colors text-left cursor-pointer group"
                      >
                        <div className="w-12 h-10 shrink-0">
                          <BuildingSketch code={prop.code} name={prop.name} />
                        </div>
                        <span className="font-display text-xs font-bold text-[#111111] group-hover:text-[#bb1e07] leading-tight">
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

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white border-t border-[#EFEEEA] max-h-[82vh] overflow-y-auto px-5 py-5 space-y-4">
          <button
            type="button"
            onClick={() => setMobileCorridorsOpen((v) => !v)}
            className="w-full flex items-center justify-between text-base font-bold text-[#111111] cursor-pointer"
          >
            Outposts (6 corridors)
            <ChevronDown
              className={`w-4 h-4 transition-transform ${mobileCorridorsOpen ? 'rotate-180' : ''}`}
            />
          </button>
          {mobileCorridorsOpen && (
            <div className="space-y-4 pl-2">
              {CORRIDOR_META.map((corridor) => {
                const hubs = STUDENT_PROPERTIES.filter((p) => p.country === corridor.id);
                return (
                  <div key={corridor.id}>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#57534E] mb-1.5 flex items-center gap-1.5">
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: corridor.color }}
                      />
                      {corridor.id}
                    </p>
                    <div className="grid grid-cols-2 gap-1.5">
                      {hubs.map((p) => (
                        <button
                          key={p.code}
                          type="button"
                          onClick={() => handleSelectHub(p)}
                          className="text-left text-xs font-semibold px-2.5 py-2 rounded-lg bg-[#F6F5F1] text-[#111111] cursor-pointer"
                        >
                          {p.name}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="border-t border-[#EFEEEA] pt-4 flex flex-col gap-3 text-base font-semibold text-[#111111]">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onNavigate('about');
              }}
              className="text-left cursor-pointer"
            >
              About
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onNavigate('home', 'faqs');
              }}
              className="text-left cursor-pointer"
            >
              FAQs
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenContact();
              }}
              className="text-left cursor-pointer"
            >
              Book a Tour / Contact
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenPortal();
              }}
              className="text-left cursor-pointer text-[#bb1e07]"
            >
              My Ollur
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
