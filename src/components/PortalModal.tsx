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
import { Calendar, Clock, CreditCard, Loader2, LogOut, MessageSquare, Wifi, X } from 'lucide-react';
import { formatMoney } from '../data/properties';
import {
  db,
  handleFirestoreError,
  isAdminEmail,
  OperationType,
  signInWithGoogle,
  signOutUser,
} from '../firebase';
import type { BookingRecord, InquiryRecord, WaitingListRecord } from '../types';

export type PortalTab = 'bookings' | 'waitlist' | 'inquiries';

interface PortalModalProps {
  open: boolean;
  initialTab: PortalTab;
  user: User | null;
  onClose: () => void;
  onOpenBooking: () => void;
}

export function PortalModal({
  open,
  initialTab,
  user,
  onClose,
  onOpenBooking,
}: PortalModalProps) {
  const [tab, setTab] = useState<PortalTab>(initialTab);
  const [loading, setLoading] = useState(false);
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [waitlist, setWaitlist] = useState<WaitingListRecord[]>([]);
  const [inquiries, setInquiries] = useState<InquiryRecord[]>([]);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [authError, setAuthError] = useState('');

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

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

        const [bSnap, wSnap, iSnap] = await Promise.all([
          getDocs(bQuery),
          getDocs(wQuery),
          getDocs(iQuery),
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

  const stayCredits = useMemo(() => {
    const activeSpendUsd = bookings
      .filter((b) => b.status !== 'cancelled' && b.currency === 'USD')
      .reduce((sum, b) => sum + (Number(b.totalPrice) || 0), 0);
    return Number((activeSpendUsd * 0.05).toFixed(2));
  }, [bookings]);

  if (!open) return null;

  const handleSignIn = async () => {
    setAuthError('');
    try {
      await signInWithGoogle();
    } catch {
      setAuthError('Sign-in was cancelled or blocked. Please try again.');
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

  const isAdmin = isAdminEmail(user?.email);
  const cardDigits = (user?.uid || '4829').slice(0, 4).toUpperCase();

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="portal-modal-title"
      className="fixed inset-0 z-50 bg-[#111111]/70 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl border border-[#111111]/10 max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-[#111111]/8 bg-[#F6F5F1] flex items-center justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#0aa3a9]">
              {isAdmin ? 'Admin & member portal' : 'Member portal & Passport'}
            </p>
            <h2 id="portal-modal-title" className="font-display text-2xl font-extrabold text-[#111111]">
              My Ollur
            </h2>
          </div>
          <div className="flex items-center gap-2">
            {user && (
              <button
                type="button"
                onClick={async () => {
                  await signOutUser();
                  setBookings([]);
                  setWaitlist([]);
                  setInquiries([]);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-[#111111]/15 text-xs font-semibold text-[#57534E] hover:text-[#111111] hover:bg-white cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Sign out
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

        <div className="p-6 overflow-y-auto flex-1">
          {!user ? (
            <div className="py-10 text-center max-w-sm mx-auto space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-[#111111] text-white flex items-center justify-center mx-auto">
                <CreditCard className="w-6 h-6" />
              </div>
              <h3 className="font-display text-xl font-extrabold text-[#111111]">
                Sign in to access your Passport
              </h3>
              <p className="text-sm text-[#57534E] leading-relaxed">
                Manage Builder Pod bookings, Micro-Passes, tour inquiries, and track your Stay Credits balance across all 6 corridors.
              </p>
              {authError && (
                <p className="text-xs text-[#B81351] bg-[#bb1e07]/10 px-3 py-2 rounded-lg">
                  {authError}
                </p>
              )}
              <button
                type="button"
                onClick={handleSignIn}
                className="w-full py-3 rounded-full bg-[#111111] text-white text-sm font-bold hover:bg-[#bb1e07] transition-colors cursor-pointer"
              >
                Continue with Google
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Digital Passport Card + Stay Credits Summary */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
                <div className="md:col-span-7 rounded-2xl bg-gradient-to-br from-[#111111] via-[#2D2D2D] to-[#0aa3a9]/90 text-white p-5 relative overflow-hidden flex flex-col justify-between min-h-[146px]">
                  <div className="absolute -right-8 -top-8 w-36 h-36 rounded-full bg-[#bb1e07]/25 blur-2xl pointer-events-none" />
                  <div className="flex items-center justify-between relative z-10">
                    <span className="font-display text-lg font-extrabold tracking-tight">
                      ollur<span className="text-[#bb1e07]">.</span>
                    </span>
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.14em] text-white/75">
                      <Wifi className="w-3 h-3 rotate-90" />
                      NFC Door Key
                    </span>
                  </div>
                  <div className="relative z-10 mt-6 flex items-end justify-between gap-2">
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.14em] text-white/60">
                        Passport Card · Months 1–3
                      </p>
                      <p className="font-display text-base font-bold truncate max-w-[200px]">
                        {user.displayName || 'Ollur Builder'}
                      </p>
                    </div>
                    <p className="font-mono text-xs text-white/80 tracking-widest">
                      •••• {cardDigits}
                    </p>
                  </div>
                </div>

                <div className="md:col-span-5 rounded-2xl bg-[#F6F5F1] border border-[#111111]/10 p-5 flex flex-col justify-between">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#077b80]">
                      Stay Credits Balance (5% Tier)
                    </p>
                    <p className="font-display text-3xl font-extrabold text-[#111111] mt-1 tabular-nums">
                      ${stayCredits.toFixed(2)}
                    </p>
                    <p className="text-[11px] text-[#57534E] mt-1">
                      Redeemable for pods, meals, micro-passes &amp; Route travel.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenBooking();
                    }}
                    className="mt-3 w-full py-2 rounded-full bg-[#bb1e07] hover:bg-[#941705] text-white text-xs font-bold transition-colors cursor-pointer"
                  >
                    New reservation
                  </button>
                </div>
              </div>

              {/* Tabs */}
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { id: 'bookings', label: `Bookings (${bookings.length})`, icon: Calendar },
                    { id: 'waitlist', label: `Waiting list (${waitlist.length})`, icon: Clock },
                    { id: 'inquiries', label: `Inquiries (${inquiries.length})`, icon: MessageSquare },
                  ] as const
                ).map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setTab(item.id)}
                      className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
                        tab === item.id
                          ? 'bg-[#111111] border-[#111111] text-white'
                          : 'border-[#111111]/15 text-[#57534E] hover:border-[#111111]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {item.label}
                    </button>
                  );
                })}
              </div>

              {loading ? (
                <div className="py-12 flex items-center justify-center text-[#57534E] text-sm gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Loading your records...
                </div>
              ) : (
                <>
                  {tab === 'bookings' && (
                    <div className="space-y-3">
                      {bookings.length === 0 ? (
                        <p className="py-8 text-center text-sm text-[#57534E]">
                          No reservations yet. Reserve a Builder Pod, Micro-Pass, or Flex Night to start earning Stay Credits.
                        </p>
                      ) : (
                        bookings.map((b) => (
                          <div
                            key={b.id}
                            className="p-4 rounded-2xl border border-[#111111]/10 bg-[#F6F5F1] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                          >
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-2.5">
                                <h4 className="font-display text-base font-bold text-[#111111]">
                                  {b.propertyName} — {b.roomType}
                                </h4>
                                <span
                                  className={`text-[11px] font-bold uppercase tracking-wider ${
                                    b.status === 'cancelled' ? 'text-[#bb1e07]' : 'text-[#077b80]'
                                  }`}
                                >
                                  {b.status}
                                </span>
                              </div>
                              <p className="text-xs text-[#57534E] tabular-nums">
                                Ref {b.bookingRef} &middot; {b.checkIn} to {b.checkOut} &middot; {b.guests} guest{b.guests === 1 ? '' : 's'}
                              </p>
                              <p className="text-xs text-[#57534E]">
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

                  {tab === 'waitlist' && (
                    <div className="space-y-3">
                      {waitlist.length === 0 ? (
                        <p className="py-8 text-center text-sm text-[#57534E]">
                          No active waiting list entries.
                        </p>
                      ) : (
                        waitlist.map((w) => (
                          <div
                            key={w.id}
                            className="p-4 rounded-2xl border border-[#111111]/10 bg-[#F6F5F1] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                          >
                            <div className="space-y-1">
                              <div className="flex items-center gap-2.5">
                                <h4 className="font-display text-base font-bold text-[#111111]">
                                  {w.propertyName} — {w.roomType}
                                </h4>
                                <span
                                  className={`text-[11px] font-bold uppercase tracking-wider ${
                                    w.status === 'withdrawn' ? 'text-[#bb1e07]' : 'text-[#00A9B5]'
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

                  {tab === 'inquiries' && (
                    <div className="space-y-3">
                      {inquiries.length === 0 ? (
                        <p className="py-8 text-center text-sm text-[#57534E]">
                          No tour requests or inquiries submitted yet.
                        </p>
                      ) : (
                        inquiries.map((inq) => (
                          <div
                            key={inq.id}
                            className="p-4 rounded-2xl border border-[#111111]/10 bg-[#F6F5F1] space-y-2"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <h4 className="font-display text-sm font-bold text-[#111111] capitalize">
                                {inq.topic.replace('-', ' ')}
                                {inq.locationCode ? ` · ${inq.locationCode}` : ''}
                              </h4>
                              <div className="flex items-center gap-2">
                                <span
                                  className={`text-[11px] font-bold uppercase tracking-wider ${
                                    inq.status === 'resolved' ? 'text-[#077b80]' : 'text-[#F59E0B]'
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
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
