import { useEffect, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import { ChevronDown, Globe, Mail, Menu, Phone, User as UserIcon, X } from 'lucide-react';
import { CORRIDOR_META, STUDENT_PROPERTIES } from '../data/properties';
import { SELECTABLE_CURRENCIES, UI_LANGUAGES, useLocale } from '../contexts/LocaleContext';
import type { Property } from '../types';
import { BuildingSketch } from './BuildingSketch';

interface NavbarProps {
  user: User | null;
  activePage: 'home' | 'about' | 'list-property' | 'communities' | 'become-member';
  contactInfo?: { phone: string; email: string } | null;
  onNavigate: (
    page: 'home' | 'about' | 'list-property' | 'communities' | 'become-member',
    scrollTarget?: string
  ) => void;
  onOpenBooking: () => void;
  onOpenPortal: () => void;
  onOpenContact: () => void;
  onSelectProperty: (property: Property) => void;
}

export function OllurLogo({ light = false, size = 'md' }: { light?: boolean; size?: 'sm' | 'md' | 'lg' }) {
  const heightClass =
    size === 'sm' ? 'h-6' : size === 'lg' ? 'h-9' : 'h-7 sm:h-8';
  const fill = light ? '#FFFFFF' : '#111111';

  return (
    <span className="inline-flex items-center select-none" aria-label="ollur">
      <svg
        viewBox="0 0 124 38"
        className={`${heightClass} w-auto block`}
        role="img"
        aria-label="ollur"
      >
        {/* Bold lowercase rounded geometric 'ollur' matching the Ollur Resident Deck */}
        <path
          fill={fill}
          fillRule="evenodd"
          d="M15.2 9.4C8.1 9.4 2.6 14.7 2.6 22.1C2.6 29.5 8.1 34.8 15.2 34.8C22.3 34.8 27.8 29.5 27.8 22.1C27.8 14.7 22.3 9.4 15.2 9.4ZM15.2 15.1C11.5 15.1 9.0 18.0 9.0 22.1C9.0 26.2 11.5 29.1 15.2 29.1C18.9 29.1 21.4 26.2 21.4 22.1C21.4 18.0 18.9 15.1 15.2 15.1Z"
        />
        <rect x="33.2" y="2.8" width="6.2" height="31.4" rx="3.1" fill={fill} />
        <rect x="44.8" y="2.8" width="6.2" height="31.4" rx="3.1" fill={fill} />
        <path
          fill={fill}
          d="M57.6 10.2C59.3 10.2 60.7 11.6 60.7 13.3V22.4C60.7 26.7 63.0 29.0 66.8 29.0C70.6 29.0 72.9 26.7 72.9 22.4V13.3C72.9 11.6 74.3 10.2 76.0 10.2C77.7 10.2 79.1 11.6 79.1 13.3V31.1C79.1 32.8 77.7 34.2 76.0 34.2C74.5 34.2 73.2 33.1 73.0 31.6C71.3 33.6 68.7 34.8 65.6 34.8C59.4 34.8 54.5 30.1 54.5 23.1V13.3C54.5 11.6 55.9 10.2 57.6 10.2Z"
        />
        <path
          fill={fill}
          d="M88.6 10.2C90.2 10.2 91.5 11.4 91.7 13.0C93.2 10.7 95.8 9.6 98.8 9.6C100.5 9.6 101.9 10.9 101.9 12.6C101.9 14.3 100.5 15.6 98.8 15.6C94.6 15.6 91.7 17.8 91.7 22.8V31.1C91.7 32.8 90.3 34.2 88.6 34.2C86.9 34.2 85.5 32.8 85.5 31.1V13.3C85.5 11.6 86.9 10.2 88.6 10.2Z"
        />
        <circle cx="111.5" cy="29.8" r="4.4" fill="#EC1F6B" />
      </svg>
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
  const { lang, setLang, currency, setCurrency, formatFromUsd, t } = useLocale();
  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileCorridorsOpen, setMobileCorridorsOpen] = useState(true);
  const [stayMenuOpen, setStayMenuOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [currOpen, setCurrOpen] = useState(false);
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
        setCurrOpen(false);
        setStayMenuOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMegaOpen(false);
        setLangOpen(false);
        setCurrOpen(false);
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
                setCurrOpen(false);
              }}
              className="inline-flex items-center gap-1 hover:text-[#bb1e07] transition-colors cursor-pointer"
            >
              {t('nav_flex')}
              <ChevronDown className="w-3 h-3" />
            </button>
            {stayMenuOpen && (
              <div className="absolute right-0 mt-2 w-48 rounded-xl bg-white border border-[#D9D6D2] shadow-lg py-1.5 z-50 text-xs">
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
                  Micro-Pass ({formatFromUsd(2.5)}/{t('loc_day')})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setStayMenuOpen(false);
                    onNavigate('home', 'stay-types');
                  }}
                  className="w-full text-left px-3.5 py-2 hover:bg-[#F6F5F1] cursor-pointer"
                >
                  {t('nav_flex')}
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => {
              setMegaOpen(false);
              onNavigate('list-property');
            }}
            className="hover:text-[#bb1e07] transition-colors cursor-pointer"
          >
            {t('nav_list_property')}
          </button>

          <button
            type="button"
            onClick={onOpenPortal}
            className="inline-flex items-center gap-1.5 hover:text-[#bb1e07] transition-colors cursor-pointer whitespace-nowrap"
          >
            {user && (
              <span className="w-4 h-4 rounded-full bg-[#111111] text-[#B7FFBF] text-[9px] font-bold inline-flex items-center justify-center">
                {(user.displayName || user.email || 'O').trim().charAt(0).toUpperCase()}
              </span>
            )}
            {t('nav_portal')}
          </button>

          {/* Currency switcher */}
          <div className="relative">
            <button
              type="button"
              aria-label="Switch currency"
              onClick={() => {
                setCurrOpen((v) => !v);
                setLangOpen(false);
                setStayMenuOpen(false);
              }}
              className="inline-flex items-center gap-1 font-semibold hover:text-[#bb1e07] transition-colors cursor-pointer tabular-nums"
            >
              {currency}
              <ChevronDown className="w-3 h-3" />
            </button>
            {currOpen && (
              <div className="absolute right-0 mt-2 w-32 max-h-64 overflow-y-auto rounded-xl bg-white border border-[#D9D6D2] shadow-lg py-1 z-50 text-xs">
                {SELECTABLE_CURRENCIES.map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => {
                      setCurrency(code);
                      setCurrOpen(false);
                    }}
                    className={`w-full text-left px-3 py-1.5 hover:bg-[#F6F5F1] cursor-pointer tabular-nums ${
                      currency === code ? 'font-bold text-[#bb1e07]' : 'text-[#201F1F]'
                    }`}
                  >
                    {code}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Language switcher */}
          <div className="relative">
            <button
              type="button"
              aria-label="Switch language"
              onClick={() => {
                setLangOpen((v) => !v);
                setCurrOpen(false);
                setStayMenuOpen(false);
              }}
              className="inline-flex items-center gap-1 font-semibold hover:text-[#bb1e07] transition-colors cursor-pointer"
            >
              <Globe className="w-3 h-3" />
              {lang}
              <ChevronDown className="w-3 h-3" />
            </button>
            {langOpen && (
              <div className="absolute right-0 mt-2 w-32 rounded-xl bg-white border border-[#D9D6D2] shadow-lg py-1 z-50 text-xs">
                {UI_LANGUAGES.map((item) => (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => {
                      setLang(item.code);
                      setLangOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-1.5 hover:bg-[#F6F5F1] cursor-pointer ${
                      lang === item.code ? 'font-bold text-[#bb1e07]' : 'text-[#201F1F]'
                    }`}
                  >
                    <span>{item.code}</span>
                    <span className="text-[10px] text-[#57534E] font-normal">{item.label}</span>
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
        <nav className="hidden lg:flex items-center gap-4 xl:gap-7 text-[12.5px] xl:text-[13px] font-semibold text-[#111111]">
          <button
            type="button"
            aria-expanded={megaOpen}
            onClick={() => setMegaOpen((v) => !v)}
            className={`inline-flex items-center gap-1 transition-colors cursor-pointer whitespace-nowrap ${
              megaOpen ? 'text-[#bb1e07]' : 'hover:text-[#bb1e07]'
            }`}
          >
            {t('nav_outposts')}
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
              onNavigate('communities');
            }}
            className={`transition-colors cursor-pointer whitespace-nowrap ${
              activePage === 'communities' ? 'text-[#bb1e07]' : 'hover:text-[#bb1e07]'
            }`}
          >
            {t('nav_find_community')}
          </button>

          <button
            type="button"
            onClick={() => {
              setMegaOpen(false);
              onNavigate('become-member');
            }}
            className={`transition-colors cursor-pointer whitespace-nowrap ${
              activePage === 'become-member' ? 'text-[#bb1e07]' : 'hover:text-[#bb1e07]'
            }`}
          >
            {t('nav_become_member')}
          </button>

          <button
            type="button"
            onClick={() => {
              setMegaOpen(false);
              onNavigate('about');
            }}
            className={`transition-colors cursor-pointer whitespace-nowrap ${
              activePage === 'about' ? 'text-[#bb1e07]' : 'hover:text-[#bb1e07]'
            }`}
          >
            {t('nav_about')}
          </button>

          <button
            type="button"
            onClick={() => {
              setMegaOpen(false);
              onNavigate('home', 'faqs');
            }}
            className="hover:text-[#bb1e07] transition-colors cursor-pointer whitespace-nowrap"
          >
            {t('nav_faqs')}
          </button>

          <button
            type="button"
            onClick={() => {
              setMegaOpen(false);
              onOpenContact();
            }}
            className="hover:text-[#bb1e07] transition-colors cursor-pointer whitespace-nowrap"
          >
            {t('nav_contact')}
          </button>

          <button
            type="button"
            onClick={() => {
              setMegaOpen(false);
              onOpenBooking();
            }}
            className="px-5 xl:px-6 py-2.5 rounded-full bg-[#bb1e07] hover:bg-[#941705] text-white text-[11px] font-bold uppercase tracking-[0.08em] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {t('nav_book_now')}
          </button>
        </nav>

        {/* Mobile Actions */}
        <div className="flex lg:hidden items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            aria-label={t('nav_portal')}
            onClick={onOpenPortal}
            className="inline-flex items-center justify-center w-9 h-9 rounded-full border border-[#D9D6D2] bg-[#F6F5F1] text-[#111111] hover:border-[#111111] cursor-pointer shrink-0"
          >
            {user ? (
              <span className="text-xs font-extrabold">
                {(user.displayName || user.email || 'O').trim().charAt(0).toUpperCase()}
              </span>
            ) : (
              <UserIcon className="w-4 h-4" />
            )}
          </button>
          <button
            type="button"
            onClick={onOpenBooking}
            className="px-3.5 sm:px-4 py-2 rounded-full bg-[#bb1e07] text-white text-[11px] font-bold uppercase tracking-[0.06em] cursor-pointer whitespace-nowrap shrink-0"
          >
            {t('nav_book_now')}
          </button>
          <button
            type="button"
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="p-2 rounded-lg text-[#111111] hover:bg-[#EFEEEA] cursor-pointer shrink-0"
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
        <div className="max-w-[1720px] mx-auto px-8 xl:px-12 py-7 overflow-y-auto max-h-[75vh]">
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-x-5 gap-y-6">
            {CORRIDOR_META.map((corridor) => {
              const hubs = STUDENT_PROPERTIES.filter((p) => p.country === corridor.id);
              return (
                <div key={corridor.id} className="space-y-2.5">
                  <div className="flex items-center gap-2 pb-1">
                    <span
                      className="w-2.5 h-2.5 rounded-sm shrink-0"
                      style={{ backgroundColor: corridor.color }}
                    />
                    <h3 className="font-display text-xs font-bold text-[#111111] leading-tight">
                      {corridor.label}
                    </h3>
                  </div>
                  <div className="space-y-1.5">
                    {hubs.map((prop) => (
                      <button
                        key={prop.code}
                        type="button"
                        onClick={() => handleSelectHub(prop)}
                        className="w-full flex items-center gap-2.5 p-1.5 rounded-lg bg-[#EFEEEA] hover:bg-[#B7FFBF]/60 transition-colors text-left cursor-pointer group"
                      >
                        <div className="w-10 h-8 shrink-0">
                          <BuildingSketch code={prop.code} name={prop.name} />
                        </div>
                        <span className="font-display text-[11px] font-bold text-[#111111] group-hover:text-[#bb1e07] leading-tight truncate">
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
            Outposts (10 global regions)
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
                onNavigate('communities');
              }}
              className="text-left cursor-pointer"
            >
              {t('nav_find_community')}
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onNavigate('become-member');
              }}
              className="text-left cursor-pointer"
            >
              {t('nav_become_member')}
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onNavigate('about');
              }}
              className="text-left cursor-pointer"
            >
              {t('nav_about')}
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onNavigate('home', 'faqs');
              }}
              className="text-left cursor-pointer"
            >
              {t('nav_faqs')}
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenContact();
              }}
              className="text-left cursor-pointer"
            >
              {t('nav_contact')}
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onNavigate('list-property');
              }}
              className="text-left cursor-pointer"
            >
              {t('nav_list_property')}
            </button>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenPortal();
              }}
              className="text-left cursor-pointer text-[#bb1e07]"
            >
              {t('nav_portal')}
            </button>

            <div className="pt-3 mt-1 border-t border-[#EFEEEA] grid grid-cols-2 gap-3 text-xs">
              <label className="flex flex-col gap-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#57534E]">
                  Language
                </span>
                <select
                  value={lang}
                  onChange={(e) => setLang(e.target.value as typeof lang)}
                  className="rounded-lg border border-[#D9D6D2] bg-[#F6F5F1] px-2.5 py-2 font-semibold text-[#111111]"
                >
                  {UI_LANGUAGES.map((item) => (
                    <option key={item.code} value={item.code}>
                      {item.code} · {item.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#57534E]">
                  Currency
                </span>
                <select
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value as typeof currency)}
                  className="rounded-lg border border-[#D9D6D2] bg-[#F6F5F1] px-2.5 py-2 font-semibold text-[#111111]"
                >
                  {SELECTABLE_CURRENCIES.map((code) => (
                    <option key={code} value={code}>
                      {code}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
