import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Currency } from '../types';

export type UiLang = 'ENG' | 'FR' | 'SW' | 'AR' | 'PT';

export const UI_LANGUAGES: Array<{ code: UiLang; label: string; htmlLang: string; dir: 'ltr' | 'rtl' }> = [
  { code: 'ENG', label: 'English', htmlLang: 'en', dir: 'ltr' },
  { code: 'FR', label: 'Français', htmlLang: 'fr', dir: 'ltr' },
  { code: 'SW', label: 'Kiswahili', htmlLang: 'sw', dir: 'ltr' },
  { code: 'AR', label: 'العربية', htmlLang: 'ar', dir: 'rtl' },
  { code: 'PT', label: 'Português', htmlLang: 'pt', dir: 'ltr' },
];

export const CURRENCY_RATES: Record<Currency, { rate: number; symbol: string; label: string; decimals?: number }> = {
  USD: { rate: 1, symbol: '$', label: 'USD · US Dollar', decimals: 2 },
  EUR: { rate: 0.92, symbol: '€', label: 'EUR · Euro' },
  GBP: { rate: 0.79, symbol: '£', label: 'GBP · British Pound' },
  UGX: { rate: 3700, symbol: 'UGX ', label: 'UGX · Ugandan Shilling' },
  KES: { rate: 130, symbol: 'KES ', label: 'KES · Kenyan Shilling' },
  RWF: { rate: 1350, symbol: 'RWF ', label: 'RWF · Rwandan Franc' },
  TZS: { rate: 2650, symbol: 'TZS ', label: 'TZS · Tanzanian Shilling' },
  NGN: { rate: 1550, symbol: '₦', label: 'NGN · Nigerian Naira' },
  GHS: { rate: 15.5, symbol: 'GHS ', label: 'GHS · Ghanaian Cedi' },
  XOF: { rate: 605, symbol: 'XOF ', label: 'XOF · CFA Franc' },
  ZAR: { rate: 18.2, symbol: 'R', label: 'ZAR · South African Rand' },
  EGP: { rate: 49, symbol: 'EGP ', label: 'EGP · Egyptian Pound' },
  AED: { rate: 3.67, symbol: 'AED ', label: 'AED · UAE Dirham' },
  INR: { rate: 84, symbol: '₹', label: 'INR · Indian Rupee' },
  SGD: { rate: 1.34, symbol: 'S$', label: 'SGD · Singapore Dollar' },
  IDR: { rate: 15800, symbol: 'IDR ', label: 'IDR · Indonesian Rupiah' },
  JPY: { rate: 152, symbol: '¥', label: 'JPY · Japanese Yen' },
  KRW: { rate: 1380, symbol: '₩', label: 'KRW · South Korean Won' },
  BRL: { rate: 5.6, symbol: 'R$', label: 'BRL · Brazilian Real' },
  COP: { rate: 4200, symbol: 'COP ', label: 'COP · Colombian Peso' },
};

export const SELECTABLE_CURRENCIES: Currency[] = [
  'USD', 'EUR', 'GBP', 'UGX', 'KES', 'NGN', 'GHS', 'ZAR', 'EGP', 'AED', 'INR', 'SGD', 'JPY', 'BRL', 'COP',
];

const TRANSLATIONS: Record<UiLang, Record<string, string>> = {
  ENG: {
    nav_outposts: 'Outposts',
    nav_about: 'About',
    nav_faqs: 'FAQs',
    nav_contact: 'Contact',
    nav_list_property: 'List Property',
    nav_find_community: 'Find a Community',
    nav_become_member: 'Become a Member',
    nav_book_now: 'Book Now',
    nav_portal: 'My Ollur',
    nav_flex: 'Flex Night',
    hero_prefix: 'Living spaces for',
    hero_sub: 'Live. Work. Build. One campus — bed, desk, meals, backup power & one card, from',
    hero_cta: 'Explore Locations',
    hero_location: 'Location',
    hero_move_in: 'Move-in Date*',
    hero_residents: 'Residents',
    hero_promo: 'Promo code',
    hero_search: 'Search',
    loc_title: 'Find your new home across 10 global regions',
    loc_view_cards: 'Cards',
    loc_view_map: 'Map',
    loc_all_plans: 'All plans',
    loc_any_budget: 'Any budget',
    loc_sort_featured: 'Featured',
    loc_sort_price: 'Lowest price',
    loc_sort_rooms: 'Most rooms',
    loc_reset: 'Reset',
    loc_outposts_count: 'outposts',
    loc_empty: 'No outposts match your current filters.',
    loc_pods_from: 'Pods from',
    loc_pass: 'Pass',
    loc_mo: 'mo',
    loc_day: 'day',
    loc_nt: 'nt',
    stays_title: 'Stays to suit you.',
    stays_book: 'Book now',
    stays_rate_heading: 'Simple prices across every city',
    footer_cta: 'Start your journey today.',
    portal_passport: 'Passport',
    portal_bookings: 'Bookings',
    portal_waitlist: 'Waitlist',
    portal_inquiries: 'Inquiries',
    portal_sign_in_title: 'Sign in to access your Passport',
    portal_sign_in_btn: 'Continue with Google',
    portal_new_res: 'New reservation',
  },
  FR: {
    nav_outposts: 'Antennes',
    nav_about: 'À propos',
    nav_faqs: 'FAQ',
    nav_contact: 'Contact',
    nav_list_property: 'Proposer un lieu',
    nav_find_community: 'Trouver une communauté',
    nav_become_member: 'Devenir membre',
    nav_book_now: 'Réserver',
    nav_portal: 'Mon Ollur',
    nav_flex: 'Nuit Flex',
    hero_prefix: 'Des lieux de vie pour',
    hero_sub: 'Vivez. Travaillez. Créez. Un seul campus — lit, bureau, repas, énergie et une carte, dès',
    hero_cta: 'Explorer les lieux',
    hero_location: 'Destination',
    hero_move_in: 'Date d’arrivée*',
    hero_residents: 'Résidents',
    hero_promo: 'Code promo',
    hero_search: 'Chercher',
    loc_title: 'Trouvez votre chez-vous dans 10 régions du monde',
    loc_view_cards: 'Cartes',
    loc_view_map: 'Carte',
    loc_all_plans: 'Tous les plans',
    loc_any_budget: 'Tout budget',
    loc_sort_featured: 'Sélection',
    loc_sort_price: 'Prix croissant',
    loc_sort_rooms: 'Plus de lits',
    loc_reset: 'Réinitialiser',
    loc_outposts_count: 'antennes',
    loc_empty: 'Aucune antenne ne correspond à ces filtres.',
    loc_pods_from: 'Pods dès',
    loc_pass: 'Pass',
    loc_mo: 'mois',
    loc_day: 'jour',
    loc_nt: 'nuit',
    stays_title: 'Des séjours adaptés à vous.',
    stays_book: 'Réserver',
    stays_rate_heading: 'Des tarifs simples dans chaque ville',
    footer_cta: 'Commencez votre aventure aujourd’hui.',
    portal_passport: 'Passeport',
    portal_bookings: 'Réservations',
    portal_waitlist: 'Liste d’attente',
    portal_inquiries: 'Demandes',
    portal_sign_in_title: 'Connectez-vous à votre Passeport',
    portal_sign_in_btn: 'Continuer avec Google',
    portal_new_res: 'Nouvelle réservation',
  },
  SW: {
    nav_outposts: 'Vituo',
    nav_about: 'Kuhusu',
    nav_faqs: 'Maswali',
    nav_contact: 'Wasiliana',
    nav_list_property: 'Orodhesha Mali',
    nav_find_community: 'Tafuta Jamii',
    nav_become_member: 'Kuwa Mwanachama',
    nav_book_now: 'Weka Sasa',
    nav_portal: 'Ollur Yangu',
    nav_flex: 'Usiku wa Flex',
    hero_prefix: 'Makazi ya kisasa kwa',
    hero_sub: 'Ishi. Fanya kazi. Jenga. Kampasi moja — kitanda, meza, chakula, umeme na kadi moja, kuanzia',
    hero_cta: 'Tazama Maeneo',
    hero_location: 'Eneo',
    hero_move_in: 'Tarehe ya kuingia*',
    hero_residents: 'Wakazi',
    hero_promo: 'Nambari ya ofa',
    hero_search: 'Tafuta',
    loc_title: 'Pata makazi mapya katika kanda 10 duniani',
    loc_view_cards: 'Kadi',
    loc_view_map: 'Ramani',
    loc_all_plans: 'Mipango yote',
    loc_any_budget: 'Bajeti yoyote',
    loc_sort_featured: 'Maarufu',
    loc_sort_price: 'Bei nafuu',
    loc_sort_rooms: 'Vyumba vingi',
    loc_reset: 'Futa vichujio',
    loc_outposts_count: 'vituo',
    loc_empty: 'Hakuna kituo kinacholingana na vichujio vyako.',
    loc_pods_from: 'Pod kuanzia',
    loc_pass: 'Pasi',
    loc_mo: 'mwezi',
    loc_day: 'siku',
    loc_nt: 'usiku',
    stays_title: 'Chagua makazi yanayokufaa.',
    stays_book: 'Weka sasa',
    stays_rate_heading: 'Bei rahisi katika kila mji',
    footer_cta: 'Anza safari yako leo.',
    portal_passport: 'Pasipoti',
    portal_bookings: 'Uhifadhi',
    portal_waitlist: 'Orodha ya kusubiri',
    portal_inquiries: 'Maombi',
    portal_sign_in_title: 'Ingia kuona Pasipoti yako',
    portal_sign_in_btn: 'Endelea na Google',
    portal_new_res: 'Uhifadhi mpya',
  },
  AR: {
    nav_outposts: 'المواقع',
    nav_about: 'من نحن',
    nav_faqs: 'الأسئلة',
    nav_contact: 'تواصل',
    nav_list_property: 'أضف عقارك',
    nav_find_community: 'اعثر على مجتمع',
    nav_become_member: 'انضم كعضو',
    nav_book_now: 'احجز الآن',
    nav_portal: 'أولور الخاص بي',
    nav_flex: 'إقامة مرنة',
    hero_prefix: 'مساحات معيشة لـ',
    hero_sub: 'عِش. اعمل. ابنِ. حرم واحد — سرير ومكتب ووجبات وطاقة وبطاقة واحدة، بدءًا من',
    hero_cta: 'استكشف المواقع',
    hero_location: 'الموقع',
    hero_move_in: 'تاريخ الدخول*',
    hero_residents: 'النزلاء',
    hero_promo: 'رمز الخصم',
    hero_search: 'بحث',
    loc_title: 'اعثر على بيتك الجديد عبر 10 مناطق عالمية',
    loc_view_cards: 'بطاقات',
    loc_view_map: 'خريطة',
    loc_all_plans: 'كل الخطط',
    loc_any_budget: 'أي ميزانية',
    loc_sort_featured: 'المميزة',
    loc_sort_price: 'الأقل سعرًا',
    loc_sort_rooms: 'الأكثر غرفًا',
    loc_reset: 'إعادة ضبط',
    loc_outposts_count: 'مواقع',
    loc_empty: 'لا توجد مواقع مطابقة للتصفية الحالية.',
    loc_pods_from: 'كبسولة من',
    loc_pass: 'تصريح',
    loc_mo: 'شهر',
    loc_day: 'يوم',
    loc_nt: 'ليلة',
    stays_title: 'إقامات تناسب أسلوبك.',
    stays_book: 'احجز الآن',
    stays_rate_heading: 'أسعار واضحة في كل مدينة',
    footer_cta: 'ابدأ رحلتك اليوم.',
    portal_passport: 'الجواز',
    portal_bookings: 'الحجوزات',
    portal_waitlist: 'الانتظار',
    portal_inquiries: 'الاستفسارات',
    portal_sign_in_title: 'سجّل الدخول للوصول إلى جوازك',
    portal_sign_in_btn: 'المتابعة عبر Google',
    portal_new_res: 'حجز جديد',
  },
  PT: {
    nav_outposts: 'Unidades',
    nav_about: 'Sobre',
    nav_faqs: 'FAQ',
    nav_contact: 'Contato',
    nav_list_property: 'Listar Imóvel',
    nav_find_community: 'Encontrar Comunidade',
    nav_become_member: 'Torne-se Membro',
    nav_book_now: 'Reservar',
    nav_portal: 'Meu Ollur',
    nav_flex: 'Noite Flex',
    hero_prefix: 'Espaços de vida para',
    hero_sub: 'Viva. Trabalhe. Construa. Um só campus — cama, mesa, refeições, energia e um cartão, desde',
    hero_cta: 'Explorar Locais',
    hero_location: 'Local',
    hero_move_in: 'Data de entrada*',
    hero_residents: 'Moradores',
    hero_promo: 'Código promo',
    hero_search: 'Buscar',
    loc_title: 'Encontre seu novo lar em 10 regiões globais',
    loc_view_cards: 'Cartões',
    loc_view_map: 'Mapa',
    loc_all_plans: 'Todos os planos',
    loc_any_budget: 'Qualquer orçamento',
    loc_sort_featured: 'Destaques',
    loc_sort_price: 'Menor preço',
    loc_sort_rooms: 'Mais quartos',
    loc_reset: 'Limpar',
    loc_outposts_count: 'unidades',
    loc_empty: 'Nenhuma unidade corresponde aos filtros atuais.',
    loc_pods_from: 'Pods desde',
    loc_pass: 'Passe',
    loc_mo: 'mês',
    loc_day: 'dia',
    loc_nt: 'noite',
    stays_title: 'Estadias do seu jeito.',
    stays_book: 'Reservar',
    stays_rate_heading: 'Preços simples em cada cidade',
    footer_cta: 'Comece sua jornada hoje.',
    portal_passport: 'Passaporte',
    portal_bookings: 'Reservas',
    portal_waitlist: 'Lista de espera',
    portal_inquiries: 'Solicitações',
    portal_sign_in_title: 'Entre para acessar seu Passaporte',
    portal_sign_in_btn: 'Continuar com Google',
    portal_new_res: 'Nova reserva',
  },
};

interface LocaleContextValue {
  lang: UiLang;
  setLang: (next: UiLang) => void;
  currency: Currency;
  setCurrency: (next: Currency) => void;
  t: (key: string) => string;
  convertFromUsd: (usd: number) => number;
  convertToUsd: (amount: number, fromCurrency: Currency) => number;
  formatFromUsd: (usd: number, opts?: { decimals?: boolean }) => string;
}

const LocaleContext = createContext<LocaleContextValue | null>(null);

export function LocaleProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<UiLang>(() => {
    try {
      const saved = localStorage.getItem('ollur_lang') as UiLang | null;
      if (saved && saved in TRANSLATIONS) return saved;
    } catch {
      // ignore storage errors
    }
    return 'ENG';
  });

  const [currency, setCurrencyState] = useState<Currency>(() => {
    try {
      const saved = localStorage.getItem('ollur_currency') as Currency | null;
      if (saved && saved in CURRENCY_RATES) return saved;
    } catch {
      // ignore storage errors
    }
    return 'USD';
  });

  useEffect(() => {
    const meta = UI_LANGUAGES.find((l) => l.code === lang) || UI_LANGUAGES[0];
    document.documentElement.lang = meta.htmlLang;
  }, [lang]);

  const setLang = (next: UiLang) => {
    setLangState(next);
    try {
      localStorage.setItem('ollur_lang', next);
    } catch {
      // ignore
    }
  };

  const setCurrency = (next: Currency) => {
    setCurrencyState(next);
    try {
      localStorage.setItem('ollur_currency', next);
    } catch {
      // ignore
    }
  };

  const value = useMemo<LocaleContextValue>(() => {
    const meta = CURRENCY_RATES[currency] || CURRENCY_RATES.USD;

    const convertFromUsd = (usd: number) => usd * meta.rate;

    const convertToUsd = (amount: number, fromCurrency: Currency) => {
      const srcRate = CURRENCY_RATES[fromCurrency]?.rate || 1;
      return amount / srcRate;
    };

    const formatFromUsd = (usd: number, opts?: { decimals?: boolean }) => {
      const converted = usd * meta.rate;
      const showDecimals =
        opts?.decimals !== undefined
          ? opts.decimals
          : currency === 'USD' && converted < 20 && converted % 1 !== 0;

      const rounded = showDecimals
        ? Math.round(converted * 100) / 100
        : converted >= 1000
        ? Math.round(converted / 10) * 10
        : Math.round(converted);

      const formatted = rounded.toLocaleString('en-US', {
        minimumFractionDigits: showDecimals ? 2 : 0,
        maximumFractionDigits: showDecimals ? 2 : 0,
      });

      return `${meta.symbol}${formatted}`;
    };

    const t = (key: string) => TRANSLATIONS[lang]?.[key] || TRANSLATIONS.ENG[key] || key;

    return {
      lang,
      setLang,
      currency,
      setCurrency,
      t,
      convertFromUsd,
      convertToUsd,
      formatFromUsd,
    };
  }, [lang, currency]);

  return <LocaleContext.Provider value={value}>{children}</LocaleContext.Provider>;
}

export function useLocale(): LocaleContextValue {
  const ctx = useContext(LocaleContext);
  if (!ctx) throw new Error('useLocale must be used inside LocaleProvider');
  return ctx;
}
