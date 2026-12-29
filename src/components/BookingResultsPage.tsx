import { useEffect, useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  collection,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import {
  AlertTriangle,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  CreditCard,
  Loader2,
  MapPin,
  Search,
  Smartphone,
  Users,
  Wallet,
} from 'lucide-react';
import {
  ALL_PROPERTIES,
  CORRIDOR_META,
  formatMoney,
  PROMO_CODES,
  STUDENT_PROPERTIES,
} from '../data/properties';
import { getLocationDetail } from '../data/locationDetails';
import {
  db,
  generateDocId,
  handleFirestoreError,
  OperationType,
  signInWithGoogle,
} from '../firebase';
import type { BookingRecord, Property, PropertyCode, RoomOption, StayType } from '../types';
import type { BookingModalInit } from './BookingModal';
import type { PortalTab } from './PortalModal';
import { OllurLogo } from './Navbar';
import { ResilientImage } from './ResilientImage';

interface BookingResultsPageProps {
  init: BookingModalInit | null;
  user: User | null;
  onExitHome: () => void;
  onOpenLocation: (property: Property) => void;
  onOpenPortal: (tab?: PortalTab) => void;
  onOpenContact: () => void;
  onOpenFaqs: () => void;
  onOpenPolicy: (policy: 'privacy' | 'terms' | 'cookies') => void;
  onSyncUrlParams: (nextInit: BookingModalInit) => void;
}

type PaymentMethodId = 'momo' | 'mpesa' | 'card' | 'bank' | 'arrival';

const PAYMENT_METHODS: Array<{
  id: PaymentMethodId;
  label: string;
  hint: string;
  icon: typeof Smartphone;
}> = [
  {
    id: 'momo',
    label: 'MTN MoMo',
    hint: 'Share reference with house team',
    icon: Smartphone,
  },
  {
    id: 'mpesa',
    label: 'M-Pesa',
    hint: 'Mobile money settlement ref',
    icon: Smartphone,
  },
  {
    id: 'card',
    label: 'Visa / Mastercard',
    hint: 'Invoice link sent by house lead',
    icon: CreditCard,
  },
  {
    id: 'bank',
    label: 'Bank Transfer',
    hint: 'Local or international bank ref',
    icon: Building2,
  },
  {
    id: 'arrival',
    label: 'Pay on Arrival',
    hint: 'Settle at check-in desk',
    icon: Wallet,
  },
];

const EXTRAS = [
  {
    id: 'meal-bundle',
    title: 'House Meal Bundle (20 meals)',
    description: 'Daily home-cooked meals and coffee loaded onto your Ollur Passport Card.',
    priceUsd: 24,
    billing: 'monthly' as const,
  },
  {
    id: 'airport-pickup',
    title: 'Airport Pickup & Flex Check-In',
    description: 'Ride straight to the house arranged by the on-site host.',
    priceUsd: 18,
    billing: 'one-off' as const,
  },
  {
    id: 'pod-padlock',
    title: 'Locker Padlock',
    description: 'Combination steel lock ready at your bed or desk on arrival.',
    priceUsd: 5,
    billing: 'one-off' as const,
  },
];

function calcDaysBetween(start: string, end: string): number {
  const s = new Date(`${start}T00:00:00Z`).getTime();
  const e = new Date(`${end}T00:00:00Z`).getTime();
  if (Number.isNaN(s) || Number.isNaN(e) || e <= s) return 1;
  return Math.max(1, Math.round((e - s) / 86400000));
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
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [stayType, setStayType] = useState<StayType>(init?.stayType || 'student');
  const [propertyCode, setPropertyCode] = useState<PropertyCode>(init?.propertyCode || 'KLA');
  const [checkIn, setCheckIn] = useState(init?.checkIn || '2026-01-06');
  const [checkOut, setCheckOut] = useState(init?.checkOut || '2026-04-06');
  const [guests, setGuests] = useState(init?.guests || 1);
  const [selectedRoomId, setSelectedRoomId] = useState(init?.roomId || '');
  const [selectedExtras, setSelectedExtras] = useState<string[]>([]);
  const [promoCode, setPromoCode] = useState(init?.promoCode || '');
  const [waitlistMode, setWaitlistMode] = useState(Boolean(init?.waitlistMode));
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>('momo');

  const [guestName, setGuestName] = useState(user?.displayName || '');
  const [guestEmail, setGuestEmail] = useState(user?.email || '');
  const [guestPhone, setGuestPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [ownActiveBookings, setOwnActiveBookings] = useState<BookingRecord[]>([]);
  const [confirmation, setConfirmation] = useState<{
    ref: string;
    isWaitlist: boolean;
    paymentMethod?: PaymentMethodId;
    paymentRef?: string;
  } | null>(null);

  const property = useMemo(
    () => ALL_PROPERTIES.find((p) => p.code === propertyCode) || STUDENT_PROPERTIES[0],
    [propertyCode]
  );
  const detail = useMemo(() => getLocationDetail(property), [property]);

  useEffect(() => {
    if (!init) return;
    if (init.propertyCode) setPropertyCode(init.propertyCode);
    if (init.stayType) setStayType(init.stayType);
    if (init.roomId) setSelectedRoomId(init.roomId);
    if (init.checkIn) setCheckIn(init.checkIn);
    if (init.checkOut) setCheckOut(init.checkOut);
    if (init.guests) setGuests(init.guests);
    if (init.promoCode !== undefined) setPromoCode(init.promoCode);
    if (init.waitlistMode !== undefined) setWaitlistMode(init.waitlistMode);
  }, [init]);

  const activeRoom: RoomOption = useMemo(
    () => property.rooms.find((r) => r.id === selectedRoomId) || property.rooms[0],
    [property, selectedRoomId]
  );

  useEffect(() => {
    if (!user) {
      setOwnActiveBookings([]);
      return;
    }
    let active = true;
    async function loadOwnBookings() {
      try {
        const snap = await getDocs(
          query(collection(db, 'bookings'), where('userId', '==', user!.uid), limit(50))
        );
        if (!active) return;
        const rows = snap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<BookingRecord, 'id'>) }))
          .filter((b) => b.status !== 'cancelled');
        setOwnActiveBookings(rows);
      } catch {
        // Non-blocking conflict check
      }
    }
    loadOwnBookings();
    return () => {
      active = false;
    };
  }, [user]);

  const overlappingBooking = useMemo(() => {
    if (waitlistMode || !checkIn || !checkOut) return null;
    return (
      ownActiveBookings.find((b) => b.checkIn <= checkOut && b.checkOut >= checkIn) || null
    );
  }, [ownActiveBookings, checkIn, checkOut, waitlistMode]);

  useEffect(() => {
    onSyncUrlParams({
      stayType,
      propertyCode,
      roomId: activeRoom?.id,
      checkIn,
      checkOut,
      guests,
      promoCode: promoCode.trim() || undefined,
      waitlistMode,
    });
  }, [stayType, propertyCode, activeRoom?.id, checkIn, checkOut, guests, promoCode, waitlistMode, onSyncUrlParams]);

  const pricing = useMemo(() => {
    const days = calcDaysBetween(checkIn, checkOut);
    const months = Math.max(1, Math.round(days / 30));
    const isShort =
      stayType === 'hotel' ||
      activeRoom.id.endsWith('-flex') ||
      (stayType === 'short-stay' && days < 20);
    const baseRate = isShort ? activeRoom.nightlyPrice * days : activeRoom.monthlyPrice * months;
    const cleanCode = promoCode.trim().toUpperCase();
    const matchedPromo = PROMO_CODES.find(
      (p) => p.code === cleanCode && p.applicableTo.includes(stayType)
    );
    const discount = matchedPromo
      ? Number(((baseRate * matchedPromo.discountPercent) / 100).toFixed(2))
      : 0;
    const extrasTotal = selectedExtras.reduce((sum, id) => {
      const ex = EXTRAS.find((e) => e.id === id);
      if (!ex) return sum;
      return sum + (ex.billing === 'monthly' && !isShort ? ex.priceUsd * months : ex.priceUsd);
    }, 0);
    const deposit = stayType === 'student' && !isShort ? activeRoom.monthlyPrice : 0;
    const firstMonth = isShort ? baseRate : activeRoom.monthlyPrice;
    const upfrontTotal = Number((firstMonth + deposit + extrasTotal - discount).toFixed(2));
    const grandTotal = Math.max(0, Number((baseRate + extrasTotal - discount).toFixed(2)));
    return { isShort, days, months, baseRate, matchedPromo, discount, extrasTotal, deposit, firstMonth, upfrontTotal, grandTotal };
  }, [checkIn, checkOut, stayType, activeRoom, promoCode, selectedExtras]);

  const toggleExtra = (id: string) =>
    setSelectedExtras((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!guestName.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(guestEmail.trim())) {
      setErrorMsg('Please enter your full name and a valid email address.');
      return;
    }
    if (!acceptedTerms) {
      setErrorMsg('Please accept the house rules and terms to continue.');
      return;
    }
    let activeUser = user;
    if (!activeUser) {
      try {
        activeUser = await signInWithGoogle();
      } catch {
        setErrorMsg('Please sign in with Google to save your booking.');
        return;
      }
    }
    setSubmitting(true);
    try {
      const bookingId = generateDocId(waitlistMode ? 'wl' : 'bk');
      const ref = `OLR-${new Date().getFullYear()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
      if (waitlistMode) {
        await setDoc(doc(db, 'waitingList', bookingId), {
          userId: activeUser.uid,
          propertyCode: property.code,
          propertyName: property.name,
          country: property.country,
          stayType,
          roomType: activeRoom.name,
          preferredMoveIn: checkIn,
          guestName: guestName.trim().slice(0, 120),
          guestEmail: guestEmail.trim().slice(0, 160),
          ...(guestPhone.trim() ? { guestPhone: guestPhone.trim().slice(0, 40) } : {}),
          ...(notes.trim() ? { notes: notes.trim().slice(0, 500) } : {}),
          status: 'active',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        setConfirmation({ ref: bookingId.toUpperCase().slice(0, 12), isWaitlist: true });
      } else {
        const payRef = `PAY-${new Date().getFullYear()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
        const payStatus = paymentMethod === 'arrival' ? 'pay_on_arrival' : 'pending_settlement';
        await setDoc(doc(db, 'bookings', bookingId), {
          userId: activeUser.uid,
          bookingRef: ref,
          propertyCode: property.code,
          propertyName: property.name,
          country: property.country,
          stayType,
          roomType: activeRoom.name,
          checkIn,
          checkOut,
          guests: Math.min(4, Math.max(1, Math.round(guests))),
          discountAmount: pricing.discount,
          totalPrice: pricing.grandTotal,
          currency: 'USD',
          guestName: guestName.trim().slice(0, 120),
          guestEmail: guestEmail.trim().slice(0, 160),
          ...(pricing.matchedPromo ? { promoCode: pricing.matchedPromo.code } : {}),
          ...(guestPhone.trim() ? { guestPhone: guestPhone.trim().slice(0, 40) } : {}),
          ...(notes.trim() ? { notes: notes.trim().slice(0, 600) } : {}),
          paymentMethod,
          paymentStatus: payStatus,
          paymentRef: payRef,
          status: 'confirmed',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        setConfirmation({ ref, isWaitlist: false, paymentMethod, paymentRef: payRef });
      }
    } catch (error) {
      setErrorMsg('Unable to complete booking. Please try again.');
      handleFirestoreError(error, OperationType.CREATE, waitlistMode ? 'waitingList' : 'bookings');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#111111]">
      {/* Exact Basecamp WBE Header */}
      <header className="sticky top-0 z-30 bg-white border-b border-[#EFEEEA]">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
          <button type="button" onClick={onExitHome} className="cursor-pointer shrink-0">
            <OllurLogo size="sm" />
          </button>

          <div className="hidden md:flex items-center gap-6 text-[11px] font-bold uppercase tracking-[0.08em]">
            {[
              { n: 1 as const, label: 'Location & Dates' },
              { n: 2 as const, label: 'Rooms & Extras' },
              { n: 3 as const, label: 'Registration' },
            ].map((item) => (
              <button
                key={item.n}
                type="button"
                onClick={() => !confirmation && setStep(item.n)}
                className={`inline-flex items-center gap-2 cursor-pointer ${
                  step === item.n ? 'text-[#111111]' : step > item.n ? 'text-[#0aa3a9]' : 'text-[#8A8580]'
                }`}
              >
                <span
                  className={`w-5 h-5 rounded-full text-[10px] flex items-center justify-center ${
                    step > item.n
                      ? 'bg-[#B7FFBF] text-[#111111]'
                      : step === item.n
                      ? 'bg-[#111111] text-white'
                      : 'border border-[#D9D6D2] text-[#8A8580]'
                  }`}
                >
                  {step > item.n ? <Check className="w-3 h-3 stroke-[3]" /> : item.n}
                </span>
                {item.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-4 text-xs font-medium text-[#3F3C39]">
            <button type="button" onClick={onOpenContact} className="hidden sm:inline hover:text-[#111111] cursor-pointer">
              Contact
            </button>
            <button type="button" onClick={onOpenFaqs} className="hidden sm:inline hover:text-[#111111] cursor-pointer">
              Help
            </button>
            <button
              type="button"
              onClick={() => onOpenPortal('bookings')}
              className="font-bold text-[#111111] hover:text-[#bb1e07] cursor-pointer"
            >
              {user ? 'MY OLLUR' : 'LOGIN'}
            </button>
          </div>
        </div>

        {/* Search Strip matching Basecamp PDF */}
        <div className="border-t border-[#EFEEEA] bg-white py-3">
          <div className="max-w-[920px] mx-auto px-4 flex flex-wrap items-center justify-center gap-3 sm:gap-5 text-xs">
            <div className="inline-flex items-center gap-2 border-b sm:border-b-0 sm:border-r border-[#EFEEEA] pb-1 sm:pb-0 sm:pr-5">
              <MapPin className="w-3.5 h-3.5 text-[#57534E]" />
              <select
                value={propertyCode}
                onChange={(e) => setPropertyCode(e.target.value as PropertyCode)}
                className="font-semibold bg-transparent focus:outline-none cursor-pointer"
              >
                {CORRIDOR_META.map((c) => (
                  <optgroup key={c.id} label={c.label}>
                    {STUDENT_PROPERTIES.filter((p) => p.country === c.id).map((p) => (
                      <option key={p.code} value={p.code}>
                        {p.name}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>
            <div className="inline-flex items-center gap-2 sm:border-r border-[#EFEEEA] sm:pr-5">
              <Calendar className="w-3.5 h-3.5 text-[#57534E]" />
              <input
                type="date"
                value={checkIn}
                onChange={(e) => setCheckIn(e.target.value)}
                className="font-semibold bg-transparent focus:outline-none tabular-nums"
              />
              <span>–</span>
              <input
                type="date"
                value={checkOut}
                min={checkIn}
                onChange={(e) => setCheckOut(e.target.value)}
                className="font-semibold bg-transparent focus:outline-none tabular-nums"
              />
            </div>
            <div className="inline-flex items-center gap-2">
              <Users className="w-3.5 h-3.5 text-[#57534E]" />
              <select
                value={guests}
                onChange={(e) => setGuests(Number(e.target.value))}
                className="font-semibold bg-transparent focus:outline-none cursor-pointer"
              >
                {[1, 2, 3, 4].map((n) => (
                  <option key={n} value={n}>
                    {n} Resident{n > 1 ? 's' : ''}
                  </option>
                ))}
              </select>
            </div>
            <span className="w-8 h-8 rounded-full bg-[#FFF000] text-[#111111] flex items-center justify-center shrink-0">
              <Search className="w-3.5 h-3.5" />
            </span>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-[1280px] w-full mx-auto px-5 sm:px-8 py-10 sm:py-14">
        {confirmation ? (
          <div className="max-w-lg mx-auto border border-[#D9D6D2] rounded-2xl p-8 text-center space-y-4">
            <div className="w-14 h-14 rounded-full bg-[#B7FFBF] text-[#111111] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h1 className="font-display text-3xl font-bold">
              {confirmation.isWaitlist ? 'You are on the list.' : 'Booking confirmed.'}
            </h1>
            <p className="text-sm text-[#57534E]">
              {activeRoom.name} at <strong>{property.name}</strong> has been saved to My Ollur.
            </p>
            <div className="rounded-xl bg-[#F6F5F1] border border-[#EFEEEA] p-4 space-y-1.5 text-left text-xs">
              <div className="flex justify-between gap-2">
                <span className="text-[#57534E]">Booking reference</span>
                <strong className="font-mono text-[#111111]">{confirmation.ref}</strong>
              </div>
              {!confirmation.isWaitlist && confirmation.paymentMethod && (
                <>
                  <div className="flex justify-between gap-2">
                    <span className="text-[#57534E]">Payment option</span>
                    <strong className="text-[#111111]">
                      {PAYMENT_METHODS.find((m) => m.id === confirmation.paymentMethod)?.label}
                    </strong>
                  </div>
                  {confirmation.paymentRef && (
                    <div className="flex justify-between gap-2">
                      <span className="text-[#57534E]">Payment reference</span>
                      <strong className="font-mono text-[#077b80]">{confirmation.paymentRef}</strong>
                    </div>
                  )}
                </>
              )}
            </div>
            {!confirmation.isWaitlist && (
              <p className="text-[11px] text-[#57534E] leading-relaxed">
                No money was charged on this screen. Our house team will send payment instructions using your reference, or you can settle on arrival.
              </p>
            )}
            <div className="flex flex-wrap justify-center gap-3 pt-3">
              <button
                type="button"
                onClick={() => onOpenPortal(confirmation.isWaitlist ? 'waitlist' : 'bookings')}
                className="px-6 py-2.5 rounded-full bg-[#111111] text-white text-xs font-bold uppercase tracking-wider cursor-pointer"
              >
                Open My Ollur
              </button>
              <button
                type="button"
                onClick={onExitHome}
                className="px-6 py-2.5 rounded-full border border-[#D9D6D2] text-xs font-bold uppercase tracking-wider cursor-pointer"
              >
                Home
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
              <div>
                <h1 className="font-display text-4xl sm:text-5xl font-bold tracking-[-0.03em]">
                  {step === 1 ? 'Choose Your Room.' : step === 2 ? 'Optional Extras.' : 'Your Details.'}
                </h1>
                <p className="text-sm text-[#57534E] mt-2">
                  Please select your preferred pod, room or Micro-Pass to continue.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenLocation(property)}
                className="text-xs font-bold underline text-[#111111] hover:text-[#bb1e07] cursor-pointer"
              >
                View {property.name} details
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Left Column: Room Cards */}
              <div className="lg:col-span-8 space-y-5">
                {step === 1 &&
                  property.rooms.map((room, idx) => {
                    const selected = room.id === activeRoom.id;
                    const price = pricing.isShort ? room.nightlyPrice : room.monthlyPrice;
                    const img = detail.heroGallery[idx % detail.heroGallery.length]?.url || property.imageUrl;

                    return (
                      <div
                        key={room.id}
                        onClick={() => setSelectedRoomId(room.id)}
                        className={`rounded-xl border bg-white p-5 grid grid-cols-1 sm:grid-cols-12 gap-5 cursor-pointer transition-all ${
                          selected ? 'border-[#111111] ring-1 ring-[#111111]' : 'border-[#D9D6D2] hover:border-[#111111]/50'
                        }`}
                      >
                        <div className="sm:col-span-4 rounded-lg overflow-hidden aspect-[4/3] bg-[#EFEEEA]">
                          <ResilientImage src={img} alt={room.name} className="w-full h-full object-cover" />
                        </div>
                        <div className="sm:col-span-8 flex flex-col justify-between gap-4">
                          <div>
                            <h2 className="font-display text-2xl font-bold text-[#111111]">
                              {room.name}
                            </h2>
                            <p className="text-xs text-[#57534E] mt-1 leading-relaxed">
                              {room.description}
                            </p>
                          </div>

                          <div className="border-t border-[#EFEEEA] pt-3 flex items-center justify-between gap-3">
                            <span className="inline-flex items-center gap-2.5 text-xs font-bold">
                              <span
                                className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                                  selected ? 'border-[#111111] bg-[#111111]' : 'border-[#8A8580]'
                                }`}
                              >
                                {selected && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                              </span>
                              Standard Ollur Rate
                            </span>
                            <div className="text-right">
                              <p className="text-sm font-bold tabular-nums">
                                {formatMoney(price, 'USD')}/{pricing.isShort ? 'day' : 'month'}
                              </p>
                              {room.localEquivalent && (
                                <p className="text-[10px] text-[#57534E]">{room.localEquivalent}</p>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}

                {step === 2 && (
                  <div className="space-y-4">
                    {EXTRAS.map((extra) => {
                      const checked = selectedExtras.includes(extra.id);
                      return (
                        <button
                          key={extra.id}
                          type="button"
                          onClick={() => toggleExtra(extra.id)}
                          className={`w-full text-left rounded-xl border p-5 flex items-center justify-between gap-4 cursor-pointer ${
                            checked ? 'border-[#111111] bg-[#F6F5F1]' : 'border-[#D9D6D2] bg-white'
                          }`}
                        >
                          <div>
                            <h3 className="font-display text-base font-bold">{extra.title}</h3>
                            <p className="text-xs text-[#57534E] mt-0.5">{extra.description}</p>
                          </div>
                          <span className="font-bold text-sm tabular-nums shrink-0">
                            ${extra.priceUsd} ({extra.billing})
                          </span>
                        </button>
                      );
                    })}
                    <div className="rounded-xl border border-[#D9D6D2] p-5">
                      <label htmlFor="wbe-promo" className="block text-xs font-bold mb-2">
                        Promo code (LAUNCH10, COHORT15, SPRINT12)
                      </label>
                      <input
                        id="wbe-promo"
                        type="text"
                        value={promoCode}
                        onChange={(e) => setPromoCode(e.target.value)}
                        placeholder="Enter promo code"
                        className="w-full h-10 px-3 rounded-lg border border-[#D9D6D2] text-sm uppercase placeholder:normal-case"
                      />
                    </div>
                  </div>
                )}

                {step === 3 && (
                  <form id="wbe-form" onSubmit={handleConfirm} className="rounded-xl border border-[#D9D6D2] p-6 space-y-5">
                    {errorMsg && (
                      <p className="text-xs text-[#941705] bg-[#bb1e07]/10 px-3 py-2 rounded-lg">
                        {errorMsg}
                      </p>
                    )}

                    {overlappingBooking && (
                      <div className="rounded-xl border border-amber-300 bg-amber-50 p-3.5 flex items-start gap-2.5 text-xs text-amber-900">
                        <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
                        <div>
                          <p className="font-bold">You already have a stay overlapping these dates</p>
                          <p className="mt-0.5">
                            {overlappingBooking.propertyName} ({overlappingBooking.checkIn} to {overlappingBooking.checkOut}, Ref {overlappingBooking.bookingRef}). You can still continue, or adjust your dates above.
                          </p>
                        </div>
                      </div>
                    )}

                    <div className="space-y-3">
                      <p className="text-xs font-bold uppercase tracking-[0.08em] text-[#57534E]">
                        1. Guest contact
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <input
                          type="text"
                          required
                          placeholder="Full name"
                          value={guestName}
                          onChange={(e) => setGuestName(e.target.value)}
                          className="h-11 px-3.5 rounded-lg border border-[#D9D6D2] text-sm"
                        />
                        <input
                          type="email"
                          required
                          placeholder="Email address"
                          value={guestEmail}
                          onChange={(e) => setGuestEmail(e.target.value)}
                          className="h-11 px-3.5 rounded-lg border border-[#D9D6D2] text-sm"
                        />
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <input
                          type="tel"
                          placeholder="Phone / WhatsApp / MoMo (optional)"
                          value={guestPhone}
                          onChange={(e) => setGuestPhone(e.target.value)}
                          className="h-11 px-3.5 rounded-lg border border-[#D9D6D2] text-sm"
                        />
                        <input
                          type="text"
                          placeholder="Arrival time or notes (optional)"
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          className="h-11 px-3.5 rounded-lg border border-[#D9D6D2] text-sm"
                        />
                      </div>
                    </div>

                    {!waitlistMode && (
                      <div className="space-y-3 pt-2 border-t border-[#EFEEEA]">
                        <div>
                          <p className="text-xs font-bold uppercase tracking-[0.08em] text-[#57534E]">
                            2. How would you like to pay?
                          </p>
                          <p className="text-[11px] text-[#57534E] mt-0.5">
                            No card or mobile wallet is charged today. We save your choice and send a payment reference to complete settlement directly or at check-in.
                          </p>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          {PAYMENT_METHODS.map((pm) => {
                            const Icon = pm.icon;
                            const active = paymentMethod === pm.id;
                            return (
                              <button
                                key={pm.id}
                                type="button"
                                onClick={() => setPaymentMethod(pm.id)}
                                className={`text-left rounded-xl border p-3 flex items-center gap-3 transition-all cursor-pointer ${
                                  active
                                    ? 'border-[#111111] bg-[#E9FFED]/60 ring-1 ring-[#111111]'
                                    : 'border-[#D9D6D2] bg-white hover:border-[#111111]/40'
                                }`}
                              >
                                <span
                                  className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                                    active ? 'bg-[#111111] text-[#B7FFBF]' : 'bg-[#F6F5F1] text-[#57534E]'
                                  }`}
                                >
                                  <Icon className="w-4 h-4" />
                                </span>
                                <span className="min-w-0">
                                  <span className="block text-xs font-bold text-[#111111]">{pm.label}</span>
                                  <span className="block text-[10px] text-[#57534E] truncate">{pm.hint}</span>
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    <label className="flex items-start gap-2.5 text-xs text-[#57534E] cursor-pointer pt-1">
                      <input
                        type="checkbox"
                        checked={acceptedTerms}
                        onChange={(e) => setAcceptedTerms(e.target.checked)}
                        className="mt-0.5 accent-[#111111]"
                      />
                      <span>
                        I accept Ollur house rules and terms (deposit refunded with 30 days’ notice).
                      </span>
                    </label>
                  </form>
                )}

                {step > 1 && (
                  <button
                    type="button"
                    onClick={() => setStep((step - 1) as 1 | 2)}
                    className="px-5 py-2 rounded-full border border-[#D9D6D2] text-xs font-bold cursor-pointer"
                  >
                    ← Back
                  </button>
                )}
              </div>

              {/* Exact Basecamp Black Sticky Summary Card + Bright Yellow #FFF000 CONTINUE Button */}
              <aside className="lg:col-span-4 lg:sticky lg:top-36">
                <div className="rounded-xl bg-[#111111] text-white p-6 space-y-5 shadow-xl">
                  <h2 className="font-display text-2xl font-bold">Summary.</h2>

                  <div className="space-y-1.5 text-xs border-b border-white/15 pb-4">
                    <div className="flex justify-between gap-2">
                      <span className="text-white/65">Booking Details</span>
                      <span className="text-right font-semibold">
                        {property.name}
                        <span className="block font-normal text-white/75 tabular-nums">
                          {checkIn} – {checkOut}
                        </span>
                        <span className="block font-normal text-white/75">
                          {guests} Resident{guests > 1 ? 's' : ''}
                        </span>
                      </span>
                    </div>
                  </div>

                  <div className="space-y-2 text-xs border-b border-white/15 pb-4">
                    <p className="font-bold text-white">Upfront Payments</p>
                    <div className="flex justify-between text-white/80">
                      <span>Deposit (1x Month Rent)</span>
                      <span className="tabular-nums">USD {pricing.deposit.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-white/80">
                      <span>First Period</span>
                      <span className="tabular-nums">USD {pricing.firstMonth.toFixed(2)}</span>
                    </div>
                    <div className="flex justify-between text-white/80">
                      <span>Extras</span>
                      <span className="tabular-nums">USD {pricing.extrasTotal.toFixed(2)}</span>
                    </div>
                    {pricing.discount > 0 && (
                      <div className="flex justify-between text-[#B7FFBF]">
                        <span>Promo ({pricing.matchedPromo?.code})</span>
                        <span className="tabular-nums">-USD {pricing.discount.toFixed(2)}</span>
                      </div>
                    )}
                    <div className="flex justify-between font-bold text-sm pt-2">
                      <span>TOTAL</span>
                      <span className="tabular-nums">USD {pricing.upfrontTotal.toFixed(2)}</span>
                    </div>
                  </div>

                  <div className="space-y-1.5 text-xs">
                    <p className="font-bold text-white">
                      {pricing.isShort ? 'Daily Rate' : 'Monthly Rate'}
                    </p>
                    <div className="flex justify-between text-white/80">
                      <span>{activeRoom.name}</span>
                      <span className="tabular-nums">
                        USD {(pricing.isShort ? activeRoom.nightlyPrice : activeRoom.monthlyPrice).toFixed(2)}
                      </span>
                    </div>
                  </div>

                  {step < 3 ? (
                    <button
                      type="button"
                      onClick={() => setStep((step + 1) as 2 | 3)}
                      className="w-full py-3 rounded-full bg-[#FFF000] hover:bg-[#e8db00] text-[#111111] text-xs font-extrabold uppercase tracking-[0.08em] transition-colors cursor-pointer"
                    >
                      Continue
                    </button>
                  ) : (
                    <button
                      type="submit"
                      form="wbe-form"
                      disabled={submitting}
                      className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-full bg-[#FFF000] hover:bg-[#e8db00] text-[#111111] text-xs font-extrabold uppercase tracking-[0.08em] transition-colors cursor-pointer"
                    >
                      {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                      {waitlistMode ? 'Join Waiting List' : 'Confirm Booking'}
                    </button>
                  )}

                  <p className="text-[10px] text-white/60 text-center">
                    No card or wallet is charged today. We generate a reference for direct settlement or pay-on-arrival.
                  </p>
                </div>
              </aside>
            </div>
          </>
        )}
      </main>

      {/* Black Policy Bar matching Basecamp WBE PDF */}
      <footer className="bg-[#111111] text-white/75 text-[11px] py-4 px-5 sm:px-8">
        <div className="max-w-[1440px] mx-auto flex flex-wrap items-center justify-between gap-4">
          <button type="button" onClick={() => onOpenPolicy('terms')} className="hover:text-white cursor-pointer">
            Impressum
          </button>
          <div className="flex items-center gap-6">
            <button type="button" onClick={() => onOpenPolicy('privacy')} className="hover:text-white cursor-pointer">
              Privacy Policy
            </button>
            <button type="button" onClick={() => onOpenPolicy('cookies')} className="hover:text-white cursor-pointer">
              Cookies Policy
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
