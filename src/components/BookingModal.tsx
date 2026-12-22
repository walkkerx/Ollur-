import { useEffect, useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { CheckCircle2, Loader2, Tag, X } from 'lucide-react';
import {
  ALL_PROPERTIES,
  formatMoney,
  HOTEL_PROPERTIES,
  PROMO_CODES,
  STUDENT_PROPERTIES,
} from '../data/properties';
import {
  db,
  generateDocId,
  handleFirestoreError,
  OperationType,
  signInWithGoogle,
} from '../firebase';
import type { PropertyCode, StayType } from '../types';

export interface BookingModalInit {
  stayType: StayType;
  propertyCode: PropertyCode;
  roomId?: string;
  checkIn?: string;
  checkOut?: string;
  guests?: number;
  promoCode?: string;
  waitlistMode?: boolean;
}

interface BookingModalProps {
  open: boolean;
  init: BookingModalInit | null;
  user: User | null;
  onClose: () => void;
  onSuccessOpenPortal: (tab: 'bookings' | 'waitlist') => void;
}

function defaultDate(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

function calcDaysBetween(start: string, end: string): number {
  const s = new Date(`${start}T00:00:00Z`).getTime();
  const e = new Date(`${end}T00:00:00Z`).getTime();
  if (Number.isNaN(s) || Number.isNaN(e) || e <= s) return 1;
  return Math.max(1, Math.round((e - s) / 86400000));
}

export function BookingModal({
  open,
  init,
  user,
  onClose,
  onSuccessOpenPortal,
}: BookingModalProps) {
  const [stayType, setStayType] = useState<StayType>('student');
  const [propertyCode, setPropertyCode] = useState<PropertyCode>('WWEN');
  const [roomId, setRoomId] = useState('');
  const [checkIn, setCheckIn] = useState(() => defaultDate(14));
  const [checkOut, setCheckOut] = useState(() => defaultDate(194));
  const [guests, setGuests] = useState(1);
  const [promoCode, setPromoCode] = useState('');
  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [waitlistMode, setWaitlistMode] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmation, setConfirmation] = useState<{ ref: string; isWaitlist: boolean } | null>(null);

  useEffect(() => {
    if (!open) return;
    setErrorMsg('');
    setConfirmation(null);
    const nextStay = init?.stayType || 'student';
    setStayType(nextStay);
    const fallbackCode: PropertyCode = nextStay === 'hotel' ? 'PC' : 'WWEN';
    const nextCode = init?.propertyCode || fallbackCode;
    setPropertyCode(nextCode);
    const prop = ALL_PROPERTIES.find((p) => p.code === nextCode) || STUDENT_PROPERTIES[0];
    const nextRoom =
      prop.rooms.find((r) => r.id === init?.roomId) ||
      prop.rooms[0];
    setRoomId(nextRoom?.id || '');
    setWaitlistMode(Boolean(init?.waitlistMode || (nextRoom && !nextRoom.available)));
    setCheckIn(init?.checkIn || defaultDate(nextStay === 'hotel' ? 7 : 14));
    setCheckOut(
      init?.checkOut ||
        defaultDate(nextStay === 'hotel' ? 10 : nextStay === 'short-stay' ? 28 : 194)
    );
    setGuests(init?.guests || 1);
    setPromoCode(init?.promoCode || '');
    setGuestName(user?.displayName || '');
    setGuestEmail(user?.email || '');
  }, [open, init, user]);

  const propertyOptions = stayType === 'hotel' ? HOTEL_PROPERTIES : STUDENT_PROPERTIES;
  const property = useMemo(
    () =>
      ALL_PROPERTIES.find((p) => p.code === propertyCode) ||
      propertyOptions[0],
    [propertyCode, propertyOptions]
  );
  const room = useMemo(
    () => property.rooms.find((r) => r.id === roomId) || property.rooms[0],
    [property, roomId]
  );

  const pricing = useMemo(() => {
    const days = calcDaysBetween(checkIn, checkOut);
    let subtotal = 0;
    let durationLabel = '';
    if (stayType === 'student') {
      const months = Math.max(1, Math.round(days / 30));
      subtotal = months * (room?.monthlyPrice || 0);
      durationLabel = `${months} month${months === 1 ? '' : 's'}`;
    } else {
      subtotal = days * (room?.nightlyPrice || 0);
      durationLabel = `${days} night${days === 1 ? '' : 's'}`;
    }
    const cleanCode = promoCode.trim().toUpperCase();
    const matchedPromo = PROMO_CODES.find(
      (p) => p.code === cleanCode && p.applicableTo.includes(stayType)
    );
    const discount = matchedPromo ? Math.round((subtotal * matchedPromo.discountPercent) / 100) : 0;
    const total = Math.max(0, subtotal - discount);
    return {
      subtotal,
      discount,
      total,
      durationLabel,
      matchedPromo,
      cleanCode,
    };
  }, [checkIn, checkOut, stayType, room, promoCode]);

  if (!open) return null;

  const handleStaySwitch = (next: StayType) => {
    setStayType(next);
    const nextList = next === 'hotel' ? HOTEL_PROPERTIES : STUDENT_PROPERTIES;
    const nextProp = nextList.find((p) => p.code === propertyCode) || nextList[0];
    setPropertyCode(nextProp.code);
    setRoomId(nextProp.rooms[0]?.id || '');
    setWaitlistMode(!nextProp.rooms[0]?.available);
    setCheckOut(defaultDate(next === 'hotel' ? 10 : next === 'short-stay' ? 28 : 194));
  };

  const handlePropertyChange = (code: PropertyCode) => {
    setPropertyCode(code);
    const nextProp = ALL_PROPERTIES.find((p) => p.code === code) || STUDENT_PROPERTIES[0];
    setRoomId(nextProp.rooms[0]?.id || '');
    setWaitlistMode(!nextProp.rooms[0]?.available);
  };

  const handleRoomChange = (nextRoomId: string) => {
    setRoomId(nextRoomId);
    const nextRoom = property.rooms.find((r) => r.id === nextRoomId);
    if (nextRoom) {
      setWaitlistMode(!nextRoom.available);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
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
      if (waitlistMode) {
        const entryId = generateDocId('wl');
        const payload: Record<string, unknown> = {
          userId: activeUser.uid,
          propertyCode: property.code,
          propertyName: property.name,
          country: property.country,
          stayType,
          roomType: room.name,
          preferredMoveIn: checkIn,
          guestName: trimmedName,
          guestEmail: trimmedEmail,
          status: 'active',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        if (guestPhone.trim()) payload.guestPhone = guestPhone.trim().slice(0, 40);
        if (notes.trim()) payload.notes = notes.trim().slice(0, 500);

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
          roomType: room.name,
          checkIn,
          checkOut,
          guests: Math.min(4, Math.max(1, Math.round(guests))),
          discountAmount: pricing.discount,
          totalPrice: pricing.total,
          currency: property.currency,
          guestName: trimmedName,
          guestEmail: trimmedEmail,
          status: 'confirmed',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        if (pricing.matchedPromo) payload.promoCode = pricing.matchedPromo.code;
        if (guestPhone.trim()) payload.guestPhone = guestPhone.trim().slice(0, 40);
        if (notes.trim()) payload.notes = notes.trim().slice(0, 600);

        await setDoc(doc(db, 'bookings', bookingId), payload);
        setConfirmation({ ref, isWaitlist: false });
      }
    } catch (error) {
      setErrorMsg('Unable to complete your request. Please verify your email and try again.');
      handleFirestoreError(
        error,
        OperationType.CREATE,
        waitlistMode ? 'waitingList' : 'bookings'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl border border-[#D9D6D2] max-w-2xl w-full max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 bg-white border-b border-[#EFEEEA] px-6 py-4 flex items-center justify-between z-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#077b80]">
              {waitlistMode ? 'Waiting list request' : 'Direct reservation'}
            </p>
            <h2 id="booking-modal-title" className="font-display text-2xl font-bold text-[#201F1F]">
              {confirmation
                ? confirmation.isWaitlist
                  ? 'You’re on the list'
                  : 'Booking confirmed'
                : waitlistMode
                ? `Join waitlist — ${property.name}`
                : `Reserve at ${property.name}`}
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close booking dialog"
            onClick={onClose}
            className="p-2 rounded-full hover:bg-[#EFEEEA] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {confirmation ? (
            <div className="text-center py-6 space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-[#E6FFEA] text-[#077b80] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <div>
                <p className="text-sm text-[#57534E]">
                  {confirmation.isWaitlist
                    ? 'Our leasing team has received your waiting list request and will contact you as soon as a room opens.'
                    : `Your reservation for ${room.name} at Basecamp ${property.name} is saved to My Basecamp.`}
                </p>
                <p className="mt-3 font-display text-lg font-bold text-[#201F1F] tabular-nums">
                  Ref: {confirmation.ref}
                </p>
              </div>
              <div className="pt-4 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => onSuccessOpenPortal(confirmation.isWaitlist ? 'waitlist' : 'bookings')}
                  className="px-6 py-2.5 rounded-full bg-[#bb1e07] text-white text-sm font-semibold hover:bg-[#941705] cursor-pointer"
                >
                  Open My Basecamp
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-6 py-2.5 rounded-full border border-[#D9D6D2] text-sm font-semibold text-[#201F1F] hover:bg-[#EFEEEA] cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Stay Type */}
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { id: 'student', label: 'Student' },
                    { id: 'hotel', label: 'Hotel' },
                    { id: 'short-stay', label: 'Short stay' },
                  ] as const
                ).map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => handleStaySwitch(st.id)}
                    className={`px-4 py-1.5 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                      stayType === st.id
                        ? 'bg-[#201F1F] border-[#201F1F] text-white'
                        : 'border-[#D9D6D2] text-[#3F3C39] hover:border-[#201F1F]'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>

              {errorMsg && (
                <div className="px-4 py-3 rounded-xl bg-[#bb1e07]/10 border border-[#bb1e07]/25 text-sm text-[#941705]">
                  {errorMsg}
                </div>
              )}

              {/* Location & Room */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="bk-prop" className="block text-xs font-semibold text-[#57534E] mb-1">
                    Location
                  </label>
                  <select
                    id="bk-prop"
                    value={propertyCode}
                    onChange={(e) => handlePropertyChange(e.target.value as PropertyCode)}
                    className="w-full h-11 px-3 rounded-xl border border-[#D9D6D2] bg-[#F6F5F1] text-sm font-medium"
                  >
                    {propertyOptions.map((p) => (
                      <option key={p.code} value={p.code}>
                        {p.name} ({p.country})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="bk-room" className="block text-xs font-semibold text-[#57534E] mb-1">
                    Room type
                  </label>
                  <select
                    id="bk-room"
                    value={roomId}
                    onChange={(e) => handleRoomChange(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl border border-[#D9D6D2] bg-[#F6F5F1] text-sm font-medium"
                  >
                    {property.rooms.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name} — {r.available ? 'Available' : 'Waitlist'}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Dates & Guests */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label htmlFor="bk-in" className="block text-xs font-semibold text-[#57534E] mb-1">
                    {waitlistMode ? 'Preferred move-in' : 'Check-in'}
                  </label>
                  <input
                    id="bk-in"
                    type="date"
                    required
                    value={checkIn}
                    onChange={(e) => setCheckIn(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl border border-[#D9D6D2] bg-[#F6F5F1] text-sm tabular-nums"
                  />
                </div>
                {!waitlistMode && (
                  <div>
                    <label htmlFor="bk-out" className="block text-xs font-semibold text-[#57534E] mb-1">
                      Check-out
                    </label>
                    <input
                      id="bk-out"
                      type="date"
                      required
                      min={checkIn}
                      value={checkOut}
                      onChange={(e) => setCheckOut(e.target.value)}
                      className="w-full h-11 px-3 rounded-xl border border-[#D9D6D2] bg-[#F6F5F1] text-sm tabular-nums"
                    />
                  </div>
                )}
                <div>
                  <label htmlFor="bk-guests" className="block text-xs font-semibold text-[#57534E] mb-1">
                    Guests
                  </label>
                  <select
                    id="bk-guests"
                    value={guests}
                    onChange={(e) => setGuests(Number(e.target.value))}
                    className="w-full h-11 px-3 rounded-xl border border-[#D9D6D2] bg-[#F6F5F1] text-sm tabular-nums"
                  >
                    {[1, 2, 3].map((n) => (
                      <option key={n} value={n}>
                        {n} guest{n === 1 ? '' : 's'}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Promo Code (when not waitlist) */}
              {!waitlistMode && (
                <div>
                  <label htmlFor="bk-promo" className="block text-xs font-semibold text-[#57534E] mb-1">
                    Promo code
                  </label>
                  <div className="relative">
                    <Tag className="w-4 h-4 text-[#57534E] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      id="bk-promo"
                      type="text"
                      maxLength={32}
                      placeholder="BASECAMP10, EARLYBIRD15, or WEEKEND12"
                      value={promoCode}
                      onChange={(e) => setPromoCode(e.target.value)}
                      className="w-full h-11 pl-9 pr-3 rounded-xl border border-[#D9D6D2] bg-[#F6F5F1] text-sm uppercase placeholder:normal-case"
                    />
                  </div>
                  {pricing.matchedPromo && (
                    <p className="mt-1 text-xs font-medium text-[#077b80]">
                      Applied: {pricing.matchedPromo.label}
                    </p>
                  )}
                  {!pricing.matchedPromo && pricing.cleanCode.length > 0 && (
                    <p className="mt-1 text-xs text-[#941705]">
                      Code not eligible for {stayType} stays. Try BASECAMP10, EARLYBIRD15, or WEEKEND12.
                    </p>
                  )}
                </div>
              )}

              {/* Guest Details */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="bk-name" className="block text-xs font-semibold text-[#57534E] mb-1">
                    Full name
                  </label>
                  <input
                    id="bk-name"
                    type="text"
                    required
                    maxLength={120}
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    placeholder="e.g. Anna Nowak"
                    className="w-full h-11 px-3 rounded-xl border border-[#D9D6D2] bg-[#F6F5F1] text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="bk-email" className="block text-xs font-semibold text-[#57534E] mb-1">
                    Email address
                  </label>
                  <input
                    id="bk-email"
                    type="email"
                    required
                    maxLength={160}
                    value={guestEmail}
                    onChange={(e) => setGuestEmail(e.target.value)}
                    placeholder="you@university.edu"
                    className="w-full h-11 px-3 rounded-xl border border-[#D9D6D2] bg-[#F6F5F1] text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="bk-phone" className="block text-xs font-semibold text-[#57534E] mb-1">
                    Phone (optional)
                  </label>
                  <input
                    id="bk-phone"
                    type="tel"
                    maxLength={40}
                    value={guestPhone}
                    onChange={(e) => setGuestPhone(e.target.value)}
                    placeholder="+48 ..."
                    className="w-full h-11 px-3 rounded-xl border border-[#D9D6D2] bg-[#F6F5F1] text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="bk-notes" className="block text-xs font-semibold text-[#57534E] mb-1">
                    Notes (optional)
                  </label>
                  <input
                    id="bk-notes"
                    type="text"
                    maxLength={500}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Arrival time, quiet floor request..."
                    className="w-full h-11 px-3 rounded-xl border border-[#D9D6D2] bg-[#F6F5F1] text-sm"
                  />
                </div>
              </div>

              {/* Price Summary */}
              {!waitlistMode && (
                <div className="p-4 rounded-2xl bg-[#F6F5F1] border border-[#D9D6D2] space-y-1.5 text-sm">
                  <div className="flex justify-between text-[#57534E]">
                    <span>
                      {room.name} &middot; {pricing.durationLabel}
                    </span>
                    <span className="tabular-nums">{formatMoney(pricing.subtotal, property.currency)}</span>
                  </div>
                  {pricing.discount > 0 && (
                    <div className="flex justify-between text-[#077b80] font-medium">
                      <span>Promo discount ({pricing.matchedPromo?.code})</span>
                      <span className="tabular-nums">-{formatMoney(pricing.discount, property.currency)}</span>
                    </div>
                  )}
                  <div className="pt-2 border-t border-[#D9D6D2] flex justify-between font-display text-lg font-bold text-[#201F1F]">
                    <span>Total</span>
                    <span className="tabular-nums">{formatMoney(pricing.total, property.currency)}</span>
                  </div>
                </div>
              )}

              {!user && (
                <p className="text-xs text-[#57534E]">
                  Clicking submit will prompt Google Sign-In so your reservation is securely saved in My Basecamp.
                </p>
              )}

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-2.5 rounded-full border border-[#D9D6D2] text-sm font-semibold text-[#3F3C39] hover:bg-[#EFEEEA] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#bb1e07] text-white text-sm font-semibold hover:bg-[#941705] disabled:opacity-60 cursor-pointer"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  {waitlistMode ? 'Join waiting list' : 'Confirm reservation'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
