import { useEffect, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  Armchair,
  ArrowLeft,
  ArrowRight,
  Bath,
  BedDouble,
  BookOpen,
  Building2,
  Bus,
  Calendar,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Coffee,
  Compass,
  Copy,
  Dumbbell,
  ExternalLink,
  Film,
  GraduationCap,
  Home,
  Landmark,
  Mail,
  MapPin,
  Maximize2,
  Phone,
  Play,
  Plus,
  Search,
  Shield,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Tag,
  TrainFront,
  Trees,
  Users,
  Utensils,
  WashingMachine,
  Wifi,
  X,
} from 'lucide-react';
import { STUDENT_PROPERTIES, formatMoney } from '../data/properties';
import { getLocationDetail, getRoomBookingSlots, type LocationDistance } from '../data/locationDetails';
import type { CountryFilter, Property, RoomOption } from '../types';
import { ResilientImage } from './ResilientImage';
import { ReviewsSection } from './ReviewsSection';
import { EventsCalendar } from './EventsCalendar';
import { VirtualTourGallery } from './VirtualTourGallery';
import { BuildingSketch } from './BuildingSketch';
import { DottedAvatar } from './DottedAvatar';
import { Reveal } from './Reveal';

interface LocationDetailPageProps {
  property: Property;
  user: User | null;
  onSelectProperty: (property: Property) => void;
  onBookRoom: (
    property: Property,
    room: RoomOption,
    waitlistOnly: boolean,
    promoCode?: string,
    checkIn?: string,
    guests?: number,
    checkOut?: string
  ) => void;
  onOpenContact: () => void;
  onViewAllFaqs: () => void;
}

const FEATURE_ICON_MAP = {
  Wifi,
  Bath,
  Utensils,
  ShieldCheck,
  Dumbbell,
  GraduationCap,
  Coffee,
  BookOpen,
  WashingMachine,
  Film,
  Users,
  CalendarDays,
  MapPin,
} as const;

const DISTANCE_ICON_MAP: Record<LocationDistance['iconName'], typeof TrainFront> = {
  train: TrainFront,
  trees: Trees,
  utensils: Utensils,
  bus: Bus,
  shopping: ShoppingCart,
  bag: ShoppingBag,
};

function getRoomAmenityIcon(label: string) {
  const lower = label.toLowerCase();
  if (lower.includes('m²') || lower.includes('bbr')) return Maximize2;
  if (lower.includes('bed') || lower.includes('guest')) return BedDouble;
  if (lower.includes('kitchen')) return Utensils;
  if (lower.includes('furnished')) return Armchair;
  if (lower.includes('bath')) return Bath;
  if (lower.includes('wifi')) return Wifi;
  if (lower.includes('grant') || lower.includes('subsidy')) return GraduationCap;
  if (lower.includes('amenit')) return Sparkles;
  return Check;
}

const SUB_NAV = [
  { id: 'loc-rooms', label: 'Rooms' },
  { id: 'loc-location', label: 'Location' },
  { id: 'loc-culture', label: 'Culture & Ideals' },
  { id: 'loc-history', label: 'History & Activities' },
  { id: 'loc-programming', label: 'Programming' },
  { id: 'loc-features', label: 'Features' },
  { id: 'loc-reviews', label: 'Reviews' },
  { id: 'loc-team', label: 'The Team' },
  { id: 'loc-area', label: 'The Area' },
] as const;

const COUNTRY_FILTERS: CountryFilter[] = [
  'All',
  'East Africa',
  'West & Central Africa',
  'Southern Africa & Sahel',
  'North Africa & Middle East',
  'Hanseatic & Northern Europe',
  'Mediterranean & Atlantic',
  'South Asia',
  'Southeast Asia',
  'East Asia',
  'Americas',
];

export function LocationDetailPage({
  property,
  user,
  onSelectProperty,
  onBookRoom,
  onOpenContact,
  onViewAllFaqs,
}: LocationDetailPageProps) {
  const detail = getLocationDetail(property);

  const [selectedRoomIdx, setSelectedRoomIdx] = useState(0);
  const [checkIn, setCheckIn] = useState('');
  const [guests, setGuests] = useState(1);
  const [promoCode, setPromoCode] = useState('');
  const [activeAnchor, setActiveAnchor] = useState<string>('loc-rooms');
  const [openFaqId, setOpenFaqId] = useState<string | null>(null);
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);
  const [floorPlanRoom, setFloorPlanRoom] = useState<{ name: string; url: string } | null>(null);
  const [tour360Modal, setTour360Modal] = useState<{ title: string; photos: string[] } | null>(null);
  const [roomGalleryMode, setRoomGalleryMode] = useState<'photos' | '360'>('photos');
  const [copiedTour, setCopiedTour] = useState(false);
  const [otherCountry, setOtherCountry] = useState<CountryFilter>('All');

  const otherTrackRef = useRef<HTMLDivElement | null>(null);

  const activeRoom = detail.rooms[Math.min(selectedRoomIdx, detail.rooms.length - 1)];
  const matchedPropertyRoom =
    property.rooms.find((r) => r.id === activeRoom.id) || property.rooms[0];

  const otherLocations = STUDENT_PROPERTIES.filter(
    (p) => p.code !== property.code && (otherCountry === 'All' || p.country === otherCountry)
  );

  const handleBookFromHero = (e: React.FormEvent) => {
    e.preventDefault();
    onBookRoom(
      property,
      matchedPropertyRoom,
      !activeRoom.available,
      promoCode.trim().toUpperCase(),
      checkIn || undefined,
      guests
    );
  };

  const scrollToSection = (id: string) => {
    setActiveAnchor(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleCopyTourUrl = async () => {
    try {
      await navigator.clipboard.writeText(detail.sharedSpaceTourUrl || window.location.href);
      setCopiedTour(true);
      window.setTimeout(() => setCopiedTour(false), 2000);
    } catch {
      setCopiedTour(false);
    }
  };

  const [roomPhotoOffset, setRoomPhotoOffset] = useState(0);

  useEffect(() => {
    const ids = SUB_NAV.map((item) => item.id);
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target?.id) {
          setActiveAnchor(visible[0].target.id);
        }
      },
      { rootMargin: '-120px 0px -55% 0px', threshold: 0.01 }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [property.code]);

  return (
    <div className="bg-white text-[#111111] overflow-x-clip">
      {/* Mobile-only contact strip (desktop strip renders inside sticky Navbar) */}
      <div className="lg:hidden max-w-[1720px] mx-auto px-5 sm:px-8 lg:px-10 pt-2.5 pb-1 flex flex-wrap items-center justify-end gap-x-5 gap-y-1 text-[12px] font-medium text-[#201F1F]">
        <a
          href={`tel:${detail.phone.replace(/\s+/g, '')}`}
          className="inline-flex items-center gap-1.5 hover:text-[#bb1e07] transition-colors"
        >
          <Phone className="w-3.5 h-3.5" />
          {detail.phone}
        </a>
        <a
          href={`mailto:${detail.email}`}
          className="inline-flex items-center gap-1.5 hover:text-[#bb1e07] transition-colors"
        >
          <Mail className="w-3.5 h-3.5" />
          {detail.email}
        </a>
      </div>

      {/* Hero Header */}
      <section id="loc-gallery" className="max-w-[1720px] mx-auto px-5 sm:px-8 lg:px-10 pt-5 sm:pt-8 pb-10 sm:pb-14">
        <div className="text-center max-w-4xl mx-auto">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#F6F5F1] border border-[#EFEEEA] text-[11px] font-medium text-[#3F3C39]">
            <MapPin className="w-3 h-3 text-[#57534E]" />
            {detail.subtitlePill}
          </span>
          <h1 className="font-display text-[clamp(2rem,4.6vw,3.6rem)] font-bold tracking-[-0.03em] leading-[1.08] text-[#bb1e07] mt-4">
            {detail.heroTitle}
          </h1>
          <p className="font-display text-xl sm:text-[26px] font-bold text-[#111111] mt-2 tabular-nums">
            from{' '}
            {formatMoney(
              property.isHotel
                ? property.startingNightly ?? property.rooms[0]?.nightlyPrice ?? 0
                : property.startingMonthly ?? property.rooms[0]?.monthlyPrice ?? 0,
              property.currency
            )}
            {property.isHotel ? '/nt' : ''}
          </p>
        </div>

        {/* Teal Urgency Banner + Floating Pill Search Bar */}
        <div className="relative z-20 max-w-[920px] mx-auto mt-6 sm:mt-8 -mb-5 sm:-mb-7">
          <div className="bg-[#0aa3a9] text-white text-center text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.1em] py-2 px-4 rounded-t-2xl">
            {detail.urgencyBanner}
          </div>
          <form
            onSubmit={handleBookFromHero}
            className="bg-white rounded-b-2xl rounded-t-none lg:rounded-b-full border border-[#D9D6D2] shadow-[0_14px_34px_rgba(0,0,0,0.09)] px-4 sm:px-6 py-3"
          >
            <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-[1.2fr_1fr_1fr_auto] items-center gap-3 lg:gap-0">
              <div className="lg:pr-4 lg:border-r lg:border-[#EFEEEA]">
                <label
                  htmlFor="loc-start"
                  className="block text-[9px] font-bold uppercase tracking-[0.12em] text-[#57534E] mb-0.5 pl-5"
                >
                  Move-in / Intake*
                </label>
                <div className="flex items-center">
                  <Calendar className="w-3.5 h-3.5 text-[#8A8580] shrink-0 mr-1.5" />
                  <input
                    id="loc-start"
                    type="date"
                    value={checkIn}
                    onChange={(e) => setCheckIn(e.target.value)}
                    className="w-full bg-transparent text-xs font-medium text-[#201F1F] focus:outline-none tabular-nums"
                  />
                </div>
              </div>

              <div className="lg:px-4 lg:border-r lg:border-[#EFEEEA]">
                <label
                  htmlFor="loc-guests"
                  className="block text-[9px] font-bold uppercase tracking-[0.12em] text-[#57534E] mb-0.5 pl-5"
                >
                  Residents
                </label>
                <div className="flex items-center">
                  <Users className="w-3.5 h-3.5 text-[#8A8580] shrink-0 mr-1.5" />
                  <select
                    id="loc-guests"
                    value={guests}
                    onChange={(e) => setGuests(Number(e.target.value))}
                    className="w-full bg-transparent text-xs font-medium text-[#201F1F] focus:outline-none cursor-pointer"
                  >
                    <option value={1}>1 resident</option>
                    <option value={2}>2 residents</option>
                  </select>
                </div>
              </div>

              <div className="lg:px-4">
                <label
                  htmlFor="loc-promo"
                  className="block text-[9px] font-bold uppercase tracking-[0.12em] text-[#57534E] mb-0.5 pl-5"
                >
                  Promo code
                </label>
                <div className="flex items-center">
                  <Tag className="w-3.5 h-3.5 text-[#8A8580] shrink-0 mr-1.5" />
                  <input
                    id="loc-promo"
                    type="text"
                    maxLength={32}
                    placeholder="Promo code"
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value)}
                    className="w-full bg-transparent text-xs font-medium text-[#201F1F] placeholder:text-[#8A8580] focus:outline-none"
                  />
                </div>
              </div>

              <div className="sm:col-span-3 lg:col-span-1 flex justify-end lg:pl-2">
                <button
                  type="submit"
                  aria-label="Check room availability"
                  className="w-full lg:w-10 h-10 rounded-full bg-[#bb1e07] hover:bg-[#941705] text-white transition-colors flex items-center justify-center gap-2 shrink-0 cursor-pointer text-xs font-bold uppercase tracking-[0.06em]"
                >
                  <Search className="w-4 h-4" />
                  <span className="lg:hidden">Check availability</span>
                </button>
              </div>
            </div>
          </form>
        </div>

        {/* Asymmetric 5-Photo Hero Gallery */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-4">
          <button
            type="button"
            onClick={() => setLightboxUrl(detail.heroGallery[0].url)}
            className="md:col-span-6 rounded-2xl overflow-hidden bg-[#EFEEEA] h-[260px] sm:h-[360px] lg:h-[420px] cursor-pointer group"
          >
            <ResilientImage
              src={detail.heroGallery[0].url}
              alt={detail.heroGallery[0].alt}
              loading="eager"
              className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
            />
          </button>

          <div className="md:col-span-6 grid grid-cols-2 gap-3">
            {detail.heroGallery.slice(1, 5).map((img, i) => (
              <button
                key={img.url + i}
                type="button"
                onClick={() => setLightboxUrl(img.url)}
                className="rounded-2xl overflow-hidden bg-[#EFEEEA] h-[140px] sm:h-[174px] lg:h-[204px] cursor-pointer group"
              >
                <ResilientImage
                  src={img.url}
                  alt={img.alt}
                  loading="eager"
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                />
              </button>
            ))}
          </div>
        </div>

        <div className="mt-2.5 flex justify-end text-[11px] font-medium text-[#57534E]">
          <button
            type="button"
            onClick={() => setLightboxUrl(detail.heroGallery[0].url)}
            className="inline-flex items-center gap-1 hover:text-[#111111] cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            1/{detail.heroGallery.length}
          </button>
        </div>
      </section>

      {/* Non-sticky mobile/tablet anchor chips (never hovers over content) */}
      <nav
        aria-label="Property sections"
        className="lg:hidden border-y border-black/10 bg-[#F6F5F1] px-5 sm:px-8 py-3 overflow-x-auto no-scrollbar"
      >
        <div className="flex items-center gap-2 min-w-max">
          <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#57534E] mr-1 shrink-0">
            Jump to:
          </span>
          {SUB_NAV.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => scrollToSection(item.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
                activeAnchor === item.id
                  ? 'bg-[#111111] border-[#111111] text-white'
                  : 'bg-white border-[#D9D6D2] text-[#201F1F] hover:border-[#111111]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      </nav>

      {/* Main Content Layout: Dedicated Left Side Rail + Unobstructed Right Content Column */}
      <div className="max-w-[1720px] mx-auto px-5 sm:px-8 lg:px-10 pt-8 sm:pt-12 pb-16 flex items-start gap-8 xl:gap-12">
        {/* Desktop Sticky Left Side Navigation Rail — occupies its own column, zero overlap */}
        <aside
          aria-label="Property sections navigation"
          className="hidden lg:block w-[196px] xl:w-[216px] shrink-0 sticky top-[112px]"
        >
          <div className="rounded-2xl border border-[#EFEEEA] bg-[#F6F5F1] p-4">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#57534E] px-2.5 pb-2.5 border-b border-[#111111]/10">
              Navigate to
            </p>
            <nav className="mt-2.5 space-y-1">
              {SUB_NAV.map((item) => {
                const isActive = activeAnchor === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => scrollToSection(item.id)}
                    className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-left text-[13px] transition-all cursor-pointer ${
                      isActive
                        ? 'bg-[#111111] text-white font-semibold shadow-xs'
                        : 'text-[#3F3C39] hover:bg-white hover:text-[#111111] font-medium'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full shrink-0 transition-colors ${
                        isActive ? 'bg-[#B7FFBF]' : 'bg-[#111111]/25'
                      }`}
                      aria-hidden="true"
                    />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </nav>

            <div className="mt-4 pt-3 border-t border-[#111111]/10 space-y-2">
              <button
                type="button"
                onClick={() => onBookRoom(property, matchedPropertyRoom, !activeRoom.available)}
                className="w-full py-2.5 px-3 rounded-full bg-[#bb1e07] hover:bg-[#941705] text-white text-[11px] font-bold uppercase tracking-[0.06em] transition-colors cursor-pointer"
              >
                {activeRoom.available ? 'Book now' : 'Join waitlist'}
              </button>
              <a
                href={detail.mapLinkUrl}
                target="_blank"
                rel="noreferrer"
                className="w-full py-2 px-3 rounded-full bg-white border border-[#D9D6D2] hover:border-[#111111] text-[#111111] text-[11px] font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
              >
                <Compass className="w-3.5 h-3.5 text-[#0aa3a9]" />
                Open map
              </a>
            </div>
          </div>
        </aside>

        {/* Unobstructed Content Column */}
        <div className="flex-1 min-w-0 space-y-16 sm:space-y-20">
      {/* 1. ROOMS Section — split 2-photo gallery, sand card & Booking. availability table */}
      <section id="loc-rooms" className="scroll-mt-[112px] pt-2 pb-4">
        <Reveal>
          {/* Crisp Full-Width Top Eyebrow Rule */}
          <div className="border-t border-[#111111]/60 pt-4 mb-10 sm:mb-12 flex flex-wrap items-center justify-between gap-2">
            <p className="inline-flex items-center gap-2 text-[11px] sm:text-[12px] font-bold uppercase tracking-[0.12em] text-[#201F1F]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#111111]" aria-hidden="true" />
              {property.isHotel
                ? `Room types in our hotel in ${property.city}`
                : `Room types in our student housing in ${property.city}`}
            </p>
            <p className="text-[11px] sm:text-[12px] font-bold uppercase tracking-[0.12em] text-[#201F1F]">
              Stay With Us
            </p>
          </div>
        </Reveal>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-10 xl:gap-10 items-start">
          {/* Left Room Selector List */}
          <div className="xl:col-span-4 xl:sticky xl:top-[112px]">
            <Reveal delayMs={60}>
              <h2 className="font-display text-3xl sm:text-[42px] font-semibold tracking-[-0.03em] leading-[1.06] text-[#111111] mb-8 sm:mb-9 max-w-sm">
                The perfect room to suit your needs
              </h2>

              <div className="divide-y divide-[#111111]/30 border-b border-[#111111]/30">
                {detail.rooms.map((room, idx) => {
                  const isSelected = idx === selectedRoomIdx;
                  return (
                    <button
                      key={room.id}
                      type="button"
                      onClick={() => {
                        setSelectedRoomIdx(idx);
                        setRoomPhotoOffset(0);
                        setRoomGalleryMode('photos');
                      }}
                      className={`group w-full py-5 flex items-center gap-4 text-left transition-all duration-200 cursor-pointer ${
                        isSelected ? 'text-[#111111]' : 'text-[#201F1F] hover:text-[#bb1e07]'
                      }`}
                    >
                      <span
                        className={`rounded-full bg-[#111111] text-white flex items-center justify-center shrink-0 transition-all duration-300 ${
                          isSelected
                            ? 'w-9 h-9 opacity-100 scale-100 mr-0'
                            : 'w-0 h-9 opacity-0 scale-50 -mr-4 overflow-hidden'
                        }`}
                        aria-hidden="true"
                      >
                        <ArrowRight className="w-4 h-4" />
                      </span>
                      <div className="min-w-0 transition-transform duration-200 group-hover:translate-x-1">
                        <p
                          className={`font-display text-[20px] sm:text-[23px] leading-tight tracking-[-0.02em] ${
                            isSelected ? 'font-semibold' : 'font-medium'
                          }`}
                        >
                          {room.name}
                        </p>
                        <p className="text-[13px] text-[#3F3C39] mt-1 tabular-nums flex flex-wrap items-center gap-x-1.5">
                          <span>Starting at</span>
                          {room.originalMonthlyPrice && (
                            <span className="line-through text-[#8A8580]">
                              {room.originalMonthlyPrice.toLocaleString('en-US')} {property.currency}
                            </span>
                          )}
                          <span className={room.originalMonthlyPrice ? 'font-semibold text-[#111111]' : ''}>
                            {room.monthlyPrice.toLocaleString('en-US')} {property.currency}
                          </span>
                          <span>
                            {property.isHotel
                              ? 'per night'
                              : room.perPerson
                              ? 'per person / month'
                              : 'per month'}
                          </span>
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </Reveal>
          </div>

          {/* Right Room Detail Card with split 2-photo gallery + specs + Booking. availability table */}
          <div className="xl:col-span-8">
            <Reveal delayMs={120}>
              <div
                key={activeRoom.id}
                className="animate-panel-swap bg-[#F0EFEA] rounded-[20px] overflow-hidden border border-black/[0.06]"
              >
                {/* Split 2-Photo Edge-to-Edge Gallery OR Live 360° Virtual Tour */}
                <div className="relative bg-white">
                  {roomGalleryMode === '360' ? (
                    <VirtualTourGallery
                      roomName={activeRoom.name}
                      propertyName={property.name}
                      roomPhotos={activeRoom.photos}
                      compact
                      onExpand={() =>
                        setTour360Modal({
                          title: `${activeRoom.name} — 360° Virtual Tour`,
                          photos: activeRoom.photos,
                        })
                      }
                    />
                  ) : (
                    <>
                      <div className="grid grid-cols-1 sm:grid-cols-[1.58fr_1fr] gap-2">
                        {[0, 1].map((slot) => {
                          const photoIdx = (slot + roomPhotoOffset) % activeRoom.photos.length;
                          const url = activeRoom.photos[photoIdx];
                          return (
                            <button
                              key={`${activeRoom.id}-slot-${slot}-${photoIdx}`}
                              type="button"
                              onClick={() => setLightboxUrl(url)}
                              className={`h-[260px] sm:h-[400px] lg:h-[470px] overflow-hidden bg-[#E5E3DF] cursor-pointer group ${
                                slot === 1 ? 'hidden sm:block rounded-tr-[20px]' : 'rounded-tl-[20px]'
                              }`}
                            >
                              <ResilientImage
                                src={url}
                                alt={`${activeRoom.name} photo ${photoIdx + 1}`}
                                className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500 ease-out"
                              />
                            </button>
                          );
                        })}
                      </div>

                      {/* Floating Badge(s) Top-Left */}
                      {activeRoom.badges && activeRoom.badges.length > 0 && (
                        <div className="absolute top-4 left-4 z-10 flex flex-col items-start gap-2 pointer-events-none">
                          {activeRoom.badges.map((b) => (
                            <span
                              key={b.text}
                              className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/95 text-[#111111] text-[12px] font-semibold shadow-sm backdrop-blur-xs"
                            >
                              <span
                                className={`w-2 h-2 rounded-full ${
                                  b.tone === 'red' ? 'bg-[#bb1e07]' : 'bg-[#0aa3a9]'
                                }`}
                                aria-hidden="true"
                              />
                              {b.text}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Gallery Navigation Arrows */}
                      {activeRoom.photos.length > 1 && (
                        <>
                          <button
                            type="button"
                            aria-label="Previous room photo"
                            onClick={() =>
                              setRoomPhotoOffset(
                                (prev) => (prev - 1 + activeRoom.photos.length) % activeRoom.photos.length
                              )
                            }
                            className="absolute left-3.5 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white/85 hover:bg-white text-[#111111] shadow-md flex items-center justify-center transition-all duration-200 hover:scale-105 cursor-pointer"
                          >
                            <ChevronLeft className="w-5 h-5" />
                          </button>
                          <button
                            type="button"
                            aria-label="Next room photo"
                            onClick={() =>
                              setRoomPhotoOffset((prev) => (prev + 1) % activeRoom.photos.length)
                            }
                            className="absolute right-3.5 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white/85 hover:bg-white text-[#111111] shadow-md flex items-center justify-center transition-all duration-200 hover:scale-105 cursor-pointer"
                          >
                            <ChevronRight className="w-5 h-5" />
                          </button>
                        </>
                      )}
                    </>
                  )}

                  {/* Inline Photos / 360° Virtual Tour Switcher */}
                  <div className="px-4 py-2.5 bg-white border-b border-black/[0.06] flex flex-wrap items-center justify-between gap-2">
                    <div
                      role="group"
                      aria-label="Room media view"
                      className="inline-flex items-center gap-1 rounded-full bg-[#F0EFEA] p-1"
                    >
                      <button
                        type="button"
                        onClick={() => setRoomGalleryMode('photos')}
                        className={`px-3.5 py-1 rounded-full text-[11px] font-bold transition-colors cursor-pointer ${
                          roomGalleryMode === 'photos'
                            ? 'bg-[#111111] text-white'
                            : 'text-[#3F3C39] hover:text-[#111111]'
                        }`}
                      >
                        Photos ({activeRoom.photos.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setRoomGalleryMode('360')}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-[11px] font-bold transition-colors cursor-pointer ${
                          roomGalleryMode === '360'
                            ? 'bg-[#111111] text-[#B7FFBF]'
                            : 'text-[#3F3C39] hover:text-[#111111]'
                        }`}
                      >
                        <Compass className="w-3.5 h-3.5" />
                        360° Virtual Tour
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setTour360Modal({
                          title: `${activeRoom.name} — 360° Virtual Tour`,
                          photos: activeRoom.photos,
                        })
                      }
                      className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#077b80] hover:underline cursor-pointer"
                    >
                      <Maximize2 className="w-3.5 h-3.5" />
                      Fullscreen tour
                    </button>
                  </div>
                </div>

                {/* Room Specs & Actions */}
                <div className="px-6 sm:px-10 pt-8 sm:pt-10 pb-8 grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-10 items-start">
                  <div className="md:col-span-7 flex flex-col justify-between h-full">
                    <div>
                      <h3 className="font-display text-[32px] sm:text-[42px] font-semibold tracking-[-0.03em] leading-[1.05] text-[#111111]">
                        {activeRoom.name}
                      </h3>
                      {activeRoom.offerBanner && (
                        <div
                          className={`mt-4 inline-flex items-start gap-2 px-3.5 py-2 rounded-xl text-[12.5px] font-semibold leading-snug ${
                            activeRoom.soldOut
                              ? 'bg-[#bb1e07]/10 text-[#941705] border border-[#bb1e07]/20'
                              : 'bg-[#B7FFBF]/50 text-[#111111] border border-[#0aa3a9]/20'
                          }`}
                        >
                          <span
                            className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                              activeRoom.soldOut ? 'bg-[#bb1e07]' : 'bg-[#0aa3a9]'
                            }`}
                            aria-hidden="true"
                          />
                          <span>{activeRoom.offerBanner}</span>
                        </div>
                      )}
                      <p className="mt-5 text-[15px] sm:text-[16px] leading-[1.6] text-[#262523]">
                        {activeRoom.description}
                      </p>
                    </div>

                    <div className="mt-8 flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() =>
                          onBookRoom(
                            property,
                            matchedPropertyRoom,
                            !activeRoom.available,
                            promoCode.trim().toUpperCase(),
                            checkIn || undefined,
                            guests
                          )
                        }
                        className="group inline-flex items-center gap-2.5 px-7 py-3.5 rounded-full bg-[#bb1e07] hover:bg-[#941705] text-white text-[12px] font-bold uppercase tracking-[0.06em] transition-all duration-200 cursor-pointer"
                      >
                        {activeRoom.available
                          ? 'Book your room now'
                          : activeRoom.soldOut
                          ? 'Sold out · Join waitlist'
                          : 'Join waiting list'}
                        <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setTour360Modal({
                            title: `${activeRoom.name} — 360° Virtual Tour`,
                            photos: activeRoom.photos,
                          })
                        }
                        className="inline-flex items-center gap-1.5 px-6 py-3.5 rounded-full border border-black/20 bg-transparent hover:bg-white text-[12px] font-bold uppercase tracking-[0.06em] text-[#111111] transition-colors cursor-pointer"
                      >
                        <Compass className="w-3.5 h-3.5 text-[#0aa3a9]" />
                        View in 360°
                      </button>

                      {activeRoom.floorPlanUrl && (
                        <button
                          type="button"
                          onClick={() =>
                            setFloorPlanRoom({ name: activeRoom.name, url: activeRoom.floorPlanUrl! })
                          }
                          className="px-6 py-3.5 rounded-full border border-black/20 bg-transparent hover:bg-white text-[12px] font-bold uppercase tracking-[0.06em] text-[#111111] transition-colors cursor-pointer"
                        >
                          Floor plan
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="md:col-span-5 md:pl-4">
                    <p className="text-[13px] font-semibold text-[#111111]">Starting at</p>
                    <p className="font-display text-[30px] sm:text-[34px] font-semibold text-[#111111] tabular-nums leading-tight mt-0.5 flex flex-wrap items-baseline gap-x-2">
                      {activeRoom.originalMonthlyPrice && (
                        <span className="text-[20px] sm:text-[22px] font-medium line-through text-[#8A8580]">
                          {activeRoom.originalMonthlyPrice.toLocaleString('en-US')} {property.currency}
                        </span>
                      )}
                      <span>
                        {activeRoom.monthlyPrice.toLocaleString('en-US')} {property.currency}
                      </span>
                      <span className="text-[14px] font-medium text-[#262523]">
                        {property.isHotel ? 'per night' : 'per month'}
                      </span>
                    </p>
                    {activeRoom.perPerson && !property.isHotel && (
                      <p className="text-[13px] font-semibold text-[#57534E] mt-0.5">
                        per person
                      </p>
                    )}
                    {!property.isHotel && (
                      <p className="text-[13.5px] font-bold text-[#111111] mt-1">
                        Utilities included
                      </p>
                    )}

                    <ul className="mt-5 space-y-2.5 text-[14px] sm:text-[15px] text-[#262523]">
                      {activeRoom.amenities.map((item) => {
                        const AmenityIcon = getRoomAmenityIcon(item);
                        return (
                          <li key={item} className="flex items-center gap-3">
                            <AmenityIcon className="w-4 h-4 text-[#57534E] shrink-0" />
                            <span>{item}</span>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </div>

                {/* Live Availability & Pricing Table ("Booking.") */}
                <div className="px-6 sm:px-10 pt-6 sm:pt-8 pb-10 sm:pb-12">
                  <h4 className="font-display text-[32px] sm:text-[42px] font-semibold tracking-[-0.03em] text-[#111111] mb-6">
                    Booking.
                  </h4>

                  <div className="hidden sm:grid grid-cols-[1fr_1fr_1fr_auto] gap-4 pb-3 border-b-2 border-[#111111] text-[12px] font-bold uppercase tracking-[0.06em] text-[#111111] pr-3">
                    <span>Start.</span>
                    <span>End.</span>
                    <span>Price.</span>
                    <span className="w-[126px]" aria-hidden="true" />
                  </div>

                  <div className="max-h-[340px] overflow-y-auto divide-y divide-black/10 pr-2">
                    {getRoomBookingSlots(activeRoom, property).map((slot) => (
                      <div
                        key={slot.id}
                        className="py-4 sm:py-5 grid grid-cols-1 sm:grid-cols-[1fr_1fr_1fr_auto] gap-3 sm:gap-4 items-center transition-colors hover:bg-black/[0.025] px-1 rounded-lg"
                      >
                        <div className="flex items-center gap-2.5 text-[14px] font-medium text-[#3F3C39] tabular-nums">
                          <Calendar className="w-4 h-4 text-[#57534E] shrink-0" />
                          <span className="sm:hidden text-[11px] uppercase tracking-wider text-[#8A8580] mr-1">
                            Start:
                          </span>
                          <span>{slot.startLabel}</span>
                        </div>

                        <div className="flex items-center gap-2.5 text-[14px] font-medium text-[#3F3C39] tabular-nums">
                          <Calendar className="w-4 h-4 text-[#57534E] shrink-0" />
                          <span className="sm:hidden text-[11px] uppercase tracking-wider text-[#8A8580] mr-1">
                            End:
                          </span>
                          <span>{slot.endLabel}</span>
                        </div>

                        <div className="text-[14px] sm:text-[15px] font-semibold text-[#111111] tabular-nums">
                          {slot.priceLabel}
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            onBookRoom(
                              property,
                              matchedPropertyRoom,
                              !activeRoom.available,
                              promoCode.trim().toUpperCase(),
                              slot.startIso,
                              guests,
                              slot.endIso
                            )
                          }
                          className="w-full sm:w-[126px] inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-[#bb1e07] hover:bg-[#941705] text-white text-[11px] font-bold uppercase tracking-[0.06em] transition-all duration-200 hover:scale-[1.03] cursor-pointer whitespace-nowrap"
                        >
                          {activeRoom.available ? 'Book now' : 'Waitlist'}
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 2. Find us (Mint Band) */}
      <section id="loc-location" className="scroll-mt-[112px] bg-[#B7FFBF] rounded-3xl py-12 sm:py-16 px-6 sm:px-10">
        <div>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 space-y-4">
              <h2 className="font-display text-3xl sm:text-[2rem] font-bold text-[#111111]">
                Find us
              </h2>
              <div className="space-y-3.5 text-sm sm:text-[15px] font-semibold text-[#111111]">
                <a
                  href={detail.mapLinkUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-start gap-3 hover:underline"
                >
                  <span className="w-7 h-7 rounded-full bg-[#111111] text-white flex items-center justify-center shrink-0 mt-0.5">
                    <MapPin className="w-3.5 h-3.5" />
                  </span>
                  <span>{property.address}</span>
                </a>
                <a
                  href={`mailto:${detail.email}`}
                  className="flex items-center gap-3 hover:underline"
                >
                  <span className="w-7 h-7 rounded-full bg-[#111111] text-white flex items-center justify-center shrink-0">
                    <Mail className="w-3.5 h-3.5" />
                  </span>
                  <span>{detail.email}</span>
                </a>
                <a
                  href={`tel:${detail.phone.replace(/\s+/g, '')}`}
                  className="flex items-center gap-3 hover:underline"
                >
                  <span className="w-7 h-7 rounded-full bg-[#111111] text-white flex items-center justify-center shrink-0">
                    <Phone className="w-3.5 h-3.5" />
                  </span>
                  <span>{detail.phone}</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-7">
              <a
                href={detail.mapLinkUrl}
                target="_blank"
                rel="noreferrer"
                className="block relative rounded-2xl overflow-hidden bg-[#DCE8EE] h-[220px] sm:h-[260px] shadow-sm border border-black/10 group"
              >
                <iframe
                  title={`Map showing ${property.name}`}
                  src={`https://www.openstreetmap.org/export/embed.html?bbox=${(detail.mapLon - 0.025).toFixed(4)}%2C${(detail.mapLat - 0.015).toFixed(4)}%2C${(detail.mapLon + 0.025).toFixed(4)}%2C${(detail.mapLat + 0.015).toFixed(4)}&layer=mapnik&marker=${detail.mapLat.toFixed(4)}%2C${detail.mapLon.toFixed(4)}`}
                  loading="lazy"
                  className="w-full h-full border-0 pointer-events-none"
                />
                <div className="absolute bottom-3 right-3 px-3.5 py-2 rounded-full bg-white/95 text-[#111111] text-[11px] font-bold inline-flex items-center gap-1.5 shadow-md group-hover:bg-[#111111] group-hover:text-white transition-colors">
                  Open in Maps
                  <ExternalLink className="w-3.5 h-3.5" />
                </div>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Shared Spaces 3D Tour Preview */}
      <section className="py-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          <div className="lg:col-span-7">
            <div className="relative rounded-2xl overflow-hidden bg-[#201F1F] aspect-[16/9] group">
              <ResilientImage
                src={detail.sharedSpacePreviewUrl}
                alt={detail.sharedSpaceTitle}
                className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-black/25 flex items-center justify-center">
                <button
                  type="button"
                  onClick={() =>
                    setTour360Modal({
                      title: detail.sharedSpaceTitle,
                      photos: [detail.sharedSpacePreviewUrl, ...activeRoom.photos],
                    })
                  }
                  aria-label="Launch 3D tour of shared spaces"
                  className="w-16 h-16 rounded-full bg-white/95 hover:bg-[#bb1e07] text-[#111111] hover:text-white shadow-xl flex items-center justify-center transition-colors cursor-pointer"
                >
                  <Play className="w-6 h-6 ml-0.5 fill-current" />
                </button>
              </div>
            </div>
            <div className="mt-2.5 flex items-center justify-between gap-4 text-[11px] text-[#57534E]">
              <p>
                <strong className="text-[#111111]">Disclaimer:</strong> This image is for illustrative purposes only, room shapes and layouts may differ.
              </p>
              <button
                type="button"
                onClick={handleCopyTourUrl}
                className="inline-flex items-center gap-1 font-semibold hover:text-[#111111] shrink-0 cursor-pointer"
              >
                <Copy className="w-3.5 h-3.5" />
                {copiedTour ? 'Copied!' : 'Copy URL'}
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 max-w-md">
            <h2 className="font-display text-2xl sm:text-[2rem] font-bold tracking-[-0.025em] leading-[1.15] text-[#111111]">
              {detail.sharedSpaceTitle}
            </h2>
            <div className="mt-4 space-y-3 text-sm text-[#3F3C39] leading-relaxed">
              {detail.sharedSpaceCopy.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3a. House Culture, Manifesto & Ideals */}
      <section id="loc-culture" className="scroll-mt-[112px] pt-10 border-t border-[#EFEEEA]">
        <Reveal>
          <div className="border-t border-[#111111]/35 pt-4 mb-8 flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-[0.12em] text-[#201F1F]">
            <span className="inline-flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#111111]" aria-hidden="true" />
              House Culture &amp; Ideals
            </span>
            <span>{detail.culture.houseArchetype}</span>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 xl:gap-12 items-start">
            {/* Editorial Manifesto Copy */}
            <div className="xl:col-span-7 space-y-5">
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#077b80]">
                {detail.culture.inspiredBy}
              </p>
              <h2 className="font-display text-3xl sm:text-[2.4rem] font-bold tracking-[-0.03em] leading-[1.09] text-[#111111]">
                {detail.culture.manifestoTitle}
              </h2>
              <div className="space-y-4 text-[15px] sm:text-base text-[#2D2A26] leading-[1.7] max-w-2xl">
                {detail.culture.paragraphs.map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>

              <div className="pt-2">
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#57534E] mb-2.5">
                  Who lives under this roof
                </p>
                <div className="flex flex-wrap gap-2">
                  {detail.culture.whoLivesHere.map((role) => (
                    <span
                      key={role}
                      className="px-3.5 py-1.5 rounded-full bg-[#E9FFED] border border-[#0aa3a9]/20 text-xs font-semibold text-[#111111]"
                    >
                      {role}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* 3 House Ideals Column */}
            <div className="xl:col-span-5 space-y-3.5">
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#57534E]">
                What we stand for
              </p>
              {detail.culture.ideals.map((ideal, idx) => (
                <div
                  key={ideal.title}
                  className="rounded-2xl bg-[#F6F5F1] border border-[#EFEEEA] p-5 flex items-start gap-4"
                >
                  <span className="font-display text-xs font-extrabold text-[#bb1e07] tabular-nums pt-0.5 shrink-0">
                    0{idx + 1}
                  </span>
                  <div>
                    <h3 className="font-display text-base font-bold text-[#111111]">
                      {ideal.title}
                    </h3>
                    <p className="text-xs sm:text-[13px] text-[#57534E] leading-relaxed mt-1">
                      {ideal.note}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </section>

      {/* 3b. History & Key Activities Section */}
      <section id="loc-history" className="scroll-mt-[112px] rounded-3xl bg-[#F6F5F1] border border-[#EFEEEA] p-6 sm:p-10 lg:p-12">
        <Reveal>
          <div className="border-t border-[#111111]/35 pt-4 mb-8 flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-[0.12em] text-[#201F1F]">
            <span className="inline-flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#111111]" aria-hidden="true" />
              History &amp; Key Activities
            </span>
            <span>{detail.history.eraBadge}</span>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 xl:gap-10 items-start">
            <div className="xl:col-span-5 space-y-4">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E9FFED] border border-[#0aa3a9]/20 text-[11px] font-semibold text-[#077b80]">
                <Landmark className="w-3.5 h-3.5" />
                {property.city} · {property.countryName}
              </div>
              <h2 className="font-display text-2xl sm:text-[2.1rem] font-bold tracking-[-0.025em] leading-[1.12] text-[#111111]">
                {detail.history.headline}
              </h2>
              <p className="text-sm sm:text-[15px] text-[#3F3C39] leading-relaxed">
                {detail.history.heritageParagraph}
              </p>
              <p className="text-sm text-[#57534E] leading-relaxed">
                {detail.history.tradeConnection}
              </p>

              <div className="flex flex-wrap gap-2 pt-2">
                {detail.history.ignitionTags.map((tag) => (
                  <span
                    key={tag}
                    className="px-3 py-1 rounded-full bg-white border border-[#D9D6D2] text-[11px] font-semibold text-[#201F1F]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <div className="xl:col-span-7 space-y-5">
              {/* 3 Heritage & Hub Snapshot Facts */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {detail.history.keyStats.map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-2xl bg-white border border-[#EFEEEA] p-4"
                  >
                    <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#57534E]">
                      {stat.label}
                    </p>
                    <p className="font-display text-base font-bold text-[#111111] mt-1">
                      {stat.value}
                    </p>
                  </div>
                ))}
              </div>

              {/* 4 Key Weekly & Monthly Activities */}
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#57534E] mb-3">
                  Signature local &amp; house activities
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {detail.history.activities.map((activity) => (
                    <div
                      key={activity.title}
                      className="rounded-2xl bg-white border border-[#EFEEEA] p-5 flex flex-col gap-2 hover:border-[#0aa3a9]/40 transition-colors"
                    >
                      <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.1em] text-[#077b80]">
                        <Clock className="w-3 h-3" />
                        {activity.cadence}
                      </span>
                      <h3 className="font-display text-base font-bold text-[#111111]">
                        {activity.title}
                      </h3>
                      <p className="text-xs sm:text-[13px] text-[#57534E] leading-relaxed">
                        {activity.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* 3c. Experiences & Programming */}
      <section id="loc-programming" className="scroll-mt-[112px] pt-10 border-t border-[#EFEEEA]">
        <Reveal>
          <div className="border-t border-[#111111]/35 pt-4 mb-8 flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold uppercase tracking-[0.12em] text-[#201F1F]">
            <span className="inline-flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#111111]" aria-hidden="true" />
              Experiences &amp; Programming
            </span>
            <span>Part of the global Ollur network</span>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-8">
            <div className="max-w-2xl">
              <h2 className="font-display text-2xl sm:text-[2.2rem] font-bold tracking-[-0.025em] leading-[1.1] text-[#111111]">
                Built around rhythm, cohorts, and real connection.
              </h2>
              <p className="mt-2.5 text-sm sm:text-[15px] text-[#57534E] leading-relaxed">
                {detail.culture.programmingIntro}
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenContact}
              className="self-start lg:self-auto px-5 py-2.5 rounded-full border border-[#111111]/20 hover:border-[#111111] text-[#111111] text-xs font-bold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              Ask about next cohort
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {detail.culture.experiences.map((exp) => (
              <div
                key={exp.title}
                className="rounded-2xl border border-[#EFEEEA] bg-white p-6 flex flex-col justify-between gap-3 hover:border-[#111111]/20 transition-colors"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-[0.12em] ${
                        exp.tag === 'Ritual'
                          ? 'bg-[#B7FFBF]/60 text-[#111111]'
                          : exp.tag === 'Cohort'
                          ? 'bg-[#0aa3a9]/15 text-[#077b80]'
                          : exp.tag === 'Culture'
                          ? 'bg-[#bb1e07]/10 text-[#941705]'
                          : 'bg-[#F6F5F1] text-[#3F3C39]'
                      }`}
                    >
                      {exp.tag}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#57534E]">
                      <CalendarDays className="w-3 h-3 text-[#0aa3a9]" />
                      {exp.schedule}
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-bold text-[#111111]">
                    {exp.title}
                  </h3>
                  <p className="text-sm text-[#57534E] leading-relaxed">
                    {exp.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Seasonal Signature Moments */}
          <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
            {detail.culture.seasonalMoments.map((moment) => (
              <div
                key={moment.title}
                className="rounded-2xl bg-[#E9FFED] border border-[#0aa3a9]/15 px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#077b80]">
                    {moment.season}
                  </p>
                  <h4 className="font-display text-base font-bold text-[#111111] mt-0.5">
                    {moment.title}
                  </h4>
                  <p className="text-xs sm:text-[13px] text-[#3F3C39] leading-relaxed mt-1">
                    {moment.note}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* Interactive Events & Programming Calendar */}
          <EventsCalendar mode="location" property={property} user={user} />
        </Reveal>
      </section>

      {/* 4. FEATURES Grid */}
      <section id="loc-features" className="scroll-mt-[112px] pt-10 border-t border-[#EFEEEA]">
        <h2 className="font-display text-2xl sm:text-[2rem] font-bold uppercase tracking-tight text-[#111111] mb-8">
          Features
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-6">
          {detail.features.map((feat) => {
            const Icon = FEATURE_ICON_MAP[feat.iconName as keyof typeof FEATURE_ICON_MAP] || Wifi;
            return (
              <div
                key={feat.id}
                className="rounded-xl overflow-hidden bg-[#EFEEEA] flex flex-col"
              >
                <div className="aspect-[16/10] w-full overflow-hidden bg-[#E5E3DF]">
                  <ResilientImage
                    src={feat.imageUrl}
                    alt={feat.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="p-4 flex items-start gap-3">
                  <span className="w-8 h-8 rounded-full bg-[#0aa3a9] text-white flex items-center justify-center shrink-0 mt-0.5">
                    <Icon className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-display text-[14px] font-bold text-[#111111] leading-snug">
                      {feat.title}
                    </h3>
                    <p className="text-xs text-[#57534E] mt-0.5 leading-relaxed">
                      {feat.subtitle}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-10 text-center">
          <button
            type="button"
            onClick={() => onBookRoom(property, matchedPropertyRoom, !activeRoom.available)}
            className="px-7 py-3 rounded-full bg-[#bb1e07] hover:bg-[#941705] text-white text-[11px] font-bold uppercase tracking-[0.06em] transition-colors cursor-pointer"
          >
            Book Your Room
          </button>
        </div>
      </section>

      {/* 5. Impact Bento Grid */}
      <section className="py-4">
        <h2 className="font-display text-3xl sm:text-[2.25rem] font-bold tracking-tight text-[#111111] mb-8">
          We’ve made a lasting impact on our residents
        </h2>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          <div className="lg:col-span-6 flex flex-col gap-4">
            <div className="bg-[#EFEEEA] rounded-2xl p-8 sm:p-10 flex-1 flex flex-col justify-between">
              <div className="font-display text-6xl leading-none text-[#0aa3a9] select-none mb-2">
                &ldquo;
              </div>
              <p className="text-lg sm:text-[21px] leading-snug text-[#201F1F]">
                {detail.impactQuote}
              </p>
              <p className="mt-6 text-sm font-medium text-[#3F3C39]">{detail.impactAuthor}</p>
            </div>
            <div className="aspect-[16/9] rounded-2xl overflow-hidden bg-[#EFEEEA]">
              <ResilientImage
                src={detail.impactImageUrl}
                alt={`Residents outside Ollur ${property.name}`}
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="lg:col-span-3 flex flex-col gap-4">
            {/* 94% Mint Highlight Card */}
            <div className="bg-[#B7FFBF] rounded-2xl p-6 sm:p-7 flex-1 flex flex-col justify-between min-h-[210px]">
              <div className="w-16 h-12">
                <BuildingSketch code={property.code} name={property.name} />
              </div>
              <div className="mt-8">
                <p className="font-display text-5xl font-normal text-[#111111] tabular-nums leading-none">
                  {detail.impactStats[0].value}
                </p>
                <p className="mt-2 text-xs text-[#201F1F]/80 leading-relaxed">
                  {detail.impactStats[0].label}
                </p>
              </div>
            </div>

            <div className="bg-[#EFEEEA] rounded-2xl p-6 sm:p-7 flex-1 flex flex-col justify-between min-h-[210px]">
              <span className="w-9 h-9 rounded-full border border-[#0aa3a9]/50 text-[#0aa3a9] flex items-center justify-center">
                <Shield className="w-4 h-4" />
              </span>
              <div className="mt-8">
                <p className="font-display text-5xl font-normal text-[#111111] tabular-nums leading-none">
                  {detail.impactStats[2].value}
                </p>
                <p className="mt-2 text-xs text-[#57534E] leading-relaxed">
                  {detail.impactStats[2].label}
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-3 flex flex-col gap-4">
            <div className="bg-[#EFEEEA] rounded-2xl p-6 sm:p-7 flex-1 flex flex-col justify-between min-h-[175px]">
              <span className="w-9 h-9 rounded-full border border-[#0aa3a9]/50 text-[#0aa3a9] flex items-center justify-center">
                <Home className="w-4 h-4" />
              </span>
              <div className="mt-6">
                <p className="font-display text-4xl sm:text-5xl font-normal text-[#111111] tabular-nums leading-none">
                  {detail.impactStats[1].value}
                </p>
                <p className="mt-2 text-xs text-[#57534E] leading-relaxed">
                  {detail.impactStats[1].label}
                </p>
              </div>
            </div>

            <div className="bg-[#EFEEEA] rounded-2xl p-6 sm:p-7 flex-1 flex flex-col justify-between min-h-[175px]">
              <span className="w-9 h-9 rounded-full border border-[#0aa3a9]/50 text-[#0aa3a9] flex items-center justify-center">
                <BedDouble className="w-4 h-4" />
              </span>
              <div className="mt-6">
                <p className="font-display text-4xl sm:text-5xl font-normal text-[#111111] tabular-nums leading-none">
                  {detail.impactStats[3].value}
                </p>
                <p className="mt-2 text-xs text-[#57534E] leading-relaxed">
                  {detail.impactStats[3].label}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onBookRoom(property, matchedPropertyRoom, !activeRoom.available)}
              className="rounded-xl bg-[#bb1e07] hover:bg-[#941705] text-white px-5 py-4 flex items-center justify-between transition-colors text-xs font-bold tracking-wide cursor-pointer"
            >
              <span>Book Now</span>
              <span className="w-7 h-7 rounded-full border border-white/60 flex items-center justify-center shrink-0">
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* 6. Live Google Reviews (Firestore) */}
      <div id="loc-reviews" className="scroll-mt-[112px]">
        <ReviewsSection user={user} />
      </div>

      {/* 7. A day in my life (Teal Band) */}
      <section className="bg-[#0aa3a9] text-[#111111] rounded-3xl py-12 sm:py-16 px-6 sm:px-10">
        <div>
          <h2 className="font-display text-2xl sm:text-[2.1rem] font-bold tracking-tight text-[#111111] max-w-4xl mb-8">
            {detail.dayInLifeTitle}
          </h2>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start mb-10">
            <div className="lg:col-span-4">
              <div className="aspect-[4/4.3] rounded-2xl overflow-hidden bg-black/10">
                <ResilientImage
                  src={detail.dayInLifeImageUrl}
                  alt={`Student life at Ollur ${property.name}`}
                  className="w-full h-full object-cover object-top"
                />
              </div>
            </div>
            <div className="lg:col-span-8 relative pt-2">
              <span
                aria-hidden="true"
                className="font-display text-[88px] sm:text-[120px] leading-none text-white/25 absolute -top-6 sm:-top-10 -left-1 sm:-left-4 select-none pointer-events-none"
              >
                &ldquo;
              </span>
              <blockquote className="relative z-10 italic text-base sm:text-xl leading-relaxed text-[#111111]">
                {detail.dayInLifeQuote}
              </blockquote>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {detail.dayInLifeGallery.map((item) => (
              <figure key={item.title} className="flex flex-col">
                <div className="aspect-square rounded-xl overflow-hidden bg-black/10 mb-2">
                  <ResilientImage
                    src={item.imageUrl}
                    alt={item.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <figcaption className="font-display text-xs font-bold leading-snug text-[#111111]">
                  {item.title}
                </figcaption>
              </figure>
            ))}
          </div>

          <div className="mt-10 text-center">
            <button
              type="button"
              onClick={() => onBookRoom(property, matchedPropertyRoom, !activeRoom.available)}
              className="px-7 py-3 rounded-full bg-[#bb1e07] hover:bg-[#941705] text-white text-[11px] font-bold uppercase tracking-[0.06em] transition-colors cursor-pointer"
            >
              Book Your Room
            </button>
          </div>
        </div>
      </section>

      {/* 8. FAQs Accordion */}
      <section className="max-w-4xl mx-auto py-4">
        <h2 className="font-display text-3xl sm:text-[2.25rem] font-bold tracking-tight text-[#111111] mb-8">
          FAQs
        </h2>

        <div className="divide-y divide-[#111111]/15 border-y border-[#111111]/15">
          {detail.faqs.map((faq) => {
            const isOpen = openFaqId === faq.id;
            return (
              <div key={faq.id}>
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                  className="w-full py-5 flex items-center justify-between gap-4 text-left cursor-pointer hover:text-[#bb1e07] transition-colors"
                >
                  <span className="font-display text-base sm:text-lg font-bold text-[#111111]">
                    {faq.question}
                  </span>
                  <Plus
                    className={`w-5 h-5 shrink-0 text-[#111111] transition-transform duration-200 ${
                      isOpen ? 'rotate-45 text-[#bb1e07]' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="pb-5 text-sm text-[#57534E] leading-relaxed max-w-3xl">
                    {faq.answer}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-8 text-center">
          <button
            type="button"
            onClick={onViewAllFaqs}
            className="px-6 py-2.5 rounded-full bg-[#bb1e07] hover:bg-[#941705] text-white text-[10px] font-bold uppercase tracking-[0.1em] transition-colors cursor-pointer"
          >
            View All FAQs
          </button>
        </div>
      </section>

      {/* 9. Meet the Managers */}
      <section id="loc-team" className="scroll-mt-[112px] pt-10 border-t border-[#EFEEEA]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-4 space-y-5">
            <h2 className="font-display text-3xl sm:text-[2.1rem] font-bold tracking-tight leading-[1.1] text-[#111111]">
              {detail.managersTitle}
            </h2>
            <p className="text-xs sm:text-sm text-[#3F3C39] leading-relaxed">
              {detail.managersIntro}
            </p>
            <div className="text-xs text-[#3F3C39] space-y-1">
              <p className="font-bold text-[#111111]">Office Hours</p>
              {detail.officeHours.map((line) => (
                <p key={line}>{line}</p>
              ))}
              <p className="pt-2 font-medium text-[#111111]">{detail.phone}</p>
              <p className="font-medium text-[#111111]">{detail.email}</p>
            </div>
            <button
              type="button"
              onClick={onOpenContact}
              className="px-6 py-2.5 rounded-full bg-[#bb1e07] hover:bg-[#941705] text-white text-[10px] font-bold uppercase tracking-[0.1em] transition-colors cursor-pointer"
            >
              Email Us
            </button>
          </div>

          <div className="lg:col-span-8 divide-y divide-[#EFEEEA]">
            {detail.managers.map((m) => (
              <div key={m.name} className="py-6 first:pt-0 grid grid-cols-1 sm:grid-cols-12 gap-6 items-start">
                <div className="sm:col-span-4">
                  <DottedAvatar
                    name={m.name}
                    photoUrl={m.photoUrl}
                    tone={m.avatarTone || 'stone'}
                    alt={`${m.name} — ${m.role}`}
                  />
                </div>
                <div className="sm:col-span-8 space-y-3">
                  <div>
                    <h3 className="font-display text-lg font-bold text-[#111111]">{m.name}</h3>
                    <p className="text-xs font-semibold text-[#57534E]">{m.role}</p>
                  </div>
                  {m.qa.map((item) => (
                    <div key={item.question} className="text-xs leading-relaxed text-[#3F3C39]">
                      <p className="font-bold text-[#111111] mb-1">{item.question}</p>
                      <p>{item.answer}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 10. How we have fun (Teal Band) */}
      <section className="bg-[#0aa3a9] text-[#111111] rounded-3xl py-12 sm:py-16 px-6 sm:px-10">
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-4">
            <h2 className="font-display text-3xl sm:text-[2.1rem] font-bold tracking-tight leading-[1.1] text-[#111111]">
              {detail.funTitle}
            </h2>
            <button
              type="button"
              onClick={() => onBookRoom(property, matchedPropertyRoom, !activeRoom.available)}
              className="mt-6 px-6 py-2.5 rounded-full bg-[#bb1e07] hover:bg-[#941705] text-white text-[10px] font-bold uppercase tracking-[0.1em] transition-colors cursor-pointer"
            >
              Book Your Room
            </button>
          </div>

          <div className="lg:col-span-3 flex flex-col gap-4">
            {detail.funPhotos.map((url, idx) => (
              <div key={url} className="aspect-[16/10] rounded-xl overflow-hidden bg-black/15 relative">
                <ResilientImage src={url} alt={`Ollur event ${idx + 2}`} className="w-full h-full object-cover" />
                <span className="absolute top-2 left-2 w-6 h-6 rounded-full bg-[#bb1e07] text-white text-[10px] font-bold flex items-center justify-center">
                  0{idx + 2}
                </span>
              </div>
            ))}
          </div>

          <div className="lg:col-span-5 space-y-6">
            {detail.funItems.map((item) => (
              <div key={item.title}>
                <h3 className="font-display text-sm font-extrabold uppercase tracking-[0.06em] text-[#111111]">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-xs sm:text-[13px] leading-relaxed text-[#111111]/85">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 11. Getting around */}
      <section id="loc-area" className="scroll-mt-[112px] py-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-4">
            <h2 className="font-display text-2xl sm:text-[2rem] font-bold tracking-tight leading-[1.15] text-[#111111]">
              {detail.gettingAroundTitle}
            </h2>
            <a
              href={detail.mapLinkUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#bb1e07] hover:bg-[#941705] text-white text-[10px] font-bold uppercase tracking-[0.1em] transition-colors"
            >
              View on Map
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-8">
            {detail.distances.map((dist) => {
              const Icon = DISTANCE_ICON_MAP[dist.iconName];
              return (
                <div key={dist.label} className="flex items-start gap-3.5">
                  <span className="w-8 h-8 rounded-full bg-[#0aa3a9] text-white flex items-center justify-center shrink-0 mt-0.5">
                    <Icon className="w-4 h-4" />
                  </span>
                  <div>
                    <p className="text-xs font-medium text-[#57534E]">{dist.label}</p>
                    <p className="font-display text-3xl sm:text-[42px] font-bold tracking-[-0.03em] leading-[1.08] text-[#111111] tabular-nums mt-1">
                      {dist.time}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 12. Inside Region Highlights (Dark Band) */}
      <section className="bg-[#232221] text-white rounded-3xl py-12 sm:py-16 px-6 sm:px-10">
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-4">
            <h2 className="font-display text-3xl sm:text-[2.1rem] font-bold tracking-tight leading-[1.1] text-white">
              {detail.favouriteThingsTitle}
            </h2>
            <button
              type="button"
              onClick={() => onBookRoom(property, matchedPropertyRoom, !activeRoom.available)}
              className="mt-6 px-6 py-2.5 rounded-full bg-[#bb1e07] hover:bg-[#941705] text-white text-[10px] font-bold uppercase tracking-[0.1em] transition-colors cursor-pointer"
            >
              Book Your Stay Now
            </button>
          </div>

          <div className="lg:col-span-8 space-y-6">
            {detail.favouriteThings.map((spot) => (
              <div
                key={spot.number}
                className="flex flex-col sm:flex-row gap-5 items-start"
              >
                <div className="relative w-full sm:w-[190px] aspect-[16/10] rounded-xl overflow-hidden bg-white/10 shrink-0">
                  <ResilientImage
                    src={spot.imageUrl}
                    alt={spot.title}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-2 left-2 w-6 h-6 rounded-full bg-[#bb1e07] text-white text-[10px] font-bold flex items-center justify-center">
                    {spot.number}
                  </span>
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-white">{spot.title}</h3>
                  <p className="mt-1.5 text-xs sm:text-[13px] leading-relaxed text-white/75 max-w-xl">
                    {spot.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

        </div>
      </div>

      {/* 13. Other Locations (Mint Band) */}
      <section className="bg-[#B7FFBF] py-14 sm:py-20">
        <div className="max-w-[1720px] mx-auto px-5 sm:px-8 lg:px-10">
          <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#111111]/75 mb-4">
            43 outposts across 10 global regions
          </p>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-8">
            <h2 className="font-display text-3xl sm:text-[2.1rem] font-bold tracking-tight text-[#111111] max-w-md leading-[1.12]">
              Not what you’re looking for? Explore our other outposts
            </h2>
            <div className="flex flex-wrap items-center gap-2">
              {COUNTRY_FILTERS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => {
                    setOtherCountry(c);
                    otherTrackRef.current?.scrollTo({ left: 0, behavior: 'smooth' });
                  }}
                  className={`px-3.5 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-[0.06em] border transition-colors cursor-pointer ${
                    otherCountry === c
                      ? 'bg-[#111111] border-[#111111] text-white'
                      : 'bg-white/85 border-[#111111]/15 text-[#111111] hover:bg-white'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div
            ref={otherTrackRef}
            className="flex gap-4 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-2"
          >
            {otherLocations.map((loc) => (
              <button
                key={loc.code}
                type="button"
                onClick={() => onSelectProperty(loc)}
                className="group snap-start shrink-0 w-[78vw] max-w-[260px] sm:w-[245px] h-[310px] bg-white rounded-xl p-5 flex flex-col justify-between text-left border border-black/5 hover:border-black/25 transition-colors cursor-pointer"
              >
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-[#57534E]">
                    {loc.country}
                  </p>
                  {loc.isNew && (
                    <p className="text-[10px] text-[#57534E] leading-snug mt-0.5 line-clamp-1">
                      {loc.address}
                    </p>
                  )}
                </div>

                <div className="w-full h-[155px] flex items-end justify-center my-auto px-1 group-hover:scale-[1.03] transition-transform duration-200">
                  <BuildingSketch code={loc.code} name={loc.name} />
                </div>

                <h3 className="font-display text-lg font-bold text-[#111111] leading-tight">
                  {loc.name}
                </h3>
              </button>
            ))}
          </div>

          <div className="mt-5 flex items-center justify-end gap-2">
            <button
              type="button"
              aria-label="Scroll other locations left"
              onClick={() => otherTrackRef.current?.scrollBy({ left: -300, behavior: 'smooth' })}
              className="w-8 h-8 rounded-full border border-[#111111]/25 hover:bg-white text-[#111111] flex items-center justify-center cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              aria-label="Scroll other locations right"
              onClick={() => otherTrackRef.current?.scrollBy({ left: 300, behavior: 'smooth' })}
              className="w-8 h-8 rounded-full bg-[#111111] hover:bg-[#bb1e07] text-white flex items-center justify-center cursor-pointer"
            >
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </section>

      {/* Lightbox Modal */}
      {lightboxUrl && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLightboxUrl(null)}
        >
          <button
            type="button"
            aria-label="Close photo preview"
            onClick={() => setLightboxUrl(null)}
            className="absolute top-5 right-5 w-10 h-10 rounded-full bg-white text-[#111111] flex items-center justify-center cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={lightboxUrl}
            alt="Property gallery preview"
            referrerPolicy="no-referrer"
            onClick={(e) => e.stopPropagation()}
            className="max-w-full max-h-[88vh] rounded-xl object-contain shadow-2xl"
          />
        </div>
      )}

      {/* Floor Plan Modal */}
      {floorPlanRoom && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setFloorPlanRoom(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-2xl max-w-3xl w-full p-6 relative"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-display text-lg font-bold text-[#111111]">
                {floorPlanRoom.name} — Floor Plan
              </h3>
              <button
                type="button"
                aria-label="Close floor plan"
                onClick={() => setFloorPlanRoom(null)}
                className="w-8 h-8 rounded-full bg-[#F6F5F1] hover:bg-[#EFEEEA] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <img
              src={floorPlanRoom.url}
              alt={`${floorPlanRoom.name} floor plan`}
              referrerPolicy="no-referrer"
              className="w-full max-h-[70vh] object-contain rounded-lg"
            />
          </div>
        </div>
      )}

      {/* 360° Interactive Virtual Tour Modal */}
      {tour360Modal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
          onClick={() => setTour360Modal(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-5xl"
          >
            <VirtualTourGallery
              roomName={tour360Modal.title}
              propertyName={property.name}
              roomPhotos={tour360Modal.photos}
              compact={false}
              onCloseModal={() => setTour360Modal(null)}
            />
          </div>
        </div>
      )}
    </div>
  );
}
