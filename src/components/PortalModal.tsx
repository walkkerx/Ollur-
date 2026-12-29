import { useEffect, useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  CalendarDays,
  CalendarPlus,
  Check,
  Clock,
  Copy,
  CreditCard,
  Hammer,
  Home,
  KeyRound,
  LayoutDashboard,
  Loader2,
  LogOut,
  MapPin,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Wifi,
  X,
  Zap,
} from 'lucide-react';
import { formatMoney } from '../data/properties';
import {
  downloadEventIcs,
  formatEventDate,
  getEventCategoryMeta,
  getUpcomingNetworkEvents,
} from '../data/events';
import { useLocale } from '../contexts/LocaleContext';
import {
  db,
  handleFirestoreError,
  isAdminEmail,
  OperationType,
  signInWithGoogle,
  signOutUser,
} from '../firebase';
import type {
  BookingRecord,
  EventRsvpRecord,
  InquiryRecord,
  WaitingListRecord,
} from '../types';
import { OllurLogo } from './Navbar';
import { EventsCalendar } from './EventsCalendar';

export type PortalTab =
  | 'overview'
  | 'passport'
  | 'coop'
  | 'events'
  | 'bookings'
  | 'waitlist'
  | 'inquiries'
  | 'guides';

interface PortalModalProps {
  open: boolean;
  initialTab: PortalTab;
  user: User | null;
  onClose: () => void;
  onOpenBooking: () => void;
  onOpenContact?: () => void;
}

function estimateMonths(checkIn: string, checkOut: string): number {
  const start = new Date(`${checkIn}T00:00:00Z`).getTime();
  const end = new Date(`${checkOut}T00:00:00Z`).getTime();
  if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) return 1;
  const days = Math.round((end - start) / 86_400_000);
  return Math.max(1, Math.round(days / 30));
}

function CheckInPassGrid({ seed }: { seed: string }) {
  const size = 9;
  const cells = useMemo(() => {
    let hash = 2166136261;
    for (let i = 0; i < seed.length; i += 1) {
      hash ^= seed.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    const list: Array<{ x: number; y: number; on: boolean }> = [];
    for (let y = 0; y < size; y += 1) {
      for (let x = 0; x < size; x += 1) {
        const isCorner =
          (x < 3 && y < 3) || (x >= size - 3 && y < 3) || (x < 3 && y >= size - 3);
        const cornerBorder =
          isCorner &&
          (x === 0 ||
            y === 0 ||
            x === size - 1 ||
            y === size - 1 ||
            x === 2 ||
            y === 2 ||
            x === size - 3 ||
            y === size - 3);
        const cornerCenter =
          (x === 1 && y === 1) || (x === size - 2 && y === 1) || (x === 1 && y === size - 2);
        if (isCorner) {
          list.push({ x, y, on: cornerBorder || cornerCenter });
        } else {
          const symX = Math.min(x, size - 1 - x);
          const bit = (hash ^ Math.imul(symX + 3, 73856093) ^ Math.imul(y + 5, 19349663)) >>> 0;
          list.push({ x, y, on: bit % 3 !== 0 });
        }
      }
    }
    return list;
  }, [seed]);

  return (
    <svg
      viewBox={`0 0 ${size * 10} ${size * 10}`}
      className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl bg-white p-2 border border-[#111111]/10 shrink-0"
      role="img"
      aria-label={`Check-in pass matrix for ${seed}`}
    >
      {cells.map((c) =>
        c.on ? (
          <rect
            key={`${c.x}-${c.y}`}
            x={c.x * 10 + 1}
            y={c.y * 10 + 1}
            width={8}
            height={8}
            rx={1.5}
            fill="#111111"
          />
        ) : null
      )}
    </svg>
  );
}

export function PortalModal({
  open,
  initialTab,
  user,
  onClose,
  onOpenBooking,
  onOpenContact,
}: PortalModalProps) {
  const { convertToUsd, formatFromUsd, t } = useLocale();
  const [tab, setTab] = useState<PortalTab>(initialTab);
  const [loading, setLoading] = useState(false);
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [waitlist, setWaitlist] = useState<WaitingListRecord[]>([]);
  const [inquiries, setInquiries] = useState<InquiryRecord[]>([]);
  const [eventRsvps, setEventRsvps] = useState<EventRsvpRecord[]>([]);
  const [eventsSubTab, setEventsSubTab] = useState<'rsvps' | 'calendar'>('rsvps');
  const [busyId, setBusyId] = useState<string | null>(null);
  const [copiedRef, setCopiedRef] = useState<string | null>(null);
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab, open]);

  useEffect(() => {
    if (!open || !user) return;
    let active = true;

    async function loadPortalData() {
      setLoading(true);
      const isAdmin = isAdminEmail(user!.email);
      try {
        const bQuery = isAdmin
          ? query(collection(db, 'bookings'), limit(50))
          : query(collection(db, 'bookings'), where('userId', '==', user!.uid), limit(50));
        const wQuery = isAdmin
          ? query(collection(db, 'waitingList'), limit(50))
          : query(collection(db, 'waitingList'), where('userId', '==', user!.uid), limit(50));
        const iQuery = isAdmin
          ? query(collection(db, 'inquiries'), limit(50))
          : query(collection(db, 'inquiries'), where('userId', '==', user!.uid), limit(50));
        const eQuery = query(
          collection(db, 'eventRsvps'),
          where('userId', '==', user!.uid),
          limit(50)
        );

        const [bSnap, wSnap, iSnap, eSnap] = await Promise.all([
          getDocs(bQuery),
          getDocs(wQuery),
          getDocs(iQuery),
          getDocs(eQuery),
        ]);

        if (!active) return;

        setBookings(
          bSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<BookingRecord, 'id'>) }))
        );
        setWaitlist(
          wSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<WaitingListRecord, 'id'>) }))
        );
        setInquiries(
          iSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<InquiryRecord, 'id'>) }))
        );
        setEventRsvps(
          eSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<EventRsvpRecord, 'id'>) }))
        );
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, 'portal');
      } finally {
        if (active) setLoading(false);
      }
    }

    loadPortalData();
    return () => {
      active = false;
    };
  }, [open, user]);

  const activeBookings = useMemo(
    () => bookings.filter((b) => b.status !== 'cancelled'),
    [bookings]
  );

  const openInquiriesCount = useMemo(
    () => inquiries.filter((i) => i.status !== 'resolved').length,
    [inquiries]
  );

  const goingRsvps = useMemo(
    () =>
      eventRsvps
        .filter((r) => r.status === 'going')
        .sort((a, b) =>
          a.eventDate === b.eventDate
            ? a.startTime.localeCompare(b.startTime)
            : a.eventDate.localeCompare(b.eventDate)
        ),
    [eventRsvps]
  );

  const networkEventById = useMemo(() => {
    const map = new Map<string, ReturnType<typeof getUpcomingNetworkEvents>[number]>();
    for (const ev of getUpcomingNetworkEvents()) {
      map.set(ev.id, ev);
    }
    return map;
  }, []);

  const passportStats = useMemo(() => {
    const tenureMonths = activeBookings.reduce(
      (sum, b) => sum + estimateMonths(b.checkIn, b.checkOut),
      0
    );
    const tierRate = tenureMonths >= 12 ? 0.1 : tenureMonths >= 4 ? 0.08 : 0.05;
    const tierLabel =
      tenureMonths >= 12 ? 'Month 12+' : tenureMonths >= 4 ? 'Months 4–11' : 'Months 1–3';
    const nextTier =
      tenureMonths >= 12
        ? { label: 'Max 10% tier unlocked', targetMonths: 12, pct: 100 }
        : tenureMonths >= 4
        ? {
            label: `${12 - tenureMonths} mo to 10% tier`,
            targetMonths: 12,
            pct: Math.min(100, Math.round((tenureMonths / 12) * 100)),
          }
        : {
            label: `${Math.max(1, 4 - tenureMonths)} mo to 8% tier`,
            targetMonths: 4,
            pct: Math.min(100, Math.round((tenureMonths / 4) * 100)),
          };

    const ledger = activeBookings.map((b) => {
      const usdAmount = convertToUsd(Number(b.totalPrice) || 0, b.currency);
      const earnedUsd = Number((usdAmount * tierRate).toFixed(2));
      return { booking: b, usdAmount, earnedUsd };
    });

    const totalCreditsUsd = Number(
      ledger.reduce((sum, item) => sum + item.earnedUsd, 0).toFixed(2)
    );
    const spendableCreditsUsd = Number((totalCreditsUsd * 0.5).toFixed(2));
    const ownershipEscrowUsd = Number((totalCreditsUsd * 0.5).toFixed(2));
    const homeTargetUsd = 1500;
    const homePct = Math.min(100, Math.round((ownershipEscrowUsd / homeTargetUsd) * 100));

    const nextStay =
      [...activeBookings].sort((a, b) => a.checkIn.localeCompare(b.checkIn))[0] || null;

    return {
      tenureMonths,
      tierRate,
      tierLabel,
      nextTier,
      ledger,
      totalCreditsUsd,
      spendableCreditsUsd,
      ownershipEscrowUsd,
      homeTargetUsd,
      homePct,
      nextStay,
    };
  }, [activeBookings, convertToUsd]);

  if (!open) return null;

  const handleSignIn = async () => {
    setAuthError('');
    try {
      await signInWithGoogle();
    } catch {
      setAuthError('Sign-in was cancelled or blocked. Please try again.');
    }
  };

  const handleCopyRef = async (ref: string) => {
    try {
      await navigator.clipboard.writeText(ref);
      setCopiedRef(ref);
      window.setTimeout(() => setCopiedRef((prev) => (prev === ref ? null : prev)), 2000);
    } catch {
      // clipboard unavailable
    }
  };

  const handleCancelBooking = async (item: BookingRecord) => {
    setBusyId(item.id);
    try {
      await updateDoc(doc(db, 'bookings', item.id), {
        status: 'cancelled',
        updatedAt: serverTimestamp(),
      });
      setBookings((prev) =>
        prev.map((b) => (b.id === item.id ? { ...b, status: 'cancelled' } : b))
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `bookings/${item.id}`);
    } finally {
      setBusyId(null);
    }
  };

  const handleWithdrawWaitlist = async (item: WaitingListRecord) => {
    setBusyId(item.id);
    try {
      await updateDoc(doc(db, 'waitingList', item.id), {
        status: 'withdrawn',
        updatedAt: serverTimestamp(),
      });
      setWaitlist((prev) =>
        prev.map((w) => (w.id === item.id ? { ...w, status: 'withdrawn' } : w))
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `waitingList/${item.id}`);
    } finally {
      setBusyId(null);
    }
  };

  const handleRemoveWaitlist = async (item: WaitingListRecord) => {
    setBusyId(item.id);
    try {
      await deleteDoc(doc(db, 'waitingList', item.id));
      setWaitlist((prev) => prev.filter((w) => w.id !== item.id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `waitingList/${item.id}`);
    } finally {
      setBusyId(null);
    }
  };

  const handleResolveInquiry = async (item: InquiryRecord) => {
    setBusyId(item.id);
    try {
      await updateDoc(doc(db, 'inquiries', item.id), {
        status: 'resolved',
        updatedAt: serverTimestamp(),
      });
      setInquiries((prev) =>
        prev.map((inq) => (inq.id === item.id ? { ...inq, status: 'resolved' } : inq))
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `inquiries/${item.id}`);
    } finally {
      setBusyId(null);
    }
  };

  const handleCancelRsvp = async (item: EventRsvpRecord) => {
    setBusyId(item.id);
    try {
      await updateDoc(doc(db, 'eventRsvps', item.id), {
        status: 'cancelled',
        updatedAt: serverTimestamp(),
      });
      setEventRsvps((prev) =>
        prev.map((r) => (r.id === item.id ? { ...r, status: 'cancelled' } : r))
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `eventRsvps/${item.id}`);
    } finally {
      setBusyId(null);
    }
  };

  const isAdmin = isAdminEmail(user?.email);
  const cardDigits = (user?.uid || '4829').slice(-4).toUpperCase();
  const userInitial = (user?.displayName || user?.email || 'O').trim().charAt(0).toUpperCase();

  const navGroups: Array<{
    group: string;
    items: Array<{ id: PortalTab; label: string; badge?: number; icon: typeof CreditCard }>;
  }> = [
    {
      group: 'Your Hub',
      items: [
        { id: 'overview', label: 'Overview', icon: LayoutDashboard },
        { id: 'passport', label: 'Passport & Card', icon: CreditCard },
        { id: 'coop', label: 'Rent-to-Earn™', icon: TrendingUp },
      ],
    },
    {
      group: 'Your Activity',
      items: [
        { id: 'events', label: 'Events & Calendar', badge: goingRsvps.length, icon: CalendarDays },
        { id: 'bookings', label: t('portal_bookings'), badge: activeBookings.length, icon: Calendar },
        { id: 'waitlist', label: t('portal_waitlist'), badge: waitlist.length, icon: Clock },
        { id: 'inquiries', label: 'Messages & Tours', badge: openInquiriesCount, icon: MessageSquare },
      ],
    },
    {
      group: 'Help & Guides',
      items: [{ id: 'guides', label: 'Quick Guides', icon: BookOpen }],
    },
  ];

  const allNavItems = navGroups.flatMap((g) => g.items);

  const tabMeta: Record<PortalTab, { title: string; subtitle: string }> = {
    overview: {
      title: `Welcome${user?.displayName ? `, ${user.displayName.split(' ')[0]}` : ''}`,
      subtitle: 'Your live snapshot across stays, events, Passport credits, and tours.',
    },
    passport: {
      title: 'Passport & Card',
      subtitle: 'Your global NFC key, check-in pass, and Stay Credits ledger.',
    },
    coop: {
      title: 'Rent-to-Earn™ Co-op',
      subtitle: 'Portable Dynamic Equity™ savings toward your own future home.',
    },
    events: {
      title: 'Events & Calendar',
      subtitle: 'Workshops, hackathons, and community dinners across the Ollur network.',
    },
    bookings: {
      title: t('portal_bookings'),
      subtitle: 'Confirmed Micro-Passes, Builder Pods, En-suites, and Flex Nights.',
    },
    waitlist: {
      title: t('portal_waitlist'),
      subtitle: 'Upcoming intake alerts and preferred move-in dates.',
    },
    inquiries: {
      title: 'Messages & Tours',
      subtitle: 'Your house tour bookings, support notes, and steward replies.',
    },
    guides: {
      title: 'Quick Guides',
      subtitle: 'Membership policy, payment rails, built-in guarantees, and house tours.',
    },
  };

  const renderQuickGuides = () => (
    <div className="space-y-5">
      {/* Fee Transparency */}
      <div className="rounded-2xl bg-[#E9FFED] border border-[#0aa3a9]/20 p-5 space-y-1.5">
        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#077b80]">
          Membership &amp; Fee Policy
        </p>
        <h4 className="font-display text-base font-bold text-[#111111]">
          No annual fee — pay only when you stay or work.
        </h4>
        <p className="text-xs text-[#3F3C39] leading-relaxed">
          Opening your My Ollur Passport account is free with no yearly subscription paywall. Your Passport Card and Rent-to-Earn™ ledger activate automatically with your first paid Micro-Pass ({formatFromUsd(2.5)}/day), Flex Night ({formatFromUsd(6)}/nt), Builder Pod ({formatFromUsd(40)}/mo+), or Private En-suite ({formatFromUsd(430)}/mo+).
        </p>
      </div>

      {/* 3 Built-In Guarantees */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {[
          {
            icon: ShieldCheck,
            title: 'Ollur Cover (No Deposit)',
            copy: 'Built-in damage protection replaces lump-sum security deposits on arrival.',
          },
          {
            icon: Zap,
            title: 'Uptime Credit Guarantee',
            copy: 'If solar backup or fibre/Starlink drops beyond threshold, that day’s pass credits back.',
          },
          {
            icon: KeyRound,
            title: 'One-Tap City-Hop',
            copy: 'Transfer remaining monthly balance between any two outposts with zero penalty.',
          },
        ].map((g) => {
          const Icon = g.icon;
          return (
            <div key={g.title} className="rounded-2xl bg-[#F6F5F1] border border-[#EFEEEA] p-4 space-y-2">
              <span className="w-8 h-8 rounded-full bg-white text-[#0aa3a9] flex items-center justify-center border border-[#111111]/8">
                <Icon className="w-4 h-4" />
              </span>
              <h5 className="font-display text-sm font-bold text-[#111111]">{g.title}</h5>
              <p className="text-[11px] text-[#57534E] leading-relaxed">{g.copy}</p>
            </div>
          );
        })}
      </div>

      {/* Payment Rails & Tours */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="rounded-2xl border border-[#111111]/10 bg-white p-4 space-y-2">
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#57534E]">
            Accepted Local &amp; Global Rails
          </p>
          <div className="flex flex-wrap gap-1.5">
            {['MoMo', 'M-Pesa', 'UPI', 'Pix', 'Bank Transfer', 'Visa / Mastercard'].map((rail) => (
              <span
                key={rail}
                className="px-2.5 py-1 rounded-full bg-[#F6F5F1] text-[11px] font-semibold text-[#111111]"
              >
                {rail}
              </span>
            ))}
          </div>
          <p className="text-[11px] text-[#57534E] pt-1">
            Internal Passport spend settles at 0%. Always fiat — zero crypto or tokens.
          </p>
        </div>

        <div className="rounded-2xl border border-[#111111]/10 bg-white p-4 flex flex-col justify-between gap-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#57534E]">
              House Tours &amp; Support
            </p>
            <p className="font-display text-sm font-bold text-[#111111] mt-1">
              Mon–Sat · 10am &amp; 4pm local time
            </p>
            <p className="text-[11px] text-[#57534E] mt-0.5">hello@ollur.network</p>
          </div>
          {onOpenContact && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenContact();
              }}
              className="self-start inline-flex items-center gap-1.5 text-xs font-bold text-[#bb1e07] hover:underline cursor-pointer"
            >
              Book a tour or message us
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="portal-modal-title"
      className="fixed inset-0 z-50 bg-[#111111]/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-t-3xl sm:rounded-3xl border border-[#111111]/10 max-w-5xl w-full h-[92vh] sm:h-[85vh] sm:max-h-[800px] flex flex-col overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Bar */}
        <div className="px-4 sm:px-6 py-3.5 border-b border-[#111111]/8 bg-[#F6F5F1] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            {user ? (
              <span className="w-9 h-9 rounded-full bg-[#111111] text-[#B7FFBF] font-display text-sm font-extrabold flex items-center justify-center shrink-0">
                {userInitial}
              </span>
            ) : (
              <span className="w-9 h-9 rounded-full bg-[#111111] text-white flex items-center justify-center shrink-0">
                <CreditCard className="w-4 h-4" />
              </span>
            )}
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#077b80] truncate">
                {user ? (isAdmin ? 'Admin & Member Hub' : 'Member Hub · No Annual Fee') : 'Member Hub & Passport'}
              </p>
              <h2
                id="portal-modal-title"
                className="font-display text-lg sm:text-xl font-extrabold text-[#111111] leading-tight truncate"
              >
                {t('nav_portal')}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {user && (
              <button
                type="button"
                onClick={async () => {
                  await signOutUser();
                  setBookings([]);
                  setWaitlist([]);
                  setInquiries([]);
                  setEventRsvps([]);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#111111]/15 text-xs font-semibold text-[#57534E] hover:text-[#111111] hover:bg-white cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Sign out</span>
              </button>
            )}
            <button
              type="button"
              aria-label="Close portal"
              onClick={onClose}
              className="p-2 rounded-full hover:bg-white cursor-pointer"
            >
              <X className="w-5 h-5 text-[#111111]" />
            </button>
          </div>
        </div>

        {/* Body */}
        {!user ? (
          <div className="flex-1 overflow-y-auto p-5 sm:p-8 space-y-6">
            {/* View toggle when signed out so users can read Quick Guides immediately */}
            <div className="flex items-center gap-2 border-b border-[#EFEEEA] pb-3">
              <button
                type="button"
                onClick={() => setTab('overview')}
                className={`px-4 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                  tab !== 'guides'
                    ? 'bg-[#111111] text-white'
                    : 'bg-[#F6F5F1] text-[#57534E] hover:text-[#111111]'
                }`}
              >
                Sign in &amp; Overview
              </button>
              <button
                type="button"
                onClick={() => setTab('guides')}
                className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                  tab === 'guides'
                    ? 'bg-[#111111] text-white'
                    : 'bg-[#F6F5F1] text-[#57534E] hover:text-[#111111]'
                }`}
              >
                <BookOpen className="w-3.5 h-3.5" />
                Quick Guides
              </button>
            </div>

            {tab === 'guides' ? (
              renderQuickGuides()
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                <div className="lg:col-span-6 space-y-5">
                  <div className="space-y-2.5">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E9FFED] text-[#077b80] text-[10px] font-bold uppercase tracking-[0.12em]">
                      No annual membership fee
                    </span>
                    <h3 className="font-display text-2xl sm:text-3xl font-extrabold text-[#111111] leading-tight">
                      {t('portal_sign_in_title')}
                    </h3>
                    <p className="text-sm text-[#57534E] leading-relaxed">
                      One calm workspace to manage your digital Ollur Passport Card, Rent-to-Earn™ co-op ledger, active bookings, waitlist alerts, and house tour messages across 10 global regions.
                    </p>
                  </div>

                  {authError && (
                    <p className="text-xs text-[#941705] bg-[#bb1e07]/10 px-3.5 py-2.5 rounded-xl">
                      {authError}
                    </p>
                  )}

                  <div className="flex flex-col sm:flex-row gap-2.5">
                    <button
                      type="button"
                      onClick={handleSignIn}
                      className="flex-1 py-3.5 px-6 rounded-full bg-[#bb1e07] hover:bg-[#941705] text-white text-xs font-bold uppercase tracking-[0.06em] transition-colors cursor-pointer"
                    >
                      {t('portal_sign_in_btn')}
                    </button>
                    <button
                      type="button"
                      onClick={() => setTab('guides')}
                      className="py-3.5 px-5 rounded-full border border-[#111111]/20 hover:border-[#111111] text-[#111111] text-xs font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                    >
                      <BookOpen className="w-4 h-4" />
                      House guides
                    </button>
                  </div>

                  <p className="text-[11px] text-[#57534E]">
                    Pay only when you stay or work — Micro-Passes from {formatFromUsd(2.5)}/day, Builder Pods from {formatFromUsd(40)}/mo.
                  </p>
                </div>

                {/* 3-Step Onboarding Preview */}
                <div className="lg:col-span-6 space-y-3">
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#57534E]">
                    How My Ollur works
                  </p>
                  {[
                    {
                      step: '01',
                      icon: CreditCard,
                      title: 'Sign in with Google',
                      desc: 'Instant access — no yearly membership paywall or long forms.',
                    },
                    {
                      step: '02',
                      icon: TrendingUp,
                      title: 'Activate your Passport & Rent-to-Earn™',
                      desc: 'Your first Micro-Pass, Pod, or stay starts earning 5% → 10% portable co-op credits.',
                    },
                    {
                      step: '03',
                      icon: Calendar,
                      title: 'Manage stays, passes & house tours',
                      desc: 'Pull up your check-in pass matrix, transfer cities, or message house leads anytime.',
                    },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <div
                        key={item.step}
                        className="rounded-2xl bg-[#F6F5F1] border border-[#EFEEEA] p-4 flex items-start gap-3.5"
                      >
                        <span className="w-9 h-9 rounded-xl bg-white border border-[#111111]/8 text-[#0aa3a9] flex items-center justify-center shrink-0">
                          <Icon className="w-4 h-4" />
                        </span>
                        <div className="min-w-0">
                          <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#bb1e07]">
                            Step {item.step}
                          </p>
                          <h4 className="font-display text-sm font-bold text-[#111111] mt-0.5">
                            {item.title}
                          </h4>
                          <p className="text-xs text-[#57534E] leading-relaxed mt-0.5">
                            {item.desc}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="flex-1 flex flex-col md:flex-row min-h-0">
            {/* Desktop Left Vertical Navigation Rail */}
            <aside className="hidden md:flex md:flex-col md:w-[232px] shrink-0 bg-[#FAF9F6] border-r border-[#111111]/8 p-4 justify-between overflow-y-auto">
              <div className="space-y-5">
                {navGroups.map((group) => (
                  <div key={group.group} className="space-y-1">
                    <p className="px-2.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[#8A8580] mb-1.5">
                      {group.group}
                    </p>
                    {group.items.map((item) => {
                      const Icon = item.icon;
                      const active = tab === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setTab(item.id)}
                          className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                            active
                              ? 'bg-[#111111] text-white shadow-xs'
                              : 'text-[#3F3C39] hover:bg-[#EFEEEA] hover:text-[#111111]'
                          }`}
                        >
                          <span className="flex items-center gap-2.5 min-w-0">
                            <Icon className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-[#B7FFBF]' : 'text-[#57534E]'}`} />
                            <span className="truncate">{item.label}</span>
                          </span>
                          {typeof item.badge === 'number' && item.badge > 0 && (
                            <span
                              className={`px-1.5 py-0.5 rounded-full text-[10px] font-bold tabular-nums ${
                                active ? 'bg-[#B7FFBF] text-[#111111]' : 'bg-[#EFEEEA] text-[#111111]'
                              }`}
                            >
                              {item.badge}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>

              <div className="pt-4 mt-4 border-t border-[#111111]/8">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenBooking();
                  }}
                  className="w-full py-2.5 px-3 rounded-full bg-[#bb1e07] hover:bg-[#941705] text-white text-[11px] font-bold uppercase tracking-[0.06em] transition-colors cursor-pointer"
                >
                  {t('portal_new_res')}
                </button>
              </div>
            </aside>

            {/* Mobile Horizontal Scrollable Navigation Strip */}
            <div className="md:hidden border-b border-[#EFEEEA] bg-[#FAF9F6] px-4 py-2.5 overflow-x-auto no-scrollbar shrink-0">
              <div className="flex items-center gap-2 min-w-max">
                {allNavItems.map((item) => {
                  const Icon = item.icon;
                  const active = tab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setTab(item.id)}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
                        active
                          ? 'bg-[#111111] border-[#111111] text-white'
                          : 'bg-white border-[#D9D6D2] text-[#3F3C39]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {item.label}
                      {typeof item.badge === 'number' && item.badge > 0 ? ` (${item.badge})` : ''}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Main Content Panel */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-7 space-y-5 min-w-0">
              <div className="flex flex-wrap items-end justify-between gap-2 pb-3 border-b border-[#EFEEEA]">
                <div>
                  <h3 className="font-display text-xl sm:text-2xl font-bold text-[#111111]">
                    {tabMeta[tab].title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#57534E] mt-0.5">{tabMeta[tab].subtitle}</p>
                </div>
                <span className="text-[11px] font-medium text-[#57534E] truncate max-w-full">
                  {user.email}
                </span>
              </div>

              {loading ? (
                <div className="py-16 flex items-center justify-center text-[#57534E] text-sm gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Loading your records...
                </div>
              ) : (
                <>
                  {/* OVERVIEW */}
                  {tab === 'overview' && (
                    <div className="space-y-5">
                      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                        <button
                          type="button"
                          onClick={() => setTab('passport')}
                          className="text-left rounded-2xl bg-[#F6F5F1] border border-[#EFEEEA] hover:border-[#111111]/25 p-4 transition-colors cursor-pointer"
                        >
                          <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#57534E]">
                            Spendable Credits
                          </p>
                          <p className="font-display text-xl sm:text-2xl font-extrabold text-[#111111] mt-1 tabular-nums">
                            {formatFromUsd(passportStats.spendableCreditsUsd, { decimals: true })}
                          </p>
                          <p className="text-[11px] text-[#077b80] font-semibold mt-1">
                            {Math.round(passportStats.tierRate * 100)}% tier →
                          </p>
                        </button>

                        <button
                          type="button"
                          onClick={() => setTab('coop')}
                          className="text-left rounded-2xl bg-[#E9FFED] border border-[#0aa3a9]/20 hover:border-[#0aa3a9] p-4 transition-colors cursor-pointer"
                        >
                          <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#077b80]">
                            Rent-to-Earn™
                          </p>
                          <p className="font-display text-xl sm:text-2xl font-extrabold text-[#111111] mt-1 tabular-nums">
                            {formatFromUsd(passportStats.ownershipEscrowUsd, { decimals: true })}
                          </p>
                          <p className="text-[11px] text-[#3F3C39] font-semibold mt-1 tabular-nums">
                            {passportStats.homePct}% of milestone →
                          </p>
                        </button>

                        <button
                          type="button"
                          onClick={() => setTab('bookings')}
                          className="text-left rounded-2xl bg-[#F6F5F1] border border-[#EFEEEA] hover:border-[#111111]/25 p-4 transition-colors cursor-pointer"
                        >
                          <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#57534E]">
                            Active Stays
                          </p>
                          <p className="font-display text-xl sm:text-2xl font-extrabold text-[#111111] mt-1 tabular-nums">
                            {activeBookings.length}
                          </p>
                          <p className="text-[11px] text-[#57534E] mt-1 tabular-nums">
                            {waitlist.length} waitlist →
                          </p>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setEventsSubTab(goingRsvps.length > 0 ? 'rsvps' : 'calendar');
                            setTab('events');
                          }}
                          className="text-left rounded-2xl bg-[#F6F5F1] border border-[#EFEEEA] hover:border-[#111111]/25 p-4 transition-colors cursor-pointer"
                        >
                          <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#57534E]">
                            Saved Events
                          </p>
                          <p className="font-display text-xl sm:text-2xl font-extrabold text-[#111111] mt-1 tabular-nums">
                            {goingRsvps.length}
                          </p>
                          <p className="text-[11px] text-[#077b80] font-semibold mt-1">
                            View calendar →
                          </p>
                        </button>
                      </div>

                      {/* Next Stay Banner */}
                      <div className="rounded-2xl border border-[#111111]/10 bg-white p-5">
                        {passportStats.nextStay ? (
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="flex items-start gap-3.5 min-w-0">
                              <CheckInPassGrid seed={passportStats.nextStay.bookingRef} />
                              <div className="space-y-1 min-w-0">
                                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#077b80]">
                                  Next Check-In Pass
                                </p>
                                <h4 className="font-display text-base sm:text-lg font-bold text-[#111111] truncate">
                                  {passportStats.nextStay.propertyName}
                                </h4>
                                <p className="text-xs text-[#57534E] truncate">
                                  {passportStats.nextStay.roomType}
                                </p>
                                <p className="text-xs font-medium text-[#111111] tabular-nums">
                                  {passportStats.nextStay.checkIn} → {passportStats.nextStay.checkOut}
                                </p>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleCopyRef(passportStats.nextStay!.bookingRef)}
                              className="self-start sm:self-center inline-flex items-center gap-1.5 text-[11px] font-mono font-bold text-[#111111] bg-[#F6F5F1] hover:bg-[#EFEEEA] px-3 py-1.5 rounded-full cursor-pointer shrink-0"
                            >
                              {passportStats.nextStay.bookingRef}
                              {copiedRef === passportStats.nextStay.bookingRef ? (
                                <Check className="w-3.5 h-3.5 text-[#077b80]" />
                              ) : (
                                <Copy className="w-3.5 h-3.5 text-[#57534E]" />
                              )}
                            </button>
                          </div>
                        ) : (
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div>
                              <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#077b80]">
                                Getting started
                              </p>
                              <h4 className="font-display text-base font-bold text-[#111111] mt-0.5">
                                Book your first pass or stay to activate your Passport Card.
                              </h4>
                              <p className="text-xs text-[#57534E] mt-1">
                                No annual fee. Start from a {formatFromUsd(2.5)}/day Micro-Pass or {formatFromUsd(40)}/mo Builder Pod.
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                onClose();
                                onOpenBooking();
                              }}
                              className="shrink-0 px-5 py-2.5 rounded-full bg-[#bb1e07] hover:bg-[#941705] text-white text-xs font-bold uppercase tracking-[0.06em] cursor-pointer"
                            >
                              Explore stays
                            </button>
                          </div>
                        )}
                      </div>

                      {/* Quick Actions */}
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#57534E] mb-2.5">
                          Quick actions
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <button
                            type="button"
                            onClick={() => setTab('coop')}
                            className="p-3.5 rounded-xl bg-[#F6F5F1] hover:bg-[#E9FFED] border border-[#EFEEEA] flex items-center justify-between gap-2 text-left transition-colors cursor-pointer"
                          >
                            <span className="flex items-center gap-2.5 text-xs font-bold text-[#111111]">
                              <TrendingUp className="w-4 h-4 text-[#0aa3a9]" />
                              Check Rent-to-Earn™ progress
                            </span>
                            <ArrowRight className="w-3.5 h-3.5 text-[#57534E]" />
                          </button>

                          <button
                            type="button"
                            onClick={() => setTab('guides')}
                            className="p-3.5 rounded-xl bg-[#F6F5F1] hover:bg-[#E9FFED] border border-[#EFEEEA] flex items-center justify-between gap-2 text-left transition-colors cursor-pointer"
                          >
                            <span className="flex items-center gap-2.5 text-xs font-bold text-[#111111]">
                              <BookOpen className="w-4 h-4 text-[#0aa3a9]" />
                              Read payment rails &amp; guarantees
                            </span>
                            <ArrowRight className="w-3.5 h-3.5 text-[#57534E]" />
                          </button>

                          {onOpenContact && (
                            <button
                              type="button"
                              onClick={() => {
                                onClose();
                                onOpenContact();
                              }}
                              className="p-3.5 rounded-xl bg-[#F6F5F1] hover:bg-[#E9FFED] border border-[#EFEEEA] flex items-center justify-between gap-2 text-left transition-colors cursor-pointer"
                            >
                              <span className="flex items-center gap-2.5 text-xs font-bold text-[#111111]">
                                <MessageSquare className="w-4 h-4 text-[#bb1e07]" />
                                Book a house tour or ask a question
                              </span>
                              <ArrowRight className="w-3.5 h-3.5 text-[#57534E]" />
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => {
                              setEventsSubTab('calendar');
                              setTab('events');
                            }}
                            className="p-3.5 rounded-xl bg-[#F6F5F1] hover:bg-[#E9FFED] border border-[#EFEEEA] flex items-center justify-between gap-2 text-left transition-colors cursor-pointer"
                          >
                            <span className="flex items-center gap-2.5 text-xs font-bold text-[#111111]">
                              <CalendarDays className="w-4 h-4 text-[#0aa3a9]" />
                              Browse workshops &amp; dinners
                            </span>
                            <ArrowRight className="w-3.5 h-3.5 text-[#57534E]" />
                          </button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* PASSPORT & CARD */}
                  {tab === 'passport' && (
                    <div className="space-y-5">
                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
                        <div className="lg:col-span-7 rounded-2xl bg-gradient-to-br from-[#111111] via-[#222222] to-[#0a686c] text-white p-5 sm:p-6 relative overflow-hidden flex flex-col justify-between min-h-[188px] shadow-lg">
                          <div className="absolute -right-10 -top-10 w-44 h-44 rounded-full bg-[#EC1F6B]/20 blur-2xl pointer-events-none" />
                          <div className="flex items-start justify-between relative z-10">
                            <OllurLogo light size="sm" />
                            <div className="flex items-center gap-2">
                              <span className="px-2.5 py-0.5 rounded-full bg-white/15 border border-white/20 text-[10px] font-bold uppercase tracking-[0.12em]">
                                {Math.round(passportStats.tierRate * 100)}% tier
                              </span>
                              <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white/75">
                                <Wifi className="w-3.5 h-3.5 rotate-90" />
                                NFC
                              </span>
                            </div>
                          </div>

                          <div className="relative z-10 my-4 flex items-center gap-2">
                            <div className="w-9 h-6 rounded-md bg-gradient-to-br from-[#E7D59C] to-[#B79A4E] opacity-90 border border-black/15" />
                            <span className="text-[10px] uppercase tracking-[0.14em] text-white/60">
                              Global Key &amp; Card
                            </span>
                          </div>

                          <div className="relative z-10 flex items-end justify-between gap-2">
                            <div className="min-w-0">
                              <p className="text-[10px] uppercase tracking-[0.14em] text-white/60">
                                {passportStats.tierLabel} · {passportStats.tenureMonths} mo stay
                              </p>
                              <p className="font-display text-lg font-bold truncate max-w-[230px]">
                                {user.displayName || 'Ollur Builder'}
                              </p>
                            </div>
                            <p className="font-mono text-xs text-white/85 tracking-widest shrink-0">
                              •••• {cardDigits}
                            </p>
                          </div>
                        </div>

                        <div className="lg:col-span-5 rounded-2xl bg-[#F6F5F1] border border-[#111111]/10 p-5 flex flex-col justify-between">
                          <div>
                            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#077b80] flex items-center gap-1.5">
                              <Sparkles className="w-3 h-3" />
                              Spendable Stay Credits
                            </p>
                            <p className="font-display text-3xl font-extrabold text-[#111111] mt-1 tabular-nums">
                              {formatFromUsd(passportStats.spendableCreditsUsd, { decimals: true })}
                            </p>
                            <p className="text-[11px] text-[#57534E] mt-0.5 tabular-nums">
                              Total earned: {formatFromUsd(passportStats.totalCreditsUsd, { decimals: true })} (50% escrow split)
                            </p>
                            <div className="mt-3 space-y-1.5">
                              <div className="flex items-center justify-between text-[11px]">
                                <span className="font-semibold text-[#111111]">
                                  {Math.round(passportStats.tierRate * 100)}% back rate
                                </span>
                                <span className="text-[#57534E]">{passportStats.nextTier.label}</span>
                              </div>
                              <div className="h-2 rounded-full bg-white border border-[#111111]/10 overflow-hidden">
                                <div
                                  className="h-full bg-[#0aa3a9] rounded-full transition-all duration-500"
                                  style={{ width: `${passportStats.nextTier.pct}%` }}
                                />
                              </div>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onOpenBooking();
                            }}
                            className="mt-4 w-full py-2.5 rounded-full bg-[#bb1e07] hover:bg-[#941705] text-white text-xs font-bold transition-colors cursor-pointer"
                          >
                            {t('portal_new_res')}
                          </button>
                        </div>
                      </div>

                      {/* Credits Ledger */}
                      <div className="rounded-2xl border border-[#111111]/10 bg-[#F6F5F1] p-5 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h4 className="font-display text-sm font-bold text-[#111111]">
                            Credits Activity
                          </h4>
                          <span className="text-[11px] text-[#57534E]">
                            5% (Mo 1–3) · 8% (Mo 4–11) · 10% (Mo 12+)
                          </span>
                        </div>
                        {passportStats.ledger.length === 0 ? (
                          <p className="text-xs text-[#57534E]">
                            Credits earned from confirmed reservations appear here automatically.
                          </p>
                        ) : (
                          <div className="divide-y divide-[#111111]/8">
                            {passportStats.ledger.map(({ booking, earnedUsd }) => (
                              <div
                                key={booking.id}
                                className="py-2.5 flex items-center justify-between gap-3 text-xs"
                              >
                                <div className="min-w-0">
                                  <p className="font-semibold text-[#111111] truncate">
                                    {booking.propertyName} — {booking.roomType}
                                  </p>
                                  <p className="text-[#57534E] tabular-nums">
                                    Ref {booking.bookingRef} · {booking.checkIn} to {booking.checkOut}
                                  </p>
                                </div>
                                <span className="font-display font-bold text-[#077b80] tabular-nums shrink-0">
                                  +{formatFromUsd(earnedUsd, { decimals: true })}
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* RENT-TO-EARN CO-OP TAB */}
                  {tab === 'coop' && (
                    <div className="space-y-5">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="rounded-2xl border border-[#0aa3a9]/25 bg-[#E9FFED] p-4 flex flex-col justify-between gap-2">
                          <div>
                            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#077b80] flex items-center gap-1.5">
                              <Home className="w-3.5 h-3.5" />
                              Dynamic Equity™ Fund
                            </p>
                            <p className="font-display text-2xl font-extrabold text-[#111111] mt-1 tabular-nums">
                              {formatFromUsd(passportStats.ownershipEscrowUsd, { decimals: true })}
                            </p>
                          </div>
                          <div className="space-y-1">
                            <div className="flex items-center justify-between text-[10px] font-semibold text-[#3F3C39] tabular-nums">
                              <span>Starter Home Credit</span>
                              <span>{passportStats.homePct}% of {formatFromUsd(passportStats.homeTargetUsd)}</span>
                            </div>
                            <div className="h-1.5 rounded-full bg-white/80 overflow-hidden">
                              <div
                                className="h-full bg-[#0aa3a9] rounded-full transition-all duration-500"
                                style={{ width: `${passportStats.homePct}%` }}
                              />
                            </div>
                          </div>
                        </div>

                        <div className="rounded-2xl border border-[#111111]/10 bg-[#F6F5F1] p-4 flex flex-col justify-between gap-2">
                          <div>
                            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#3F3C39] flex items-center gap-1.5">
                              <ShieldCheck className="w-3.5 h-3.5 text-[#0aa3a9]" />
                              Credit Passport Streak
                            </p>
                            <p className="font-display text-2xl font-extrabold text-[#111111] mt-1 tabular-nums">
                              {passportStats.tenureMonths} mo
                            </p>
                          </div>
                          <p className="text-[11px] text-[#57534E] leading-snug">
                            {passportStats.tenureMonths > 0
                              ? 'Active verified stay history — bank-exportable streak.'
                              : 'Confirm your first stay to start your rental credit streak.'}
                          </p>
                        </div>

                        <div className="rounded-2xl border border-[#111111]/10 bg-[#F6F5F1] p-4 flex flex-col justify-between gap-2">
                          <div>
                            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#3F3C39] flex items-center gap-1.5">
                              <Hammer className="w-3.5 h-3.5 text-[#bb1e07]" />
                              Build-to-Belong
                            </p>
                            <p className="font-display text-2xl font-extrabold text-[#111111] mt-1 tabular-nums">
                              0 hrs
                            </p>
                          </div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[10px] text-[#57534E]">~$2/hr + Freestay</span>
                            {onOpenContact && (
                              <button
                                type="button"
                                onClick={() => {
                                  onClose();
                                  onOpenContact();
                                }}
                                className="text-[10px] font-bold text-[#bb1e07] hover:underline shrink-0 cursor-pointer"
                              >
                                Join shift
                              </button>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* How the 50/50 Split Works */}
                      <div className="rounded-2xl border border-[#111111]/10 bg-white p-5 space-y-3">
                        <h4 className="font-display text-sm font-bold text-[#111111]">
                          How your 50/50 rebate split works
                        </h4>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                          <div className="rounded-xl bg-[#F6F5F1] p-3.5 space-y-1">
                            <p className="font-bold text-[#111111]">50% Spendable Stay Credits</p>
                            <p className="text-[#57534E] leading-relaxed">
                              Redeem anytime for canteen meals, daily Micro-Passes, or roaming across all 43 anchor outposts.
                            </p>
                          </div>
                          <div className="rounded-xl bg-[#E9FFED] p-3.5 space-y-1">
                            <p className="font-bold text-[#077b80]">50% Dynamic Equity™ Fund</p>
                            <p className="text-[#3F3C39] leading-relaxed">
                              Travels with you in fiat currency — redeemable after 3–5+ years toward your own future home down payment.
                            </p>
                          </div>
                        </div>
                        <p className="text-[11px] text-[#57534E] flex items-start gap-2 pt-1 leading-relaxed">
                          <ShieldCheck className="w-4 h-4 text-[#0aa3a9] shrink-0 mt-0.5" />
                          <span>
                            Zero crypto tokens, zero speculative coin staking, and no messy fractional building co-ownership managed with strangers.
                          </span>
                        </p>
                      </div>
                    </div>
                  )}

                  {/* EVENTS & CALENDAR */}
                  {tab === 'events' && (
                    <div className="space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFEEEA] pb-3">
                        <div className="inline-flex items-center gap-1.5 rounded-full bg-[#F6F5F1] p-1">
                          <button
                            type="button"
                            onClick={() => setEventsSubTab('rsvps')}
                            className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                              eventsSubTab === 'rsvps'
                                ? 'bg-[#111111] text-white'
                                : 'text-[#57534E] hover:text-[#111111]'
                            }`}
                          >
                            My RSVPs ({goingRsvps.length})
                          </button>
                          <button
                            type="button"
                            onClick={() => setEventsSubTab('calendar')}
                            className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                              eventsSubTab === 'calendar'
                                ? 'bg-[#111111] text-white'
                                : 'text-[#57534E] hover:text-[#111111]'
                            }`}
                          >
                            Browse Calendar
                          </button>
                        </div>
                      </div>

                      {eventsSubTab === 'rsvps' ? (
                        goingRsvps.length === 0 ? (
                          <div className="py-10 text-center space-y-3 rounded-2xl bg-[#F6F5F1] border border-[#EFEEEA] p-6">
                            <CalendarDays className="w-7 h-7 text-[#0aa3a9] mx-auto" />
                            <p className="text-sm font-semibold text-[#111111]">
                              No saved event RSVPs yet.
                            </p>
                            <p className="text-xs text-[#57534E] max-w-sm mx-auto">
                              Browse upcoming workshops, hackathons, and Sunday dinners across our outposts to reserve your seat.
                            </p>
                            <button
                              type="button"
                              onClick={() => setEventsSubTab('calendar')}
                              className="px-5 py-2.5 rounded-full bg-[#bb1e07] hover:bg-[#941705] text-white text-xs font-bold cursor-pointer"
                            >
                              Explore events calendar
                            </button>
                          </div>
                        ) : (
                          <div className="space-y-3">
                            {goingRsvps.map((rsvp) => {
                              const cat = getEventCategoryMeta(rsvp.category);
                              const matchedEvent = networkEventById.get(rsvp.eventId);
                              return (
                                <div
                                  key={rsvp.id}
                                  className="p-4 rounded-2xl border border-[#0aa3a9]/25 bg-[#E9FFED]/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                                >
                                  <div className="space-y-1 min-w-0">
                                    <div className="flex flex-wrap items-center gap-2">
                                      <span
                                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[10px] font-bold uppercase tracking-[0.1em] ${cat.badgeClass}`}
                                      >
                                        <span className={`w-1.5 h-1.5 rounded-full ${cat.dotClass}`} />
                                        {cat.shortLabel}
                                      </span>
                                      <span className="text-xs font-bold text-[#111111] tabular-nums">
                                        {formatEventDate(rsvp.eventDate)} · {rsvp.startTime}
                                      </span>
                                    </div>
                                    <h4 className="font-display text-base font-bold text-[#111111] truncate">
                                      {rsvp.eventTitle}
                                    </h4>
                                    <p className="text-xs text-[#57534E] inline-flex items-center gap-1.5">
                                      <MapPin className="w-3.5 h-3.5 text-[#0aa3a9] shrink-0" />
                                      <span>
                                        {rsvp.locationSpace} · {rsvp.propertyName}
                                      </span>
                                    </p>
                                  </div>
                                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        downloadEventIcs(
                                          matchedEvent || {
                                            id: rsvp.eventId,
                                            propertyCode: rsvp.propertyCode,
                                            propertyName: rsvp.propertyName,
                                            city: rsvp.propertyName,
                                            countryName: '',
                                            country: 'East Africa',
                                            title: rsvp.eventTitle,
                                            category: rsvp.category,
                                            date: rsvp.eventDate,
                                            startTime: rsvp.startTime,
                                            endTime: rsvp.startTime,
                                            locationSpace: rsvp.locationSpace,
                                            hostName: 'Ollur Community Team',
                                            hostRole: 'House Host',
                                            capacity: 30,
                                            baseRegistered: 10,
                                            description: `Resident RSVP at ${rsvp.propertyName}.`,
                                            highlights: [],
                                          }
                                        )
                                      }
                                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#D9D6D2] bg-white hover:border-[#111111] text-[11px] font-semibold text-[#111111] cursor-pointer"
                                    >
                                      <CalendarPlus className="w-3.5 h-3.5 text-[#0aa3a9]" />
                                      .ics
                                    </button>
                                    <button
                                      type="button"
                                      disabled={busyId === rsvp.id}
                                      onClick={() => handleCancelRsvp(rsvp)}
                                      className="px-3 py-1.5 rounded-full border border-[#bb1e07]/40 text-[#bb1e07] text-xs font-semibold hover:bg-[#bb1e07] hover:text-white transition-colors cursor-pointer disabled:opacity-50"
                                    >
                                      {busyId === rsvp.id ? 'Updating...' : 'Cancel RSVP'}
                                    </button>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )
                      ) : (
                        <EventsCalendar
                          mode="portal"
                          user={user}
                          externalRsvps={eventRsvps}
                          onRsvpsChange={setEventRsvps}
                        />
                      )}
                    </div>
                  )}

                  {/* BOOKINGS */}
                  {tab === 'bookings' && (
                    <div className="space-y-3">
                      {bookings.length === 0 ? (
                        <div className="py-10 text-center space-y-3 rounded-2xl bg-[#F6F5F1] border border-[#EFEEEA] p-6">
                          <p className="text-sm font-medium text-[#111111]">No reservations yet.</p>
                          <p className="text-xs text-[#57534E] max-w-sm mx-auto">
                            Reserve a Micro-Pass, Builder Pod, or Flex Night to generate your check-in pass and start earning Stay Credits.
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onOpenBooking();
                            }}
                            className="px-5 py-2.5 rounded-full bg-[#bb1e07] hover:bg-[#941705] text-white text-xs font-bold cursor-pointer"
                          >
                            {t('portal_new_res')}
                          </button>
                        </div>
                      ) : (
                        bookings.map((b) => (
                          <div
                            key={b.id}
                            className="p-4 rounded-2xl border border-[#111111]/10 bg-[#F6F5F1] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                          >
                            <div className="space-y-1 min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <h4 className="font-display text-base font-bold text-[#111111]">
                                  {b.propertyName} — {b.roomType}
                                </h4>
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                                    b.status === 'cancelled'
                                      ? 'bg-[#bb1e07]/10 text-[#bb1e07]'
                                      : 'bg-[#E9FFED] text-[#077b80]'
                                  }`}
                                >
                                  {b.status}
                                </span>
                              </div>
                              <p className="text-xs text-[#57534E] tabular-nums">
                                Ref {b.bookingRef} &middot; {b.checkIn} to {b.checkOut} &middot;{' '}
                                {b.guests} guest{b.guests === 1 ? '' : 's'}
                              </p>
                              <p className="text-xs text-[#57534E] truncate">
                                {b.guestName} ({b.guestEmail})
                              </p>
                            </div>
                            <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                              <p className="font-display text-base font-extrabold text-[#111111] tabular-nums">
                                {formatMoney(b.totalPrice, b.currency)}
                              </p>
                              {b.status !== 'cancelled' && (
                                <button
                                  type="button"
                                  disabled={busyId === b.id}
                                  onClick={() => handleCancelBooking(b)}
                                  className="px-3 py-1 rounded-full border border-[#bb1e07]/40 text-[#bb1e07] text-xs font-semibold hover:bg-[#bb1e07] hover:text-white transition-colors cursor-pointer disabled:opacity-50"
                                >
                                  {busyId === b.id ? 'Updating...' : 'Cancel booking'}
                                </button>
                              )}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  )}

                  {/* WAITLIST */}
                  {tab === 'waitlist' && (
                    <div className="space-y-3">
                      {waitlist.length === 0 ? (
                        <div className="py-10 text-center space-y-2 rounded-2xl bg-[#F6F5F1] border border-[#EFEEEA] p-6">
                          <p className="text-sm font-medium text-[#111111]">No active waiting list entries.</p>
                          <p className="text-xs text-[#57534E]">
                            When a popular outpost is full, join its waitlist to lock priority notice on new openings.
                          </p>
                        </div>
                      ) : (
                        waitlist.map((w) => (
                          <div
                            key={w.id}
                            className="p-4 rounded-2xl border border-[#111111]/10 bg-[#F6F5F1] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                          >
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <h4 className="font-display text-base font-bold text-[#111111]">
                                  {w.propertyName} — {w.roomType}
                                </h4>
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                                    w.status === 'withdrawn'
                                      ? 'bg-[#bb1e07]/10 text-[#bb1e07]'
                                      : 'bg-[#0aa3a9]/15 text-[#077b80]'
                                  }`}
                                >
                                  {w.status}
                                </span>
                              </div>
                              <p className="text-xs text-[#57534E] tabular-nums">
                                Target move-in: {w.preferredMoveIn} &middot; {w.country}
                              </p>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              {w.status !== 'withdrawn' && (
                                <button
                                  type="button"
                                  disabled={busyId === w.id}
                                  onClick={() => handleWithdrawWaitlist(w)}
                                  className="px-3 py-1 rounded-full border border-[#111111]/15 text-xs font-semibold text-[#111111] cursor-pointer"
                                >
                                  Withdraw
                                </button>
                              )}
                              <button
                                type="button"
                                disabled={busyId === w.id}
                                onClick={() => handleRemoveWaitlist(w)}
                                className="px-3 py-1 rounded-full border border-[#bb1e07]/40 text-[#bb1e07] text-xs font-semibold hover:bg-[#bb1e07] hover:text-white cursor-pointer"
                              >
                                Remove
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  )}

                  {/* INQUIRIES */}
                  {tab === 'inquiries' && (
                    <div className="space-y-3">
                      {onOpenContact && (
                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onOpenContact();
                            }}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#111111] hover:bg-[#bb1e07] text-white text-xs font-bold transition-colors cursor-pointer"
                          >
                            <MessageSquare className="w-3.5 h-3.5" />
                            New tour or message
                          </button>
                        </div>
                      )}
                      {inquiries.length === 0 ? (
                        <div className="py-10 text-center space-y-2 rounded-2xl bg-[#F6F5F1] border border-[#EFEEEA] p-6">
                          <p className="text-sm font-medium text-[#111111]">
                            No tour requests or messages submitted yet.
                          </p>
                          <p className="text-xs text-[#57534E]">
                            Tours run Mon–Sat at 10am &amp; 4pm local time across all active outposts.
                          </p>
                        </div>
                      ) : (
                        inquiries.map((inq) => (
                          <div
                            key={inq.id}
                            className="p-4 rounded-2xl border border-[#111111]/10 bg-[#F6F5F1] space-y-2"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <h4 className="font-display text-sm font-bold text-[#111111] capitalize">
                                {inq.topic.replace('-', ' ')}
                                {inq.locationCode ? ` · ${inq.locationCode}` : ''}
                              </h4>
                              <div className="flex items-center gap-2">
                                <span
                                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                                    inq.status === 'resolved'
                                      ? 'bg-[#E9FFED] text-[#077b80]'
                                      : 'bg-[#FFF000]/35 text-[#111111]'
                                  }`}
                                >
                                  {inq.status}
                                </span>
                                {isAdmin && inq.status !== 'resolved' && (
                                  <button
                                    type="button"
                                    disabled={busyId === inq.id}
                                    onClick={() => handleResolveInquiry(inq)}
                                    className="px-2.5 py-1 rounded-full bg-[#111111] text-white text-[11px] font-semibold hover:bg-[#077b80] cursor-pointer"
                                  >
                                    Mark resolved
                                  </button>
                                )}
                              </div>
                            </div>
                            <p className="text-sm text-[#57534E] leading-relaxed">{inq.message}</p>
                            <p className="text-xs text-[#57534E]/80">
                              {inq.name} &middot; {inq.email}
                            </p>
                          </div>
                        ))
                      )}
                    </div>
                  )}

                  {/* QUICK GUIDES */}
                  {tab === 'guides' && renderQuickGuides()}
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
