import { useEffect, useMemo, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import {
  ArrowLeft,
  ArrowUpDown,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Info,
  Loader2,
  MapPin,
  Search,
  Tag,
  User as UserIcon,
  Users,
  X,
} from 'lucide-react';
import {
  ALL_PROPERTIES,
  HOTEL_PROPERTIES,
  PROMO_CODES,
  STUDENT_PROPERTIES,
} from '../data/properties';
import { getLocationDetail, type RoomDetailSpec } from '../data/locationDetails';
import {
  db,
  generateDocId,
  handleFirestoreError,
  OperationType,
  signInWithGoogle,
} from '../firebase';
import type { Currency, Property, PropertyCode, RoomOption, StayType } from '../types';
import type { BookingModalInit } from './BookingModal';
import { ResilientImage } from './ResilientImage';
import { Reveal } from './Reveal';

interface BookingResultsPageProps {
  init: BookingModalInit | null;
  user: User | null;
  onExitHome: () => void;
  onOpenLocation: (property: Property) => void;
  onOpenPortal: (tab?: 'bookings' | 'waitlist') => void;
  onOpenContact: () => void;
  onOpenFaqs: () => void;
  onOpenPolicy: (policy: 'privacy' | 'terms' | 'cookies') => void;
  onSyncUrlParams: (init: BookingModalInit) => void;
}

type BookingStep = 2 | 3;
type RoomTypeFilter = 'All' | 'Single' | 'Studio' | 'Shared';
type SortOrder = 'price-asc' | 'price-desc';

const LANGUAGES = ['ENG', 'PL', 'DE', 'DA', 'ES'] as const;
type LangCode = (typeof LANGUAGES)[number];

interface ExtraOption {
  id: string;
  label: string;
  description: string;
  eurPrice: number;
  studentOnly?: boolean;
  oneTime: boolean;
}

const EXTRA_OPTIONS: ExtraOption[] = [
  {
    id: 'bedding-pack',
    label: 'Bedding & Towel Pack',
    description: 'Fresh duvet, pillow, linen set, and bath towels waiting in your room.',
    eurPrice: 65,
    oneTime: true,
  },
  {
    id: 'kitchen-kit',
    label: 'Kitchen Starter Kit',
    description: 'Pots, pan, cutlery, plates, mugs, and essentials ready on arrival.',
    eurPrice: 55,
    oneTime: true,
    studentOnly: true,
  },
  {
    id: 'bike-parking',
    label: 'Reserved Indoor Bike Spot',
    description: 'Secure keycard access rack in the residence bicycle hub.',
    eurPrice: 20,
    oneTime: true,
    studentOnly: true,
  },
  {
    id: 'early-checkin',
    label: 'Priority Early Check-In',
    description: 'Collect your keys from 10:00 AM on arrival day.',
    eurPrice: 35,
    oneTime: true,
  },
];

const STUDENT_TERMS = [
  { id: 'mar-jul-27', label: 'March 2027 – End of July 2027', checkIn: '2027-03-01', checkOut: '2027-07-31' },
  { id: 'mar-aug-27', label: 'March 2027 – End of August 2027', checkIn: '2027-03-01', checkOut: '2027-08-31' },
  { id: 'sep-jan-28', label: 'September 2027 – End of January 2028', checkIn: '2027-09-01', checkOut: '2028-01-31' },
  { id: 'sep-jul-28', label: 'September 2027 – End of July 2028', checkIn: '2027-09-01', checkOut: '2028-07-31' },
];

const ADMIN_FEES: Record<Currency, number> = {
  EUR: 85,
  PLN: 350,
  DKK: 750,
  SEK: 950,
};

const EUR_CONVERSION: Record<Currency, number> = {
  EUR: 1,
  PLN: 4.3,
  DKK: 7.45,
  SEK: 11.4,
};

function convertFromEur(eur: number, currency: Currency): number {
  const raw = eur * (EUR_CONVERSION[currency] || 1);
  if (currency === 'EUR') return Math.round(raw);
  return Math.round(raw / 5) * 5;
}

function formatWbeAmount(amount: number, currency: Currency): string {
  return `${amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} ${currency}`;
}

function formatWbeAmountPrefix(amount: number, currency: Currency): string {
  return `${currency} ${amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatShortDate(iso: string): string {
  const parts = iso.split('-');
  if (parts.length !== 3) return iso;
  return `${parts[2]}/${parts[1]}/${parts[0].slice(2)}`;
}

function formatReadableRange(startIso: string, endIso: string, isHotel: boolean): string {
  if (!isHotel) {
    const matched = STUDENT_TERMS.find((t) => t.checkIn === startIso && t.checkOut === endIso);
    if (matched) return matched.label;
  }
  const fmt = (iso: string) => {
    const d = new Date(`${iso}T00:00:00Z`);
    if (Number.isNaN(d.getTime())) return iso;
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' });
  };
  return `${fmt(startIso)} – ${fmt(endIso)}`;
}

function calcDaysBetween(start: string, end: string): number {
  const s = new Date(`${start}T00:00:00Z`).getTime();
  const e = new Date(`${end}T00:00:00Z`).getTime();
  if (Number.isNaN(s) || Number.isNaN(e) || e <= s) return 1;
  return Math.max(1, Math.round((e - s) / 86400000));
}

function classifyRoomType(roomName: string): Exclude<RoomTypeFilter, 'All'> {
  const lower = roomName.toLowerCase();
  if (lower.includes('2 person') || lower.includes('twin') || lower.includes('shared') || lower.includes('duo')) {
    return 'Shared';
  }
  if (lower.includes('studio') || lower.includes('apartment') || lower.includes('suite') || lower.includes('mezzanine')) {
    return 'Studio';
  }
  return 'Single';
}

function defaultDate(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

function BookingLogo() {
  return (
    <svg
      viewBox="0 0 180 28"
      className="w-[122px] sm:w-[140px] h-auto block"
      role="img"
      aria-label="Basecamp"
    >
      <text
        x="0"
        y="22"
        fill="#111111"
        fontFamily="Inter, system-ui, sans-serif"
        fontWeight="700"
        fontSize="26"
        letterSpacing="1.4"
      >
        BΛSECΛMP
      </text>
    </svg>
  );
}

function MiniFlag({ code }: { code: LangCode }) {
  if (code === 'PL') {
    return (
      <svg viewBox="0 0 28 20" className="w-[18px] h-[13px] rounded-[2px] shadow-[0_0_0_1px_rgba(0,0,0,0.1)] shrink-0" aria-hidden="true">
        <rect width="28" height="10" fill="#FFFFFF" />
        <rect y="10" width="28" height="10" fill="#DC143C" />
      </svg>
    );
  }
  if (code === 'DE') {
    return (
      <svg viewBox="0 0 28 20" className="w-[18px] h-[13px] rounded-[2px] shadow-[0_0_0_1px_rgba(0,0,0,0.1)] shrink-0" aria-hidden="true">
        <rect width="28" height="6.67" fill="#000000" />
        <rect y="6.67" width="28" height="6.67" fill="#DD0000" />
        <rect y="13.34" width="28" height="6.66" fill="#FFCE00" />
      </svg>
    );
  }
  if (code === 'DA') {
    return (
      <svg viewBox="0 0 28 20" className="w-[18px] h-[13px] rounded-[2px] shadow-[0_0_0_1px_rgba(0,0,0,0.1)] shrink-0" aria-hidden="true">
        <rect width="28" height="20" fill="#C60C30" />
        <rect x="8" width="3.5" height="20" fill="#FFFFFF" />
        <rect y="8.25" width="28" height="3.5" fill="#FFFFFF" />
      </svg>
    );
  }
  if (code === 'ES') {
    return (
      <svg viewBox="0 0 28 20" className="w-[18px] h-[13px] rounded-[2px] shadow-[0_0_0_1px_rgba(0,0,0,0.1)] shrink-0" aria-hidden="true">
        <rect width="28" height="20" fill="#AA151B" />
        <rect y="5" width="28" height="10" fill="#F1BF00" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 28 20" className="w-[18px] h-[13px] rounded-[2px] shadow-[0_0_0_1px_rgba(0,0,0,0.1)] shrink-0" aria-hidden="true">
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

interface UnifiedRoomCard {
  spec: RoomDetailSpec;
  propertyRoom: RoomOption;
  category: Exclude<RoomTypeFilter, 'All'>;
  unitRate: number;
  photos: string[];
}

export function BookingResultsPage({
  init,
  user,
  onExitHome,
  onOpenLocation,
  onOpenPortal,
  onOpenContact,
  onOpenFaqs,
  onOpenPolicy,
  onSyncUrlParams,
}: BookingResultsPageProps) {
  const initialProp = useMemo(() => {
    if (init?.propertyCode) {
      const found = ALL_PROPERTIES.find((p) => p.code === init.propertyCode);
      if (found) return found;
    }
    if (init?.stayType === 'hotel') return HOTEL_PROPERTIES[0];
    return STUDENT_PROPERTIES.find((p) => p.code === 'WWEN') || STUDENT_PROPERTIES[0];
  }, [init?.propertyCode, init?.stayType]);

  const [propertyCode, setPropertyCode] = useState<PropertyCode>(initialProp.code);
  const [stayType, setStayType] = useState<StayType>(
    init?.stayType || (initialProp.isHotel ? 'hotel' : 'student')
  );
  const [checkIn, setCheckIn] = useState(
    () => init?.checkIn || (initialProp.isHotel ? defaultDate(7) : '2027-09-01')
  );
  const [checkOut, setCheckOut] = useState(
    () => init?.checkOut || (initialProp.isHotel ? defaultDate(10) : '2028-07-31')
  );
  const [guests, setGuests] = useState(init?.guests || 1);
  const [selectedRoomId, setSelectedRoomId] = useState(init?.roomId || '');
  const [selectedExtras, setSelectedExtras] = useState<string[]>([]);
  const [promoCode, setPromoCode] = useState(init?.promoCode || '');
  const [promoExpanded, setPromoExpanded] = useState(Boolean(init?.promoCode));

  const [step, setStep] = useState<BookingStep>(2);
  const [roomFilter, setRoomFilter] = useState<RoomTypeFilter>('All');
  const [sortOrder, setSortOrder] = useState<SortOrder>('price-asc');
  const [expandedRateIds, setExpandedRateIds] = useState<Record<string, boolean>>({});
  const [photoIndexes, setPhotoIndexes] = useState<Record<string, number>>({});
  const [summaryExpanded, setSummaryExpanded] = useState<Record<string, boolean>>({});

  // Header & Search dropdowns
  const [lang, setLang] = useState<LangCode>('ENG');
  const [langOpen, setLangOpen] = useState(false);
  const [openSearchMenu, setOpenSearchMenu] = useState<'location' | 'dates' | 'guests' | null>(null);
  const [filterOpen, setFilterOpen] = useState(false);
  const [mobileSummaryOpen, setMobileSummaryOpen] = useState(false);

  // Draft search fields inside top pill bar (committed on Search click or instant pick)
  const [draftPropCode, setDraftPropCode] = useState<PropertyCode>(propertyCode);
  const [draftCheckIn, setDraftCheckIn] = useState(checkIn);
  const [draftCheckOut, setDraftCheckOut] = useState(checkOut);
  const [draftGuests, setDraftGuests] = useState(guests);

  // Modals inside booking page
  const [lightbox, setLightbox] = useState<{ title: string; photos: string[]; index: number } | null>(null);
  const [tour3dModal, setTour3dModal] = useState<{ title: string; url: string } | null>(null);

  // Registration Step 3 fields
  const [guestName, setGuestName] = useState(user?.displayName || '');
  const [guestEmail, setGuestEmail] = useState(user?.email || '');
  const [guestPhone, setGuestPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmation, setConfirmation] = useState<{ ref: string; isWaitlist: boolean } | null>(null);

  const searchBarRef = useRef<HTMLDivElement>(null);
  const langRef = useRef<HTMLDivElement>(null);
  const filterRef = useRef<HTMLDivElement>(null);

  // Re-sync when incoming navigation init changes
  useEffect(() => {
    if (!init) return;
    const matched =
      ALL_PROPERTIES.find((p) => p.code === init.propertyCode) ||
      (init.stayType === 'hotel' ? HOTEL_PROPERTIES[0] : STUDENT_PROPERTIES[0]);
    const nextStay: StayType = init.stayType || (matched.isHotel ? 'hotel' : 'student');
    const nextCheckIn = init.checkIn || (matched.isHotel ? defaultDate(7) : '2027-09-01');
    const nextCheckOut = init.checkOut || (matched.isHotel ? defaultDate(10) : '2028-07-31');
    const nextGuests = Math.min(4, Math.max(1, init.guests || 1));

    setPropertyCode(matched.code);
    setDraftPropCode(matched.code);
    setStayType(nextStay);
    setCheckIn(nextCheckIn);
    setDraftCheckIn(nextCheckIn);
    setCheckOut(nextCheckOut);
    setDraftCheckOut(nextCheckOut);
    setGuests(nextGuests);
    setDraftGuests(nextGuests);
    if (init.promoCode !== undefined) {
      setPromoCode(init.promoCode);
      if (init.promoCode) setPromoExpanded(true);
    }
    if (init.roomId) {
      setSelectedRoomId(init.roomId);
      setExpandedRateIds({ [init.roomId]: true });
    }
    setStep(2);
    setConfirmation(null);
    setErrorMsg('');
  }, [init]);

  // Autofill name/email when user logs in
  useEffect(() => {
    if (user?.displayName && !guestName) setGuestName(user.displayName);
    if (user?.email && !guestEmail) setGuestEmail(user.email);
  }, [user, guestName, guestEmail]);

  // Close popovers on outside click / Escape
  useEffect(() => {
    const handlePointerDown = (e: MouseEvent) => {
      if (searchBarRef.current && !searchBarRef.current.contains(e.target as Node)) {
        setOpenSearchMenu(null);
      }
      if (langRef.current && !langRef.current.contains(e.target as Node)) {
        setLangOpen(false);
      }
      if (filterRef.current && !filterRef.current.contains(e.target as Node)) {
        setFilterOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenSearchMenu(null);
        setLangOpen(false);
        setFilterOpen(false);
        setLightbox(null);
        setTour3dModal(null);
        setMobileSummaryOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  const property = useMemo(
    () => ALL_PROPERTIES.find((p) => p.code === propertyCode) || STUDENT_PROPERTIES[0],
    [propertyCode]
  );

  const detail = useMemo(() => getLocationDetail(property), [property]);

  const allRoomCards: UnifiedRoomCard[] = useMemo(() => {
    return detail.rooms.map((spec) => {
      const matched =
        property.rooms.find(
          (r) =>
            r.id === spec.id ||
            r.name.toLowerCase() === spec.name.toLowerCase()
        ) || {
          id: spec.id,
          name: spec.name,
          sizeSqm: parseInt(spec.sizeLabel, 10) || 24,
          maxGuests: spec.name.toLowerCase().includes('2 person') ? 2 : 1,
          monthlyPrice: spec.monthlyPrice,
          nightlyPrice: Math.max(45, Math.round(spec.monthlyPrice / 22)),
          available: spec.available,
          description: spec.description,
        };
      const unitRate =
        stayType === 'student'
          ? matched.monthlyPrice || spec.monthlyPrice
          : matched.nightlyPrice || Math.max(45, Math.round(spec.monthlyPrice / 22));
      return {
        spec,
        propertyRoom: matched,
        category: classifyRoomType(spec.name),
        unitRate,
        photos: spec.photos?.length ? spec.photos : [property.imageUrl],
      };
    });
  }, [detail.rooms, property, stayType]);

  // Ensure a valid room is always selected when property changes
  useEffect(() => {
    if (!allRoomCards.length) return;
    const exists = allRoomCards.some((c) => c.spec.id === selectedRoomId || c.propertyRoom.id === selectedRoomId);
    if (!exists) {
      const firstId = allRoomCards[0].spec.id;
      setSelectedRoomId(firstId);
      setExpandedRateIds({ [firstId]: true });
    }
  }, [allRoomCards, selectedRoomId]);

  const visibleRoomCards = useMemo(() => {
    const filtered =
      roomFilter === 'All'
        ? allRoomCards
        : allRoomCards.filter((c) => c.category === roomFilter);
    return [...filtered].sort((a, b) =>
      sortOrder === 'price-asc' ? a.unitRate - b.unitRate : b.unitRate - a.unitRate
    );
  }, [allRoomCards, roomFilter, sortOrder]);

  const selectedCard = useMemo(
    () =>
      allRoomCards.find(
        (c) => c.spec.id === selectedRoomId || c.propertyRoom.id === selectedRoomId
      ) || allRoomCards[0],
    [allRoomCards, selectedRoomId]
  );

  const waitlistMode = Boolean(selectedCard && !selectedCard.spec.available);

  const availableExtras = useMemo(
    () => EXTRA_OPTIONS.filter((e) => (stayType === 'student' ? true : !e.studentOnly)),
    [stayType]
  );

  const pricing = useMemo(() => {
    const days = calcDaysBetween(checkIn, checkOut);
    const months = Math.max(1, Math.round(days / 30));
    const unitRate = selectedCard?.unitRate || 0;
    const staySubtotal = stayType === 'student' ? months * unitRate : days * unitRate;
    const cleanCode = promoCode.trim().toUpperCase();
    const matchedPromo = PROMO_CODES.find(
      (p) => p.code === cleanCode && p.applicableTo.includes(stayType)
    );
    const discountRateAmount = matchedPromo
      ? Math.round((unitRate * matchedPromo.discountPercent) / 100)
      : 0;
    const totalDiscount = matchedPromo
      ? Math.round((staySubtotal * matchedPromo.discountPercent) / 100)
      : 0;

    const extrasTotal = waitlistMode
      ? 0
      : availableExtras
          .filter((e) => selectedExtras.includes(e.id))
          .reduce((sum, e) => sum + convertFromEur(e.eurPrice, property.currency), 0);

    const adminFee = stayType === 'student' && !waitlistMode ? ADMIN_FEES[property.currency] || 85 : 0;
    const deposit = stayType === 'student' && !waitlistMode ? unitRate : 0;
    const firstMonthNet = Math.max(0, unitRate - discountRateAmount);
    const stayNetSubtotal = Math.max(0, staySubtotal - totalDiscount);
    const upfrontTotal =
      stayType === 'student'
        ? adminFee + deposit + firstMonthNet + extrasTotal
        : stayNetSubtotal + extrasTotal;

    const bookingTotalForDb = Math.max(0, staySubtotal + extrasTotal - totalDiscount);

    return {
      days,
      months,
      unitRate,
      firstMonthNet,
      adminFee,
      deposit,
      extrasTotal,
      upfrontTotal,
      staySubtotal,
      totalDiscount,
      bookingTotalForDb,
      matchedPromo,
      cleanCode,
    };
  }, [checkIn, checkOut, stayType, selectedCard, promoCode, selectedExtras, availableExtras, property.currency, waitlistMode]);

  const applySearch = () => {
    const nextProp = ALL_PROPERTIES.find((p) => p.code === draftPropCode) || property;
    const nextStay: StayType = nextProp.isHotel ? 'hotel' : stayType === 'hotel' ? 'student' : stayType;
    const nextIn = draftCheckIn;
    const nextOut = draftCheckOut < draftCheckIn ? draftCheckIn : draftCheckOut;
    setPropertyCode(nextProp.code);
    setStayType(nextStay);
    setCheckIn(nextIn);
    setCheckOut(nextOut);
    setGuests(draftGuests);
    setOpenSearchMenu(null);
    setRoomFilter('All');
    setSelectedExtras([]);
    setStep(2);
    setConfirmation(null);
    onSyncUrlParams({
      stayType: nextStay,
      propertyCode: nextProp.code,
      checkIn: nextIn,
      checkOut: nextOut,
      guests: draftGuests,
      promoCode: promoCode.trim().toUpperCase() || undefined,
    });
  };

  const selectRoom = (card: UnifiedRoomCard) => {
    setSelectedRoomId(card.spec.id);
    setExpandedRateIds((prev) => ({ ...prev, [card.spec.id]: true }));
    onSyncUrlParams({
      stayType,
      propertyCode: property.code,
      roomId: card.propertyRoom.id,
      checkIn,
      checkOut,
      guests,
      promoCode: promoCode.trim().toUpperCase() || undefined,
      waitlistMode: !card.spec.available,
    });
  };

  const toggleExtra = (id: string) => {
    setSelectedExtras((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleRateExpand = (id: string) => {
    setExpandedRateIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleSummaryLine = (id: string) => {
    setSummaryExpanded((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const cyclePhoto = (roomId: string, total: number, delta: number) => {
    setPhotoIndexes((prev) => {
      const curr = prev[roomId] || 0;
      const next = (curr + delta + total) % total;
      return { ...prev, [roomId]: next };
    });
  };

  const handleContinueOrSubmit = () => {
    if (step === 2) {
      if (!selectedCard) return;
      setErrorMsg('');
      setStep(3);
      setMobileSummaryOpen(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    void handleSubmitBooking();
  };

  const handleSubmitBooking = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setErrorMsg('');

    const trimmedName = guestName.trim();
    const trimmedEmail = guestEmail.trim();
    if (trimmedName.length < 2 || trimmedName.length > 120) {
      setErrorMsg('Please enter your full name (2–120 characters).');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (checkOut < checkIn) {
      setErrorMsg('Check-out date must be on or after check-in date.');
      return;
    }
    if (!acceptedTerms) {
      setErrorMsg('Please accept the Terms & Conditions to complete your request.');
      return;
    }

    let activeUser = user;
    if (!activeUser) {
      try {
        activeUser = await signInWithGoogle();
      } catch {
        setErrorMsg('Please sign in with Google to save your booking in My Basecamp.');
        return;
      }
    }

    setSubmitting(true);
    try {
      const chosenExtrasLabels = availableExtras
        .filter((item) => selectedExtras.includes(item.id))
        .map((item) => item.label);
      const combinedNotes = [
        chosenExtrasLabels.length ? `Extras: ${chosenExtrasLabels.join(', ')}` : '',
        notes.trim(),
      ]
        .filter(Boolean)
        .join(' | ');

      if (waitlistMode) {
        const entryId = generateDocId('wl');
        const payload: Record<string, unknown> = {
          userId: activeUser.uid,
          propertyCode: property.code,
          propertyName: property.name,
          country: property.country,
          stayType,
          roomType: selectedCard.spec.name,
          preferredMoveIn: checkIn,
          guestName: trimmedName,
          guestEmail: trimmedEmail,
          status: 'active',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        if (guestPhone.trim()) payload.guestPhone = guestPhone.trim().slice(0, 40);
        if (combinedNotes) payload.notes = combinedNotes.slice(0, 500);

        await setDoc(doc(db, 'waitingList', entryId), payload);
        setConfirmation({ ref: entryId.toUpperCase().slice(0, 12), isWaitlist: true });
      } else {
        const bookingId = generateDocId('bk');
        const ref = `BC-${new Date().getFullYear()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
        const payload: Record<string, unknown> = {
          userId: activeUser.uid,
          bookingRef: ref,
          propertyCode: property.code,
          propertyName: property.name,
          country: property.country,
          stayType,
          roomType: selectedCard.spec.name,
          checkIn,
          checkOut,
          guests: Math.min(4, Math.max(1, Math.round(guests))),
          discountAmount: pricing.totalDiscount,
          totalPrice: pricing.bookingTotalForDb,
          currency: property.currency,
          guestName: trimmedName,
          guestEmail: trimmedEmail,
          status: 'confirmed',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        if (pricing.matchedPromo) payload.promoCode = pricing.matchedPromo.code;
        if (guestPhone.trim()) payload.guestPhone = guestPhone.trim().slice(0, 40);
        if (combinedNotes) payload.notes = combinedNotes.slice(0, 600);

        await setDoc(doc(db, 'bookings', bookingId), payload);
        setConfirmation({ ref, isWaitlist: false });
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (error) {
      setErrorMsg('Unable to complete your request. Please verify your details and try again.');
      handleFirestoreError(
        error,
        OperationType.CREATE,
        waitlistMode ? 'waitingList' : 'bookings'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const draftProperty = ALL_PROPERTIES.find((p) => p.code === draftPropCode) || property;
  const durationDisplay =
    stayType === 'student'
      ? `${pricing.months} month${pricing.months === 1 ? '' : 's'}`
      : `${pricing.days} night${pricing.days === 1 ? '' : 's'}`;

  const renderSummaryCard = (compactMobile = false) => (
    <div
      className={
        compactMobile
          ? 'bg-[#0D0D0D] text-white p-5 rounded-t-[20px]'
          : 'bg-[#0D0D0D] text-white rounded-[16px] p-6 shadow-[0_18px_40px_rgba(0,0,0,0.14)]'
      }
    >
      <div className="flex items-center justify-between mb-5">
        <h2 className="font-display text-[26px] font-bold tracking-[-0.025em] text-white">
          Summary.
        </h2>
        {compactMobile && (
          <button
            type="button"
            onClick={() => setMobileSummaryOpen(false)}
            className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white"
            aria-label="Close summary"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Booking Details */}
      <div className="grid grid-cols-[106px_1fr] gap-2 pb-4 border-b border-white/15 text-[12px] leading-[1.45]">
        <span className="font-semibold text-white">Booking Details</span>
        <div className="text-right text-white/90">
          <p className="font-medium text-white">{property.name}</p>
          <p className="text-white/75 tabular-nums">
            {formatShortDate(checkIn)} - {formatShortDate(checkOut)}
          </p>
          <p className="text-white/75">
            {guests} Resident{guests === 1 ? '' : 's'}
          </p>
          {selectedCard && (
            <p className="text-white/60 mt-0.5 truncate">{selectedCard.spec.name}</p>
          )}
        </div>
      </div>

      {/* Upfront Payments */}
      <div className="py-4 border-b border-white/15">
        <p className="text-[12.5px] font-semibold text-white">
          {stayType === 'student' ? 'Upfront Payments' : 'Stay Breakdown'}
        </p>
        <p className="text-[10.5px] text-white/55 mt-0.5">
          {waitlistMode
            ? 'No fee required to join the waiting list.'
            : 'Payable On Completion Of Booking.'}
        </p>

        {!waitlistMode ? (
          <div className="mt-3 space-y-2.5 text-[12px]">
            {stayType === 'student' ? (
              <>
                <div>
                  <button
                    type="button"
                    onClick={() => toggleSummaryLine('admin')}
                    className="w-full flex items-center justify-between text-white/90 hover:text-white cursor-pointer"
                  >
                    <span>Admin Fees</span>
                    <span className="flex items-center gap-1.5 tabular-nums">
                      {formatWbeAmountPrefix(pricing.adminFee, property.currency)}
                      <ChevronDown
                        className={`w-3.5 h-3.5 text-white/60 transition-transform ${
                          summaryExpanded.admin ? 'rotate-180' : ''
                        }`}
                      />
                    </span>
                  </button>
                  {summaryExpanded.admin && (
                    <p className="text-[11px] text-white/55 mt-1 pl-0.5 leading-snug">
                      One-time contract onboarding and keycard activation fee.
                    </p>
                  )}
                </div>

                <div>
                  <button
                    type="button"
                    onClick={() => toggleSummaryLine('deposit')}
                    className="w-full flex items-center justify-between text-white/90 hover:text-white cursor-pointer"
                  >
                    <span>Deposit (1x Month Rent)</span>
                    <span className="flex items-center gap-1.5 tabular-nums">
                      {formatWbeAmountPrefix(pricing.deposit, property.currency)}
                      <ChevronDown
                        className={`w-3.5 h-3.5 text-white/60 transition-transform ${
                          summaryExpanded.deposit ? 'rotate-180' : ''
                        }`}
                      />
                    </span>
                  </button>
                  {summaryExpanded.deposit && (
                    <p className="text-[11px] text-white/55 mt-1 pl-0.5 leading-snug">
                      Refundable security deposit returned after move-out inspection.
                    </p>
                  )}
                </div>

                <div>
                  <button
                    type="button"
                    onClick={() => toggleSummaryLine('firstMonth')}
                    className="w-full flex items-center justify-between text-white/90 hover:text-white cursor-pointer"
                  >
                    <span>First Months Rent</span>
                    <span className="flex items-center gap-1.5 tabular-nums">
                      {formatWbeAmountPrefix(pricing.firstMonthNet, property.currency)}
                      <ChevronDown
                        className={`w-3.5 h-3.5 text-white/60 transition-transform ${
                          summaryExpanded.firstMonth ? 'rotate-180' : ''
                        }`}
                      />
                    </span>
                  </button>
                  {summaryExpanded.firstMonth && (
                    <p className="text-[11px] text-white/55 mt-1 pl-0.5 leading-snug">
                      All-inclusive rent covering utilities, Wi-Fi, gym, and study lounges.
                    </p>
                  )}
                </div>
              </>
            ) : (
              <div className="flex items-center justify-between text-white/90">
                <span>
                  {formatWbeAmountPrefix(pricing.unitRate, property.currency)} × {durationDisplay}
                </span>
                <span className="tabular-nums">
                  {formatWbeAmountPrefix(pricing.staySubtotal, property.currency)}
                </span>
              </div>
            )}

            {pricing.matchedPromo && pricing.totalDiscount > 0 && (
              <div className="flex items-center justify-between text-[#B7FFBF]">
                <span>Promo ({pricing.matchedPromo.code})</span>
                <span className="tabular-nums">
                  −{formatWbeAmountPrefix(
                    stayType === 'student'
                      ? Math.round((pricing.unitRate * pricing.matchedPromo.discountPercent) / 100)
                      : pricing.totalDiscount,
                    property.currency
                  )}
                </span>
              </div>
            )}

            <div>
              <button
                type="button"
                onClick={() => toggleSummaryLine('extras')}
                className="w-full flex items-center justify-between text-white/90 hover:text-white cursor-pointer"
              >
                <span>Extras</span>
                <span className="flex items-center gap-1.5 tabular-nums">
                  {formatWbeAmountPrefix(pricing.extrasTotal, property.currency)}
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-white/60 transition-transform ${
                      summaryExpanded.extras ? 'rotate-180' : ''
                    }`}
                  />
                </span>
              </button>
              {summaryExpanded.extras && (
                <p className="text-[11px] text-white/55 mt-1 pl-0.5 leading-snug">
                  {selectedExtras.length
                    ? availableExtras
                        .filter((e) => selectedExtras.includes(e.id))
                        .map((e) => e.label)
                        .join(', ')
                    : 'No extras added yet. Select optional packs inside your room card.'}
                </p>
              )}
            </div>

            <div className="pt-2.5 border-t border-white/15 flex items-center justify-between font-bold text-[12.5px]">
              <span>TOTAL</span>
              <span className="tabular-nums">
                {formatWbeAmountPrefix(pricing.upfrontTotal, property.currency)}
              </span>
            </div>
          </div>
        ) : (
          <div className="mt-3 pt-2.5 border-t border-white/15 flex items-center justify-between font-bold text-[12.5px]">
            <span>WAITLIST DEPOSIT</span>
            <span className="tabular-nums">
              {formatWbeAmountPrefix(0, property.currency)}
            </span>
          </div>
        )}
      </div>

      {/* Monthly Payments (Student only) */}
      {stayType === 'student' && !waitlistMode && (
        <div className="py-4 border-b border-white/15">
          <p className="text-[12.5px] font-semibold text-white">Monthly Payments</p>
          <p className="text-[10.5px] text-white/55 mt-0.5">Payable Monthly.</p>
          <div className="mt-3 space-y-2.5 text-[12px]">
            <div>
              <button
                type="button"
                onClick={() => toggleSummaryLine('monthly')}
                className="w-full flex items-center justify-between text-white/90 hover:text-white cursor-pointer"
              >
                <span>Monthly Room Rate</span>
                <span className="flex items-center gap-1.5 tabular-nums">
                  {formatWbeAmountPrefix(pricing.firstMonthNet, property.currency)}
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-white/60 transition-transform ${
                      summaryExpanded.monthly ? 'rotate-180' : ''
                    }`}
                  />
                </span>
              </button>
              {summaryExpanded.monthly && (
                <p className="text-[11px] text-white/55 mt-1 pl-0.5 leading-snug">
                  Fixed monthly rent across {durationDisplay} ({formatShortDate(checkIn)} – {formatShortDate(checkOut)}).
                </p>
              )}
            </div>

            <div className="pt-2.5 border-t border-white/15 flex items-center justify-between font-bold text-[12.5px]">
              <span>TOTAL</span>
              <span className="tabular-nums">
                {formatWbeAmountPrefix(pricing.firstMonthNet, property.currency)}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Compact Promo Code input */}
      {!waitlistMode && (
        <div className="pt-3.5">
          <button
            type="button"
            onClick={() => setPromoExpanded((v) => !v)}
            className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-white/70 hover:text-white cursor-pointer"
          >
            <Tag className="w-3 h-3" />
            {promoExpanded ? 'Hide promo code' : 'Have a promo code?'}
          </button>
          {promoExpanded && (
            <div className="mt-2">
              <input
                type="text"
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                placeholder="e.g. BASECAMP10"
                className="w-full px-3 py-2 rounded-lg bg-white/10 border border-white/15 text-[12px] text-white placeholder:text-white/40 uppercase tracking-wider focus:outline-none focus:border-[#FFF000]"
              />
              {pricing.cleanCode && (
                <p
                  className={`mt-1.5 text-[11px] ${
                    pricing.matchedPromo ? 'text-[#B7FFBF]' : 'text-[#FCA5A5]'
                  }`}
                >
                  {pricing.matchedPromo
                    ? `${pricing.matchedPromo.discountPercent}% discount applied (${pricing.matchedPromo.label}).`
                    : 'Code not valid for this stay type.'}
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {/* Yellow CTA button matching RPM | WBE blueprint */}
      {!confirmation && (
        <>
          {step === 3 && errorMsg && (
            <p className="mt-4 text-[11.5px] font-medium text-[#FCA5A5] bg-[#bb1e07]/25 border border-[#FCA5A5]/30 px-3 py-2 rounded-lg leading-snug">
              {errorMsg}
            </p>
          )}
          <button
            type="button"
            onClick={handleContinueOrSubmit}
            disabled={submitting || !selectedCard}
            className="w-full mt-5 py-3.5 rounded-full bg-[#FFF000] hover:bg-[#FFFF66] disabled:opacity-60 text-[#111111] text-[12.5px] font-bold uppercase tracking-[0.06em] transition-all duration-150 active:scale-[0.99] flex items-center justify-center gap-2 cursor-pointer"
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
            {step === 2
              ? waitlistMode
                ? 'Continue to Waitlist'
                : 'Continue'
              : waitlistMode
              ? 'Join Waiting List'
              : 'Complete Booking'}
          </button>

          <div className="mt-3 text-center text-[11px] leading-[1.45] text-white/65">
            <p className="font-semibold text-white/85">No payment is required at this step!</p>
            <p>Contracted rate will be in {property.currency}</p>
          </div>
        </>
      )}
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F3F2] text-[#111111]">
      {/* Dedicated Booking Engine Top Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-[#EAE8E8]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 h-[70px] sm:h-[78px] flex items-center justify-between gap-4">
          {/* Brand */}
          <button
            type="button"
            onClick={onExitHome}
            className="shrink-0 cursor-pointer hover:opacity-80 transition-opacity"
            aria-label="Return to Basecamp home"
          >
            <BookingLogo />
          </button>

          {/* Center 3-Step Stepper (Desktop) */}
          <nav aria-label="Booking progress" className="hidden md:flex items-center gap-2 lg:gap-3.5 text-[11px] font-bold uppercase tracking-[0.05em]">
            {/* Step 1: Location & Dates (Always completed) */}
            <button
              type="button"
              onClick={() => onOpenLocation(property)}
              className="inline-flex items-center gap-2 text-[#111111] hover:opacity-75 transition-opacity cursor-pointer whitespace-nowrap"
            >
              <span className="w-5 h-5 rounded-full bg-[#B7FFBF] text-[#111111] flex items-center justify-center">
                <Check className="w-3 h-3 stroke-[3]" />
              </span>
              <span>Location &amp; Dates</span>
            </button>

            <span className="w-6 lg:w-10 h-px bg-[#D4D2CF]" aria-hidden="true" />

            {/* Step 2: Rooms & Extras */}
            <button
              type="button"
              onClick={() => {
                if (!confirmation) setStep(2);
              }}
              className={`inline-flex items-center gap-2 whitespace-nowrap cursor-pointer transition-opacity ${
                step === 2 && !confirmation ? 'text-[#111111]' : 'text-[#57534E] hover:text-[#111111]'
              }`}
            >
              {step === 3 || confirmation ? (
                <span className="w-5 h-5 rounded-full bg-[#B7FFBF] text-[#111111] flex items-center justify-center">
                  <Check className="w-3 h-3 stroke-[3]" />
                </span>
              ) : (
                <span className="w-5 h-5 rounded-full bg-[#111111] text-white text-[10px] font-bold flex items-center justify-center">
                  2
                </span>
              )}
              <span>Rooms &amp; Extras</span>
            </button>

            <span className="w-6 lg:w-10 h-px bg-[#D4D2CF]" aria-hidden="true" />

            {/* Step 3: Registration */}
            <span
              className={`inline-flex items-center gap-2 whitespace-nowrap ${
                step === 3 || confirmation ? 'text-[#111111]' : 'text-[#8A8580]'
              }`}
            >
              {confirmation ? (
                <span className="w-5 h-5 rounded-full bg-[#B7FFBF] text-[#111111] flex items-center justify-center">
                  <Check className="w-3 h-3 stroke-[3]" />
                </span>
              ) : (
                <span
                  className={`w-5 h-5 rounded-full text-[10px] font-bold flex items-center justify-center ${
                    step === 3
                      ? 'bg-[#111111] text-white'
                      : 'border border-[#B8B6B3] text-[#8A8580]'
                  }`}
                >
                  3
                </span>
              )}
              <span>Registration</span>
            </span>
          </nav>

          {/* Right Utility Strip */}
          <div className="flex items-center gap-3 sm:gap-5 text-[12px] font-medium text-[#111111]">
            <button
              type="button"
              onClick={onOpenContact}
              className="hidden sm:inline-block hover:text-[#bb1e07] transition-colors cursor-pointer"
            >
              Contact
            </button>
            <button
              type="button"
              onClick={onOpenFaqs}
              className="hidden sm:inline-block hover:text-[#bb1e07] transition-colors cursor-pointer"
            >
              Help
            </button>

            {/* Language Selector */}
            <div ref={langRef} className="relative">
              <button
                type="button"
                onClick={() => setLangOpen((o) => !o)}
                className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.04em] cursor-pointer hover:opacity-75"
              >
                <MiniFlag code={lang} />
                <span className="hidden xs:inline">{lang}</span>
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
              {langOpen && (
                <div className="absolute right-0 mt-2 w-28 rounded-xl bg-white border border-[#E5E3E0] shadow-lg py-1.5 z-50">
                  {LANGUAGES.map((code) => (
                    <button
                      key={code}
                      type="button"
                      onClick={() => {
                        setLang(code);
                        setLangOpen(false);
                      }}
                      className={`w-full px-3 py-1.5 text-left text-[11px] font-bold flex items-center gap-2 hover:bg-[#F4F3F2] cursor-pointer ${
                        lang === code ? 'text-[#bb1e07]' : 'text-[#111111]'
                      }`}
                    >
                      <MiniFlag code={code} />
                      <span>{code}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Login / Account */}
            <button
              type="button"
              onClick={() => (user ? onOpenPortal('bookings') : void signInWithGoogle())}
              className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.04em] hover:text-[#bb1e07] transition-colors cursor-pointer whitespace-nowrap"
            >
              <span className="w-6 h-6 rounded-full bg-[#111111] text-white flex items-center justify-center shrink-0">
                <UserIcon className="w-3.5 h-3.5" />
              </span>
              <span className="hidden sm:inline">
                {user ? user.displayName?.split(' ')[0] || 'Account' : 'Login'}
              </span>
            </button>
          </div>
        </div>

        {/* Mobile Compact Stepper */}
        <div className="md:hidden border-t border-[#EAE8E8] px-4 py-2 flex items-center justify-center gap-2 text-[10px] font-bold uppercase tracking-[0.05em]">
          <span className="inline-flex items-center gap-1 text-[#111111]">
            <span className="w-4 h-4 rounded-full bg-[#B7FFBF] flex items-center justify-center">
              <Check className="w-2.5 h-2.5 stroke-[3]" />
            </span>
            Location
          </span>
          <span className="w-4 h-px bg-[#D4D2CF]" />
          <span className={`inline-flex items-center gap-1 ${step === 2 ? 'text-[#111111]' : 'text-[#57534E]'}`}>
            {step === 3 || confirmation ? (
              <span className="w-4 h-4 rounded-full bg-[#B7FFBF] flex items-center justify-center">
                <Check className="w-2.5 h-2.5 stroke-[3]" />
              </span>
            ) : (
              <span className="w-4 h-4 rounded-full bg-[#111111] text-white flex items-center justify-center text-[9px]">
                2
              </span>
            )}
            Rooms
          </span>
          <span className="w-4 h-px bg-[#D4D2CF]" />
          <span className={`inline-flex items-center gap-1 ${step === 3 || confirmation ? 'text-[#111111]' : 'text-[#8A8580]'}`}>
            <span
              className={`w-4 h-4 rounded-full flex items-center justify-center text-[9px] ${
                confirmation
                  ? 'bg-[#B7FFBF] text-[#111111]'
                  : step === 3
                  ? 'bg-[#111111] text-white'
                  : 'border border-[#B8B6B3]'
              }`}
            >
              {confirmation ? <Check className="w-2.5 h-2.5 stroke-[3]" /> : '3'}
            </span>
            Details
          </span>
        </div>
      </header>

      {/* Search Pill Strip (white bar directly below header) */}
      <div className="bg-white border-b border-[#EAE8E8] py-3 sm:py-3.5 px-4">
        <div ref={searchBarRef} className="max-w-[780px] mx-auto relative">
          <div className="flex flex-col sm:flex-row sm:items-center rounded-2xl sm:rounded-full border border-[#E2E0DC] bg-white shadow-[0_2px_12px_rgba(0,0,0,0.03)] px-2 sm:px-3 py-1.5 sm:py-1 gap-1 sm:gap-0">
            {/* Location Picker */}
            <button
              type="button"
              onClick={() =>
                setOpenSearchMenu((m) => (m === 'location' ? null : 'location'))
              }
              className="flex-1 min-w-0 flex items-center gap-2.5 px-3 py-2 text-left rounded-full hover:bg-[#F4F3F2] transition-colors cursor-pointer"
            >
              <MapPin className="w-4 h-4 text-[#57534E] shrink-0" />
              <span className="text-[13px] font-medium text-[#111111] truncate">
                {draftProperty.name}
              </span>
            </button>

            <span className="hidden sm:block w-px h-6 bg-[#E2E0DC] mx-1 shrink-0" />

            {/* Dates / Term Picker */}
            <button
              type="button"
              onClick={() => setOpenSearchMenu((m) => (m === 'dates' ? null : 'dates'))}
              className="flex-[1.35] min-w-0 flex items-center gap-2.5 px-3 py-2 text-left rounded-full hover:bg-[#F4F3F2] transition-colors cursor-pointer"
            >
              <Calendar className="w-4 h-4 text-[#57534E] shrink-0" />
              <span className="text-[13px] font-medium text-[#111111] truncate">
                {formatReadableRange(draftCheckIn, draftCheckOut, Boolean(draftProperty.isHotel))}
              </span>
            </button>

            <span className="hidden sm:block w-px h-6 bg-[#E2E0DC] mx-1 shrink-0" />

            {/* Guests Picker + Yellow Search button */}
            <div className="flex items-center justify-between sm:justify-start gap-2">
              <button
                type="button"
                onClick={() =>
                  setOpenSearchMenu((m) => (m === 'guests' ? null : 'guests'))
                }
                className="flex items-center gap-2.5 px-3 py-2 text-left rounded-full hover:bg-[#F4F3F2] transition-colors cursor-pointer whitespace-nowrap"
              >
                <Users className="w-4 h-4 text-[#57534E] shrink-0" />
                <span className="text-[13px] font-medium text-[#111111]">
                  {draftGuests} Resident{draftGuests === 1 ? '' : 's'}
                </span>
              </button>

              <button
                type="button"
                onClick={applySearch}
                aria-label="Update search results"
                className="w-10 h-10 rounded-full bg-[#FFF000] hover:bg-[#F5E600] text-[#111111] flex items-center justify-center shrink-0 transition-transform active:scale-95 cursor-pointer"
              >
                <Search className="w-4 h-4 stroke-[2.25]" />
              </button>
            </div>
          </div>

          {/* Location Popover */}
          {openSearchMenu === 'location' && (
            <div className="absolute left-0 right-0 sm:right-auto sm:w-[360px] mt-2 rounded-2xl bg-white border border-[#E5E3E0] shadow-[0_20px_50px_rgba(0,0,0,0.14)] p-3 z-50 max-h-[380px] overflow-y-auto animate-panel-swap">
              <p className="px-2.5 pt-1 pb-2 text-[10px] font-bold uppercase tracking-[0.08em] text-[#8A8580]">
                Student Residences
              </p>
              <div className="grid grid-cols-1 gap-0.5">
                {STUDENT_PROPERTIES.map((prop) => (
                  <button
                    key={prop.code}
                    type="button"
                    onClick={() => {
                      setDraftPropCode(prop.code);
                      if (draftProperty.isHotel) {
                        setDraftCheckIn('2027-09-01');
                        setDraftCheckOut('2028-07-31');
                      }
                      setOpenSearchMenu(null);
                    }}
                    className={`w-full px-3 py-2 rounded-xl text-left flex items-center justify-between text-[13px] transition-colors cursor-pointer ${
                      draftPropCode === prop.code
                        ? 'bg-[#FFF000]/30 font-semibold text-[#111111]'
                        : 'hover:bg-[#F4F3F2] text-[#262523]'
                    }`}
                  >
                    <span>{prop.name}</span>
                    <span className="text-[11px] text-[#8A8580]">{prop.country}</span>
                  </button>
                ))}
              </div>
              <p className="px-2.5 pt-3 pb-2 text-[10px] font-bold uppercase tracking-[0.08em] text-[#8A8580]">
                Hotels
              </p>
              <div className="grid grid-cols-1 gap-0.5">
                {HOTEL_PROPERTIES.map((prop) => (
                  <button
                    key={prop.code}
                    type="button"
                    onClick={() => {
                      setDraftPropCode(prop.code);
                      setDraftCheckIn(defaultDate(7));
                      setDraftCheckOut(defaultDate(10));
                      setOpenSearchMenu(null);
                    }}
                    className={`w-full px-3 py-2 rounded-xl text-left flex items-center justify-between text-[13px] transition-colors cursor-pointer ${
                      draftPropCode === prop.code
                        ? 'bg-[#FFF000]/30 font-semibold text-[#111111]'
                        : 'hover:bg-[#F4F3F2] text-[#262523]'
                    }`}
                  >
                    <span>{prop.name}</span>
                    <span className="text-[11px] text-[#8A8580]">{prop.country}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Dates / Study Terms Popover */}
          {openSearchMenu === 'dates' && (
            <div className="absolute left-0 sm:left-1/2 sm:-translate-x-1/2 right-0 sm:right-auto sm:w-[400px] mt-2 rounded-2xl bg-white border border-[#E5E3E0] shadow-[0_20px_50px_rgba(0,0,0,0.14)] p-4 z-50 animate-panel-swap">
              {!draftProperty.isHotel && (
                <>
                  <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-[#8A8580] mb-2">
                    Popular Study Terms
                  </p>
                  <div className="space-y-1 mb-4">
                    {STUDENT_TERMS.map((term) => {
                      const active =
                        draftCheckIn === term.checkIn && draftCheckOut === term.checkOut;
                      return (
                        <button
                          key={term.id}
                          type="button"
                          onClick={() => {
                            setDraftCheckIn(term.checkIn);
                            setDraftCheckOut(term.checkOut);
                            setOpenSearchMenu(null);
                          }}
                          className={`w-full px-3 py-2 rounded-xl text-left text-[13px] flex items-center justify-between transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#111111] text-white font-semibold'
                              : 'hover:bg-[#F4F3F2] text-[#111111]'
                          }`}
                        >
                          <span>{term.label}</span>
                          {active && <Check className="w-3.5 h-3.5 text-[#B7FFBF]" />}
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
              <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-[#8A8580] mb-2">
                Custom Dates
              </p>
              <div className="grid grid-cols-2 gap-3">
                <label className="text-[11px] font-semibold text-[#57534E]">
                  Check-in
                  <input
                    type="date"
                    value={draftCheckIn}
                    onChange={(e) => setDraftCheckIn(e.target.value)}
                    className="mt-1 w-full px-2.5 py-2 rounded-lg border border-[#D4D2CF] text-[12.5px] text-[#111111]"
                  />
                </label>
                <label className="text-[11px] font-semibold text-[#57534E]">
                  Check-out
                  <input
                    type="date"
                    value={draftCheckOut}
                    min={draftCheckIn}
                    onChange={(e) => setDraftCheckOut(e.target.value)}
                    className="mt-1 w-full px-2.5 py-2 rounded-lg border border-[#D4D2CF] text-[12.5px] text-[#111111]"
                  />
                </label>
              </div>
              <button
                type="button"
                onClick={() => setOpenSearchMenu(null)}
                className="mt-3 w-full py-2 rounded-full bg-[#111111] text-white text-[11px] font-bold uppercase tracking-wider cursor-pointer"
              >
                Done
              </button>
            </div>
          )}

          {/* Guests Popover */}
          {openSearchMenu === 'guests' && (
            <div className="absolute right-0 sm:w-[240px] mt-2 rounded-2xl bg-white border border-[#E5E3E0] shadow-[0_20px_50px_rgba(0,0,0,0.14)] p-4 z-50 animate-panel-swap">
              <p className="text-[10px] font-bold uppercase tracking-[0.08em] text-[#8A8580] mb-2">
                Number of Residents
              </p>
              <div className="space-y-1">
                {[1, 2, 3, 4].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => {
                      setDraftGuests(num);
                      setOpenSearchMenu(null);
                    }}
                    className={`w-full px-3 py-2 rounded-xl text-left text-[13px] flex items-center justify-between cursor-pointer ${
                      draftGuests === num
                        ? 'bg-[#FFF000]/30 font-semibold text-[#111111]'
                        : 'hover:bg-[#F4F3F2] text-[#262523]'
                    }`}
                  >
                    <span>
                      {num} Resident{num === 1 ? '' : 's'}
                    </span>
                    {draftGuests === num && <Check className="w-3.5 h-3.5" />}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-10 pt-8 sm:pt-12 pb-28 lg:pb-16">
        {confirmation ? (
          <div className="max-w-[680px] mx-auto bg-white rounded-[20px] p-7 sm:p-12 text-center shadow-[0_8px_30px_rgba(0,0,0,0.05)] animate-panel-swap">
            <div className="w-16 h-16 rounded-full bg-[#B7FFBF] text-[#111111] flex items-center justify-center mx-auto mb-5">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h1 className="font-display text-[32px] sm:text-[42px] font-bold tracking-[-0.03em] text-[#111111]">
              {confirmation.isWaitlist ? 'Added to Waiting List.' : 'Booking Confirmed.'}
            </h1>
            <p className="mt-3 text-[15px] text-[#57534E] leading-relaxed">
              {confirmation.isWaitlist
                ? `We’ve saved your waiting list request for ${selectedCard?.spec.name} at ${property.name}. Our team will notify you as soon as a room opens.`
                : `Your reservation for ${selectedCard?.spec.name} at ${property.name} is saved in My Basecamp.`}
            </p>

            <div className="mt-6 rounded-2xl bg-[#F4F3F2] p-5 text-left text-[13.5px] space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[#57534E]">Reference</span>
                <span className="font-mono font-bold text-[#111111]">{confirmation.ref}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#57534E]">Location</span>
                <span className="font-semibold text-[#111111]">{property.name}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#57534E]">Room</span>
                <span className="font-semibold text-[#111111]">{selectedCard?.spec.name}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#57534E]">Dates</span>
                <span className="font-semibold text-[#111111] tabular-nums">
                  {formatShortDate(checkIn)} – {formatShortDate(checkOut)}
                </span>
              </div>
              {!confirmation.isWaitlist && (
                <div className="flex items-center justify-between pt-2 border-t border-black/10">
                  <span className="font-bold text-[#111111]">
                    {stayType === 'student' ? 'Upfront Total' : 'Total Stay'}
                  </span>
                  <span className="font-bold text-[#111111] tabular-nums">
                    {formatWbeAmount(pricing.upfrontTotal, property.currency)}
                  </span>
                </div>
              )}
            </div>

            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => onOpenPortal(confirmation.isWaitlist ? 'waitlist' : 'bookings')}
                className="w-full sm:w-auto px-8 py-3.5 rounded-full bg-[#FFF000] hover:bg-[#FFFF66] text-[#111111] text-[12.5px] font-bold uppercase tracking-[0.06em] transition-colors cursor-pointer"
              >
                Open My Basecamp
              </button>
              <button
                type="button"
                onClick={onExitHome}
                className="w-full sm:w-auto px-8 py-3.5 rounded-full border border-black/20 hover:bg-black/5 text-[#111111] text-[12.5px] font-bold uppercase tracking-[0.06em] transition-colors cursor-pointer"
              >
                Back to Home
              </button>
            </div>
          </div>
        ) : step === 2 ? (
          <>
            {/* Page Heading */}
            <Reveal>
              <h1 className="font-display text-[34px] sm:text-[46px] lg:text-[52px] font-bold tracking-[-0.03em] leading-[1.06] text-[#111111]">
                Choose Your Room.
              </h1>

              {/* Subtitle & Room Filter Bar */}
              <div className="mt-4 sm:mt-5 mb-6 sm:mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <p className="text-[13.5px] sm:text-[14px] text-[#3F3C39]">
                  Please select your preferred room and{' '}
                  {stayType === 'student' ? 'monthly' : 'nightly'} rate to continue.
                </p>

                <div className="flex items-center gap-2.5 self-start sm:self-auto">
                  {/* Room Type Filter Pill */}
                  <div ref={filterRef} className="relative">
                    <button
                      type="button"
                      onClick={() => setFilterOpen((o) => !o)}
                      className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full border border-[#D4D2CF] bg-white hover:border-[#111111] text-[11px] font-bold uppercase tracking-[0.06em] text-[#111111] transition-colors cursor-pointer"
                    >
                      <span>{roomFilter === 'All' ? 'Room Type' : roomFilter}</span>
                      <ChevronDown className="w-3.5 h-3.5" />
                    </button>
                    {filterOpen && (
                      <div className="absolute left-0 sm:left-auto sm:right-0 mt-2 w-44 rounded-xl bg-white border border-[#E5E3E0] shadow-lg py-1.5 z-30">
                        {(
                          [
                            { id: 'All', label: 'All Room Types' },
                            { id: 'Single', label: 'Single Rooms' },
                            { id: 'Studio', label: 'Studios' },
                            { id: 'Shared', label: '2 Person / Shared' },
                          ] as const
                        ).map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => {
                              setRoomFilter(opt.id);
                              setFilterOpen(false);
                            }}
                            className={`w-full px-3.5 py-2 text-left text-[12.5px] flex items-center justify-between hover:bg-[#F4F3F2] cursor-pointer ${
                              roomFilter === opt.id
                                ? 'font-bold text-[#111111]'
                                : 'text-[#57534E]'
                            }`}
                          >
                            <span>{opt.label}</span>
                            {roomFilter === opt.id && <Check className="w-3.5 h-3.5" />}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Sort Toggle Pill */}
                  <button
                    type="button"
                    onClick={() =>
                      setSortOrder((prev) =>
                        prev === 'price-asc' ? 'price-desc' : 'price-asc'
                      )
                    }
                    title={
                      sortOrder === 'price-asc'
                        ? 'Sorted: Price Low to High'
                        : 'Sorted: Price High to Low'
                    }
                    aria-label="Toggle price sort order"
                    className="w-9 h-9 rounded-full border border-[#D4D2CF] bg-white hover:border-[#111111] flex items-center justify-center text-[#111111] transition-colors cursor-pointer"
                  >
                    <ArrowUpDown className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </Reveal>

            {/* 2-Column Main Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_330px] xl:grid-cols-[minmax(0,1fr)_360px] gap-6 xl:gap-8 items-start">
              {/* Left: Room Cards */}
              <div className="space-y-5 animate-panel-swap" key={`${property.code}-${roomFilter}-${sortOrder}`}>
                {visibleRoomCards.length === 0 ? (
                  <div className="bg-white rounded-[16px] p-10 text-center border border-black/5">
                    <p className="font-semibold text-[#111111]">
                      No rooms match the selected filter.
                    </p>
                    <button
                      type="button"
                      onClick={() => setRoomFilter('All')}
                      className="mt-4 px-6 py-2.5 rounded-full bg-[#111111] text-white text-[12px] font-bold uppercase tracking-wider cursor-pointer"
                    >
                      Show all rooms
                    </button>
                  </div>
                ) : (
                  visibleRoomCards.map((card) => {
                    const isSelected =
                      selectedCard?.spec.id === card.spec.id;
                    const photoIdx = photoIndexes[card.spec.id] || 0;
                    const activePhoto = card.photos[photoIdx] || card.photos[0];
                    const isExpanded = Boolean(expandedRateIds[card.spec.id]);

                    return (
                      <article
                        key={card.spec.id}
                        className={`bg-white rounded-[16px] p-4 sm:p-6 transition-all duration-200 border ${
                          isSelected
                            ? 'border-[#111111] shadow-[0_6px_24px_rgba(0,0,0,0.06)]'
                            : 'border-black/[0.04] hover:border-black/15 shadow-[0_1px_4px_rgba(0,0,0,0.03)]'
                        }`}
                      >
                        <div className="grid grid-cols-1 md:grid-cols-[240px_minmax(0,1fr)] xl:grid-cols-[268px_minmax(0,1fr)] gap-5 sm:gap-7">
                          {/* Photo Carousel */}
                          <div>
                            <div className="relative aspect-[4/3] rounded-[12px] overflow-hidden bg-[#EAE8E6] group">
                              <button
                                type="button"
                                onClick={() =>
                                  setLightbox({
                                    title: card.spec.name,
                                    photos: card.photos,
                                    index: photoIdx,
                                  })
                                }
                                className="w-full h-full block cursor-zoom-in"
                                aria-label={`Inspect photos of ${card.spec.name}`}
                              >
                                <ResilientImage
                                  src={activePhoto}
                                  alt={`${card.spec.name} at ${property.name}`}
                                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                                />
                              </button>

                              {!card.spec.available && (
                                <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full bg-[#bb1e07] text-white text-[10px] font-bold uppercase tracking-wider">
                                  Waitlist
                                </span>
                              )}

                              {card.photos.length > 1 && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      cyclePhoto(card.spec.id, card.photos.length, -1)
                                    }
                                    aria-label="Previous photo"
                                    className="w-7 h-7 rounded-full bg-white/90 hover:bg-white text-[#111111] shadow flex items-center justify-center absolute left-2 top-1/2 -translate-y-1/2 md:opacity-0 md:group-hover:opacity-100 transition-opacity cursor-pointer"
                                  >
                                    <ChevronLeft className="w-4 h-4" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      cyclePhoto(card.spec.id, card.photos.length, 1)
                                    }
                                    aria-label="Next photo"
                                    className="w-7 h-7 rounded-full bg-white/90 hover:bg-white text-[#111111] shadow flex items-center justify-center absolute right-2 top-1/2 -translate-y-1/2 md:opacity-0 md:group-hover:opacity-100 transition-opacity cursor-pointer"
                                  >
                                    <ChevronRight className="w-4 h-4" />
                                  </button>

                                  <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex items-center gap-1.5">
                                    {card.photos.slice(0, 6).map((_, i) => (
                                      <button
                                        key={i}
                                        type="button"
                                        onClick={() =>
                                          setPhotoIndexes((prev) => ({
                                            ...prev,
                                            [card.spec.id]: i,
                                          }))
                                        }
                                        aria-label={`View photo ${i + 1}`}
                                        className={`w-1.5 h-1.5 rounded-full transition-all cursor-pointer ${
                                          i === photoIdx
                                            ? 'bg-white scale-125'
                                            : 'bg-white/55'
                                        }`}
                                      />
                                    ))}
                                  </div>
                                </>
                              )}
                            </div>

                            <button
                              type="button"
                              onClick={() =>
                                setLightbox({
                                  title: card.spec.name,
                                  photos: card.photos,
                                  index: photoIdx,
                                })
                              }
                              className="mt-2.5 text-[10.5px] font-bold uppercase tracking-[0.06em] text-[#57534E] hover:text-[#111111] cursor-pointer"
                            >
                              {card.photos.length} Image{card.photos.length === 1 ? '' : 's'}
                            </button>
                          </div>

                          {/* Details Column */}
                          <div className="flex flex-col">
                            <div className="flex items-start justify-between gap-4">
                              <h3 className="font-display text-[22px] sm:text-[26px] font-bold tracking-[-0.025em] leading-[1.15] text-[#111111]">
                                {card.spec.name}
                              </h3>
                              <button
                                type="button"
                                onClick={() => {
                                  if (card.spec.tour360Url) {
                                    setTour3dModal({
                                      title: `${card.spec.name} — 3D Tour`,
                                      url: card.spec.tour360Url,
                                    });
                                  } else {
                                    setLightbox({
                                      title: card.spec.name,
                                      photos: card.photos,
                                      index: 0,
                                    });
                                  }
                                }}
                                className="shrink-0 text-[12px] font-semibold underline underline-offset-4 text-[#111111] hover:text-[#bb1e07] transition-colors cursor-pointer pt-1"
                              >
                                See room in 3D
                              </button>
                            </div>

                            {card.spec.offerBanner && (
                              <div
                                className={`mt-2.5 inline-flex items-start gap-2 px-3 py-1.5 rounded-lg text-[11.5px] font-semibold leading-snug ${
                                  card.spec.soldOut
                                    ? 'bg-[#bb1e07]/10 text-[#941705]'
                                    : 'bg-[#B7FFBF]/55 text-[#111111]'
                                }`}
                              >
                                <span
                                  className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${
                                    card.spec.soldOut ? 'bg-[#bb1e07]' : 'bg-[#0aa3a9]'
                                  }`}
                                  aria-hidden="true"
                                />
                                <span>{card.spec.offerBanner}</span>
                              </div>
                            )}

                            <p className="mt-2.5 text-[13px] sm:text-[13.5px] leading-[1.6] text-[#3F3C39]">
                              {card.spec.description}
                            </p>

                            {/* Selectable Rate Box */}
                            <div
                              className={`mt-5 rounded-[10px] border transition-colors ${
                                isSelected
                                  ? 'border-[#111111] bg-[#FAF9F7]'
                                  : 'border-[#E6E4E0] bg-white hover:border-[#B5B2AD]'
                              }`}
                            >
                              <button
                                type="button"
                                onClick={() => selectRoom(card)}
                                className="w-full p-4 flex items-center justify-between gap-3 text-left cursor-pointer"
                              >
                                <div className="flex items-center gap-3 min-w-0">
                                  <span
                                    className={`w-[18px] h-[18px] rounded-full border-2 flex items-center justify-center shrink-0 transition-colors ${
                                      isSelected
                                        ? 'border-[#111111]'
                                        : 'border-[#9C9A97]'
                                    }`}
                                  >
                                    {isSelected && (
                                      <span className="w-2.5 h-2.5 rounded-full bg-[#111111]" />
                                    )}
                                  </span>
                                  <span className="text-[13px] sm:text-[13.5px] font-semibold text-[#111111] truncate">
                                    {card.spec.soldOut
                                      ? 'Sold Out · Waitlist Reservation'
                                      : !card.spec.available
                                      ? 'Waiting List Reservation'
                                      : stayType === 'student'
                                      ? 'Standard Student Rate'
                                      : stayType === 'hotel'
                                      ? 'Flexible Hotel Rate'
                                      : 'Short Stay Rate'}
                                  </span>
                                </div>

                                <span className="text-right shrink-0">
                                  <span className="flex items-baseline justify-end gap-2 tabular-nums whitespace-nowrap">
                                    {stayType === 'student' && card.spec.originalMonthlyPrice && (
                                      <span className="text-[12px] line-through text-[#8A8580] font-normal">
                                        {formatWbeAmount(card.spec.originalMonthlyPrice, property.currency)}
                                      </span>
                                    )}
                                    <span className="text-[13px] sm:text-[13.5px] font-bold text-[#111111]">
                                      {formatWbeAmount(card.unitRate, property.currency)}/
                                      {stayType === 'student' ? 'month' : 'night'}
                                    </span>
                                  </span>
                                  {stayType === 'student' && card.spec.perPerson && (
                                    <span className="block text-[10.5px] font-medium text-[#57534E]">
                                      per person
                                    </span>
                                  )}
                                </span>
                              </button>

                              {/* Expanded Rate Copy */}
                              {isExpanded && (
                                <div className="px-4 pb-2 pt-0 pl-[46px] text-[12px] leading-[1.6] text-[#57534E] space-y-2">
                                  <p>
                                    {stayType === 'student'
                                      ? 'Our rent is all inclusive and covers all utility costs as well as full access to our shared facilities, including fast WiFi, gym, cinema, shared study spaces, chill-out zones and 24/7 security.'
                                      : 'Includes high-speed Wi-Fi, fresh linens, private ensuite bathroom, and access to our lounge and fitness facilities throughout your stay.'}
                                  </p>
                                  <button
                                    type="button"
                                    onClick={() => onOpenPolicy('terms')}
                                    className="font-semibold underline underline-offset-2 text-[#111111] hover:text-[#bb1e07] cursor-pointer"
                                  >
                                    Terms &amp; Conditions
                                  </button>
                                </div>
                              )}

                              <div className="px-4 pb-3 pl-[46px]">
                                <button
                                  type="button"
                                  onClick={() => toggleRateExpand(card.spec.id)}
                                  className="inline-flex items-center gap-1 text-[11.5px] font-semibold text-[#3F3C39] hover:text-[#111111] cursor-pointer"
                                >
                                  <span>{isExpanded ? 'Read Less' : 'Read More'}</span>
                                  {isExpanded ? (
                                    <ChevronUp className="w-3.5 h-3.5" />
                                  ) : (
                                    <ChevronDown className="w-3.5 h-3.5" />
                                  )}
                                </button>
                              </div>
                            </div>

                            {/* Optional Add-on Extras for Selected Available Room */}
                            {isSelected && card.spec.available && (
                              <div className="mt-4 pt-4 border-t border-black/10">
                                <p className="text-[11px] font-bold uppercase tracking-[0.06em] text-[#57534E] mb-2.5">
                                  Optional Extras
                                </p>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                  {availableExtras.map((extra) => {
                                    const checked = selectedExtras.includes(extra.id);
                                    const price = convertFromEur(extra.eurPrice, property.currency);
                                    return (
                                      <button
                                        key={extra.id}
                                        type="button"
                                        onClick={() => toggleExtra(extra.id)}
                                        className={`p-3 rounded-xl border text-left transition-colors flex items-start gap-2.5 cursor-pointer ${
                                          checked
                                            ? 'border-[#111111] bg-[#FFF000]/15'
                                            : 'border-[#E6E4E0] hover:border-black/25 bg-white'
                                        }`}
                                      >
                                        <span
                                          className={`mt-0.5 w-4 h-4 rounded flex items-center justify-center shrink-0 border ${
                                            checked
                                              ? 'bg-[#111111] border-[#111111] text-white'
                                              : 'border-[#B8B6B3] bg-white'
                                          }`}
                                        >
                                          {checked && <Check className="w-3 h-3 stroke-[3]" />}
                                        </span>
                                        <span className="min-w-0 flex-1">
                                          <span className="flex items-center justify-between gap-2 text-[12px] font-semibold text-[#111111]">
                                            <span className="truncate">{extra.label}</span>
                                            <span className="tabular-nums shrink-0 text-[11px]">
                                              +{formatWbeAmount(price, property.currency)}
                                            </span>
                                          </span>
                                          <span className="block text-[11px] text-[#57534E] mt-0.5 leading-snug">
                                            {extra.description}
                                          </span>
                                        </span>
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      </article>
                    );
                  })
                )}
              </div>

              {/* Right: Sticky Dark Summary Box */}
              <aside className="hidden lg:block lg:sticky lg:top-[100px]">
                {renderSummaryCard(false)}
              </aside>
            </div>
          </>
        ) : (
          /* Step 3: Registration */
          <div className="animate-panel-swap">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="inline-flex items-center gap-2 text-[12.5px] font-bold uppercase tracking-[0.06em] text-[#57534E] hover:text-[#111111] mb-4 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Rooms &amp; Extras
            </button>

            <h1 className="font-display text-[34px] sm:text-[46px] lg:text-[50px] font-bold tracking-[-0.03em] leading-[1.06] text-[#111111] mb-6 sm:mb-8">
              {waitlistMode ? 'Join the Waiting List.' : 'Your Registration.'}
            </h1>

            <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_330px] xl:grid-cols-[minmax(0,1fr)_360px] gap-6 xl:gap-8 items-start">
              <form
                onSubmit={handleSubmitBooking}
                className="bg-white rounded-[16px] p-6 sm:p-8 border border-black/[0.04] shadow-[0_2px_10px_rgba(0,0,0,0.03)] space-y-5"
              >
                {!user && (
                  <div className="rounded-xl bg-[#B7FFBF]/40 border border-[#B7FFBF] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-start gap-2.5 text-[13px] text-[#111111]">
                      <Info className="w-4 h-4 mt-0.5 shrink-0" />
                      <span>
                        Sign in with Google so your reservation is saved straight to{' '}
                        <strong>My Basecamp</strong>.
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => void signInWithGoogle()}
                      className="px-4 py-2 rounded-full bg-[#111111] text-white text-[11px] font-bold uppercase tracking-wider shrink-0 cursor-pointer"
                    >
                      Sign In
                    </button>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block text-[12px] font-bold uppercase tracking-[0.04em] text-[#57534E]">
                    Full Name *
                    <input
                      type="text"
                      required
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      placeholder="Alex Novak"
                      className="mt-1.5 w-full px-4 py-3 rounded-xl border border-[#D4D2CF] text-[14px] font-normal text-[#111111] focus:outline-none focus:border-[#111111]"
                    />
                  </label>
                  <label className="block text-[12px] font-bold uppercase tracking-[0.04em] text-[#57534E]">
                    Email Address *
                    <input
                      type="email"
                      required
                      value={guestEmail}
                      onChange={(e) => setGuestEmail(e.target.value)}
                      placeholder="alex@university.edu"
                      className="mt-1.5 w-full px-4 py-3 rounded-xl border border-[#D4D2CF] text-[14px] font-normal text-[#111111] focus:outline-none focus:border-[#111111]"
                    />
                  </label>
                </div>

                <label className="block text-[12px] font-bold uppercase tracking-[0.04em] text-[#57534E]">
                  Phone Number (Optional)
                  <input
                    type="tel"
                    value={guestPhone}
                    onChange={(e) => setGuestPhone(e.target.value)}
                    placeholder="+48 600 000 000"
                    className="mt-1.5 w-full px-4 py-3 rounded-xl border border-[#D4D2CF] text-[14px] font-normal text-[#111111] focus:outline-none focus:border-[#111111]"
                  />
                </label>

                <label className="block text-[12px] font-bold uppercase tracking-[0.04em] text-[#57534E]">
                  Notes / Arrival Preferences (Optional)
                  <textarea
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Let us know your estimated arrival time, quiet floor preference, or questions."
                    className="mt-1.5 w-full px-4 py-3 rounded-xl border border-[#D4D2CF] text-[14px] font-normal text-[#111111] focus:outline-none focus:border-[#111111] resize-none"
                  />
                </label>

                <label className="flex items-start gap-3 cursor-pointer pt-1">
                  <input
                    type="checkbox"
                    checked={acceptedTerms}
                    onChange={(e) => setAcceptedTerms(e.target.checked)}
                    className="mt-0.5 w-4 h-4 accent-[#111111] cursor-pointer"
                  />
                  <span className="text-[13px] text-[#3F3C39] leading-snug">
                    I agree to the{' '}
                    <button
                      type="button"
                      onClick={() => onOpenPolicy('terms')}
                      className="underline font-semibold text-[#111111] hover:text-[#bb1e07]"
                    >
                      Terms &amp; Conditions
                    </button>{' '}
                    and{' '}
                    <button
                      type="button"
                      onClick={() => onOpenPolicy('privacy')}
                      className="underline font-semibold text-[#111111] hover:text-[#bb1e07]"
                    >
                      Privacy Policy
                    </button>
                    . No card payment is charged at this step.
                  </span>
                </label>

                {errorMsg && (
                  <p className="text-[13px] font-semibold text-[#bb1e07] bg-[#bb1e07]/10 px-4 py-3 rounded-xl">
                    {errorMsg}
                  </p>
                )}

                <div className="pt-2 lg:hidden">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3.5 rounded-full bg-[#FFF000] hover:bg-[#FFFF66] disabled:opacity-60 text-[#111111] text-[12.5px] font-bold uppercase tracking-[0.06em] flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                    {waitlistMode ? 'Join Waiting List' : 'Complete Booking'}
                  </button>
                </div>
              </form>

              <aside className="hidden lg:block lg:sticky lg:top-[100px]">
                {renderSummaryCard(false)}
              </aside>
            </div>
          </div>
        )}
      </main>

      {/* Mobile Sticky Summary Bar */}
      {!confirmation && (
        <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[#0D0D0D] text-white border-t border-white/15 px-4 py-3 shadow-[0_-8px_30px_rgba(0,0,0,0.2)]">
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setMobileSummaryOpen(true)}
              className="text-left min-w-0 cursor-pointer"
            >
              <p className="text-[10.5px] text-white/60 uppercase tracking-wider truncate">
                {selectedCard?.spec.name || 'Select a room'} · View summary
              </p>
              <p className="text-[15px] font-bold tabular-nums text-white">
                {waitlistMode
                  ? 'Waitlist (Free)'
                  : formatWbeAmountPrefix(pricing.upfrontTotal, property.currency)}
              </p>
            </button>

            <button
              type="button"
              onClick={handleContinueOrSubmit}
              disabled={submitting || !selectedCard}
              className="px-6 py-3 rounded-full bg-[#FFF000] text-[#111111] text-[11.5px] font-bold uppercase tracking-[0.06em] shrink-0 cursor-pointer flex items-center gap-1.5"
            >
              {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              {step === 2 ? 'Continue' : 'Book'}
            </button>
          </div>
        </div>
      )}

      {/* Mobile Expandable Summary Sheet */}
      {mobileSummaryOpen && (
        <div className="lg:hidden fixed inset-0 z-50 bg-black/60 flex items-end">
          <div className="w-full max-h-[85vh] overflow-y-auto animate-panel-swap">
            {renderSummaryCard(true)}
          </div>
        </div>
      )}

      {/* Minimal Dark Footer matching RPM | WBE blueprint */}
      <footer className="bg-[#1e1e1e] text-white/80 py-4 px-5 sm:px-8 text-[11.5px] mt-auto">
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onOpenPolicy('terms')}
            className="hover:text-white transition-colors cursor-pointer"
          >
            Impressum
          </button>
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => onOpenPolicy('privacy')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Privacy Policy
            </button>
            <button
              type="button"
              onClick={() => onOpenPolicy('cookies')}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Cookies Policy
            </button>
          </div>
        </div>
      </footer>

      {/* Photo Lightbox Modal */}
      {lightbox && (
        <div
          className="fixed inset-0 z-[70] bg-black/90 flex items-center justify-center p-4"
          onClick={() => setLightbox(null)}
        >
          <button
            type="button"
            onClick={() => setLightbox(null)}
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer"
            aria-label="Close gallery"
          >
            <X className="w-5 h-5" />
          </button>

          <div
            className="max-w-[920px] w-full"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[16/10] rounded-2xl overflow-hidden bg-black">
              <ResilientImage
                src={lightbox.photos[lightbox.index]}
                alt={`${lightbox.title} photo ${lightbox.index + 1}`}
                className="w-full h-full object-contain"
              />
              {lightbox.photos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setLightbox((prev) =>
                        prev
                          ? {
                              ...prev,
                              index:
                                (prev.index - 1 + prev.photos.length) %
                                prev.photos.length,
                            }
                          : null
                      )
                    }
                    className="w-10 h-10 rounded-full bg-white/90 text-[#111111] flex items-center justify-center absolute left-3 top-1/2 -translate-y-1/2 cursor-pointer"
                    aria-label="Previous image"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setLightbox((prev) =>
                        prev
                          ? { ...prev, index: (prev.index + 1) % prev.photos.length }
                          : null
                      )
                    }
                    className="w-10 h-10 rounded-full bg-white/90 text-[#111111] flex items-center justify-center absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer"
                    aria-label="Next image"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>
            <p className="mt-3 text-center text-white/85 text-[13px] font-medium">
              {lightbox.title} — {lightbox.index + 1} / {lightbox.photos.length}
            </p>
          </div>
        </div>
      )}

      {/* 3D Matterport Tour Modal */}
      {tour3dModal && (
        <div
          className="fixed inset-0 z-[70] bg-black/85 flex items-center justify-center p-4"
          onClick={() => setTour3dModal(null)}
        >
          <div
            className="bg-white rounded-2xl overflow-hidden w-full max-w-[1000px] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-black/10 flex items-center justify-between">
              <h3 className="font-display font-bold text-[#111111] text-[16px]">
                {tour3dModal.title}
              </h3>
              <button
                type="button"
                onClick={() => setTour3dModal(null)}
                className="w-8 h-8 rounded-full hover:bg-black/5 flex items-center justify-center cursor-pointer"
                aria-label="Close 3D tour"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="aspect-[16/9] bg-black">
              <iframe
                src={tour3dModal.url}
                title={tour3dModal.title}
                className="w-full h-full border-0"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
