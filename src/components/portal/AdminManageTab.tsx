import { useEffect, useMemo, useState } from 'react';
import {
  collection,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import {
  ArrowLeftRight,
  Bell,
  Building2,
  Calendar,
  Check,
  Hammer,
  Loader2,
  MessageSquare,
  Search,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { formatMoney } from '../../data/properties';
import { db, handleFirestoreError, OperationType } from '../../firebase';
import type {
  BookingRecord,
  CohortRequestRecord,
  InquiryRecord,
  PropertyListingRecord,
  TransferRequestRecord,
  WaitingListRecord,
  WorkShiftRecord,
} from '../../types';
import { InquiryThreadPanel } from './InquiryThreadPanel';

type AdminSection =
  | 'listings'
  | 'cohorts'
  | 'transfers'
  | 'shifts'
  | 'bookings'
  | 'waitlist'
  | 'inquiries';

interface AdminManageTabProps {
  adminUserId: string;
  adminName: string;
}

export function AdminManageTab({ adminUserId, adminName }: AdminManageTabProps) {
  const [section, setSection] = useState<AdminSection>('listings');
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');

  const [listings, setListings] = useState<PropertyListingRecord[]>([]);
  const [cohorts, setCohorts] = useState<CohortRequestRecord[]>([]);
  const [transfers, setTransfers] = useState<TransferRequestRecord[]>([]);
  const [shifts, setShifts] = useState<WorkShiftRecord[]>([]);
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [waitlist, setWaitlist] = useState<WaitingListRecord[]>([]);
  const [inquiries, setInquiries] = useState<InquiryRecord[]>([]);

  const [listingNoteDrafts, setListingNoteDrafts] = useState<Record<string, string>>({});
  const [cohortNoteDrafts, setCohortNoteDrafts] = useState<Record<string, string>>({});
  const [toast, setToast] = useState('');

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2600);
  };

  useEffect(() => {
    let active = true;
    async function loadAdmin() {
      setLoading(true);
      try {
        const [lSnap, cSnap, tSnap, sSnap, bSnap, wSnap, iSnap] = await Promise.all([
          getDocs(query(collection(db, 'propertyListings'), limit(50))),
          getDocs(query(collection(db, 'cohortRequests'), limit(50))),
          getDocs(query(collection(db, 'transferRequests'), limit(50))),
          getDocs(query(collection(db, 'workShifts'), limit(50))),
          getDocs(query(collection(db, 'bookings'), limit(50))),
          getDocs(query(collection(db, 'waitingList'), limit(50))),
          getDocs(query(collection(db, 'inquiries'), limit(50))),
        ]);
        if (!active) return;

        const nextListings = lSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<PropertyListingRecord, 'id'>),
        }));
        const nextCohorts = cSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<CohortRequestRecord, 'id'>),
        }));

        setListings(nextListings);
        setCohorts(nextCohorts);
        setTransfers(
          tSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<TransferRequestRecord, 'id'>) }))
        );
        setShifts(
          sSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<WorkShiftRecord, 'id'>) }))
        );
        setBookings(
          bSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<BookingRecord, 'id'>) }))
        );
        setWaitlist(
          wSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<WaitingListRecord, 'id'>) }))
        );
        setInquiries(
          iSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<InquiryRecord, 'id'>) }))
        );

        const lNotes: Record<string, string> = {};
        nextListings.forEach((l) => {
          if (l.adminNote) lNotes[l.id] = l.adminNote;
        });
        setListingNoteDrafts(lNotes);

        const cNotes: Record<string, string> = {};
        nextCohorts.forEach((c) => {
          if (c.adminNote) cNotes[c.id] = c.adminNote;
        });
        setCohortNoteDrafts(cNotes);
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, 'admin');
      } finally {
        if (active) setLoading(false);
      }
    }
    loadAdmin();
    return () => {
      active = false;
    };
  }, []);

  const switchSection = (next: AdminSection) => {
    setSection(next);
    setStatusFilter('all');
    setSearchTerm('');
  };

  const updateListing = async (
    id: string,
    status: PropertyListingRecord['status'],
    noteOverride?: string
  ) => {
    setBusyId(id);
    try {
      const noteText = (noteOverride ?? listingNoteDrafts[id] ?? '').trim().slice(0, 600);
      const payload: Record<string, unknown> = {
        status,
        updatedAt: serverTimestamp(),
      };
      if (noteText) payload.adminNote = noteText;
      await updateDoc(doc(db, 'propertyListings', id), payload);
      setListings((prev) =>
        prev.map((x) =>
          x.id === id ? { ...x, status, ...(noteText ? { adminNote: noteText } : {}) } : x
        )
      );
      showToast(`Property marked ${status}`);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `propertyListings/${id}`);
    } finally {
      setBusyId(null);
    }
  };

  const updateCohort = async (id: string, status: CohortRequestRecord['status']) => {
    setBusyId(id);
    try {
      const noteText = (cohortNoteDrafts[id] ?? '').trim().slice(0, 600);
      const payload: Record<string, unknown> = {
        status,
        updatedAt: serverTimestamp(),
      };
      if (noteText) payload.adminNote = noteText;
      await updateDoc(doc(db, 'cohortRequests', id), payload);
      setCohorts((prev) =>
        prev.map((x) =>
          x.id === id ? { ...x, status, ...(noteText ? { adminNote: noteText } : {}) } : x
        )
      );
      showToast(`Group request marked ${status}`);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `cohortRequests/${id}`);
    } finally {
      setBusyId(null);
    }
  };

  const updateTransfer = async (id: string, status: TransferRequestRecord['status']) => {
    setBusyId(id);
    try {
      await updateDoc(doc(db, 'transferRequests', id), {
        status,
        updatedAt: serverTimestamp(),
      });
      setTransfers((prev) => prev.map((x) => (x.id === id ? { ...x, status } : x)));
      showToast(`City-Hop marked ${status}`);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `transferRequests/${id}`);
    } finally {
      setBusyId(null);
    }
  };

  const updateShift = async (id: string, status: WorkShiftRecord['status']) => {
    setBusyId(id);
    try {
      await updateDoc(doc(db, 'workShifts', id), {
        status,
        updatedAt: serverTimestamp(),
      });
      setShifts((prev) => prev.map((x) => (x.id === id ? { ...x, status } : x)));
      showToast(`Shift marked ${status}`);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `workShifts/${id}`);
    } finally {
      setBusyId(null);
    }
  };

  const verifyBookingPayment = async (id: string) => {
    setBusyId(id);
    try {
      await updateDoc(doc(db, 'bookings', id), {
        paymentStatus: 'verified',
        updatedAt: serverTimestamp(),
      });
      setBookings((prev) =>
        prev.map((x) => (x.id === id ? { ...x, paymentStatus: 'verified' } : x))
      );
      showToast('Payment marked verified');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `bookings/${id}`);
    } finally {
      setBusyId(null);
    }
  };

  const cancelBookingAdmin = async (id: string) => {
    setBusyId(id);
    try {
      await updateDoc(doc(db, 'bookings', id), {
        status: 'cancelled',
        updatedAt: serverTimestamp(),
      });
      setBookings((prev) => prev.map((x) => (x.id === id ? { ...x, status: 'cancelled' } : x)));
      showToast('Booking cancelled');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `bookings/${id}`);
    } finally {
      setBusyId(null);
    }
  };

  const markWaitlistNotified = async (id: string) => {
    setBusyId(id);
    try {
      await updateDoc(doc(db, 'waitingList', id), {
        status: 'notified',
        updatedAt: serverTimestamp(),
      });
      setWaitlist((prev) => prev.map((x) => (x.id === id ? { ...x, status: 'notified' } : x)));
      showToast('Waitlist guest marked notified');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `waitingList/${id}`);
    } finally {
      setBusyId(null);
    }
  };

  const setInquiryStatus = async (id: string, status: InquiryRecord['status']) => {
    setBusyId(id);
    try {
      await updateDoc(doc(db, 'inquiries', id), {
        status,
        updatedAt: serverTimestamp(),
      });
      setInquiries((prev) => prev.map((x) => (x.id === id ? { ...x, status } : x)));
      showToast(`Message marked ${status}`);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `inquiries/${id}`);
    } finally {
      setBusyId(null);
    }
  };

  const kpis = useMemo(() => {
    const activeBookings = bookings.filter((b) => b.status !== 'cancelled');
    const usdRevenue = activeBookings
      .filter((b) => b.currency === 'USD')
      .reduce((sum, b) => sum + Number(b.totalPrice || 0), 0);
    const pendingListings = listings.filter(
      (l) => l.status === 'submitted' || l.status === 'reviewing'
    ).length;
    const pendingTransfers = transfers.filter((t) => t.status === 'pending').length;
    const openInbox =
      inquiries.filter((i) => i.status === 'open').length +
      cohorts.filter((c) => c.status === 'submitted' || c.status === 'reviewing').length;

    return {
      activeBookings: activeBookings.length,
      usdRevenue,
      pendingListings,
      pendingTransfers,
      openInbox,
    };
  }, [bookings, listings, transfers, inquiries, cohorts]);

  const filterOptions: string[] = useMemo(() => {
    switch (section) {
      case 'listings':
        return ['all', 'submitted', 'reviewing', 'approved', 'declined'];
      case 'cohorts':
        return ['all', 'submitted', 'reviewing', 'quoted', 'declined'];
      case 'transfers':
        return ['all', 'pending', 'approved', 'declined'];
      case 'shifts':
        return ['all', 'scheduled', 'completed', 'cancelled'];
      case 'bookings':
        return ['all', 'confirmed', 'pending', 'cancelled'];
      case 'waitlist':
        return ['all', 'active', 'notified', 'withdrawn'];
      case 'inquiries':
        return ['all', 'open', 'resolved'];
    }
  }, [section]);

  const needle = searchTerm.trim().toLowerCase();

  const filteredListings = listings.filter(
    (l) =>
      (statusFilter === 'all' || l.status === statusFilter) &&
      (!needle ||
        `${l.city} ${l.region} ${l.ownerName} ${l.ownerEmail} ${l.propertyType}`
          .toLowerCase()
          .includes(needle))
  );

  const filteredCohorts = cohorts.filter(
    (c) =>
      (statusFilter === 'all' || c.status === statusFilter) &&
      (!needle ||
        `${c.orgName} ${c.propertyName} ${c.contactName} ${c.contactEmail}`
          .toLowerCase()
          .includes(needle))
  );

  const filteredTransfers = transfers.filter(
    (t) =>
      (statusFilter === 'all' || t.status === statusFilter) &&
      (!needle ||
        `${t.bookingRef} ${t.fromPropertyCode} ${t.toPropertyName}`.toLowerCase().includes(needle))
  );

  const filteredShifts = shifts.filter(
    (s) =>
      (statusFilter === 'all' || s.status === statusFilter) &&
      (!needle || `${s.memberName} ${s.propertyName} ${s.role}`.toLowerCase().includes(needle))
  );

  const filteredBookings = bookings.filter(
    (b) =>
      (statusFilter === 'all' || b.status === statusFilter) &&
      (!needle ||
        `${b.bookingRef} ${b.guestName} ${b.guestEmail} ${b.propertyName}`
          .toLowerCase()
          .includes(needle))
  );

  const filteredWaitlist = waitlist.filter(
    (w) =>
      (statusFilter === 'all' || w.status === statusFilter) &&
      (!needle ||
        `${w.guestName} ${w.guestEmail} ${w.propertyName} ${w.roomType}`
          .toLowerCase()
          .includes(needle))
  );

  const filteredInquiries = inquiries.filter(
    (i) =>
      (statusFilter === 'all' || i.status === statusFilter) &&
      (!needle ||
        `${i.name} ${i.email} ${i.topic} ${i.message} ${i.locationCode || ''}`
          .toLowerCase()
          .includes(needle))
  );

  if (loading) {
    return (
      <div className="py-14 flex items-center justify-center gap-2 text-sm text-[#57534E]">
        <Loader2 className="w-4 h-4 animate-spin" />
        Loading operations console...
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* KPI Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        {[
          { label: 'Active Bookings', value: String(kpis.activeBookings) },
          {
            label: 'Booked Revenue (USD)',
            value: `$${Math.round(kpis.usdRevenue).toLocaleString('en-US')}`,
          },
          { label: 'Pending Properties', value: String(kpis.pendingListings) },
          { label: 'Pending City-Hops', value: String(kpis.pendingTransfers) },
          { label: 'Open Messages & Groups', value: String(kpis.openInbox) },
        ].map((card) => (
          <div
            key={card.label}
            className="rounded-2xl bg-[#F6F5F1] border border-[#111111]/8 px-4 py-3.5"
          >
            <p className="text-[11px] font-semibold text-[#57534E]">{card.label}</p>
            <p className="font-display text-2xl font-extrabold text-[#111111] tabular-nums mt-0.5">
              {card.value}
            </p>
          </div>
        ))}
      </div>

      {toast && (
        <div className="rounded-xl bg-[#E9FFED] border border-[#B7E7C4] px-3.5 py-2 text-xs font-bold text-[#077b80] inline-flex items-center gap-1.5">
          <Check className="w-3.5 h-3.5" />
          {toast}
        </div>
      )}

      {/* Queue Navigation */}
      <div className="flex flex-wrap items-center gap-1.5 rounded-2xl bg-[#F6F5F1] p-1.5">
        {[
          { id: 'listings' as const, label: `Properties (${listings.length})`, icon: Building2 },
          { id: 'cohorts' as const, label: `Groups (${cohorts.length})`, icon: Users },
          { id: 'transfers' as const, label: `City-Hops (${transfers.length})`, icon: ArrowLeftRight },
          { id: 'shifts' as const, label: `Shifts (${shifts.length})`, icon: Hammer },
          { id: 'bookings' as const, label: `Bookings (${bookings.length})`, icon: Calendar },
          { id: 'waitlist' as const, label: `Waitlist (${waitlist.length})`, icon: Bell },
          { id: 'inquiries' as const, label: `Messages (${inquiries.length})`, icon: MessageSquare },
        ].map((item) => {
          const Icon = item.icon;
          const active = section === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => switchSection(item.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
                active ? 'bg-[#111111] text-white' : 'text-[#57534E] hover:text-[#111111]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Search + Status Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="relative flex-1 max-w-sm">
          <Search className="w-3.5 h-3.5 text-[#57534E] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Filter by name, city, email, or ref..."
            className="w-full rounded-full border border-[#D9D6D2] bg-white pl-8 pr-3 py-1.5 text-xs focus:outline-none focus:border-[#077b80]"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {filterOptions.map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-2.5 py-1 rounded-full text-[11px] font-semibold capitalize cursor-pointer border ${
                statusFilter === st
                  ? 'bg-[#E9FFED] border-[#077b80]/30 text-[#077b80]'
                  : 'bg-white border-[#D9D6D2] text-[#57534E] hover:text-[#111111]'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* PROPERTY LISTINGS */}
      {section === 'listings' && (
        <div className="space-y-3">
          {filteredListings.length === 0 ? (
            <p className="text-xs text-[#57534E] py-6 text-center bg-[#F6F5F1] rounded-2xl">
              No matching property submissions.
            </p>
          ) : (
            filteredListings.map((l) => (
              <div
                key={l.id}
                className="rounded-2xl border border-[#111111]/10 bg-white p-4 space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-display text-sm font-bold text-[#111111]">
                      {l.city} · {l.propertyType} (~{l.estimatedBeds} beds)
                    </p>
                    <p className="text-[11px] text-[#57534E]">
                      {l.ownerName} ({l.ownerEmail}) · {l.region}
                    </p>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#F6F5F1] text-[10px] font-bold uppercase tracking-wider">
                    {l.status}
                  </span>
                </div>
                {l.notes && <p className="text-xs text-[#57534E]">{l.notes}</p>}

                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={listingNoteDrafts[l.id] || ''}
                    onChange={(e) =>
                      setListingNoteDrafts((prev) => ({ ...prev, [l.id]: e.target.value }))
                    }
                    maxLength={600}
                    placeholder="Add review note visible to the landlord..."
                    className="flex-1 rounded-xl border border-[#D9D6D2] px-3 py-1.5 text-xs focus:outline-none focus:border-[#077b80]"
                  />
                  <button
                    type="button"
                    disabled={busyId === l.id}
                    onClick={() => updateListing(l.id, l.status)}
                    className="px-3 py-1.5 rounded-xl bg-[#F6F5F1] hover:bg-[#E9FFED] text-[11px] font-bold text-[#111111] cursor-pointer shrink-0"
                  >
                    Save note
                  </button>
                </div>

                <div className="flex flex-wrap gap-2 pt-0.5">
                  <button
                    type="button"
                    disabled={busyId === l.id}
                    onClick={() => updateListing(l.id, 'reviewing')}
                    className="px-3 py-1 rounded-full border border-[#D9D6D2] text-[11px] font-semibold cursor-pointer"
                  >
                    Mark reviewing
                  </button>
                  <button
                    type="button"
                    disabled={busyId === l.id}
                    onClick={() => updateListing(l.id, 'approved')}
                    className="px-3 py-1 rounded-full bg-[#077b80] text-white text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Check className="w-3 h-3" />
                    Approve
                  </button>
                  <button
                    type="button"
                    disabled={busyId === l.id}
                    onClick={() => updateListing(l.id, 'declined')}
                    className="px-3 py-1 rounded-full border border-[#bb1e07]/40 text-[#bb1e07] text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                    Decline
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* GROUP / COHORT REQUESTS */}
      {section === 'cohorts' && (
        <div className="space-y-3">
          {filteredCohorts.length === 0 ? (
            <p className="text-xs text-[#57534E] py-6 text-center bg-[#F6F5F1] rounded-2xl">
              No matching group booking requests.
            </p>
          ) : (
            filteredCohorts.map((c) => (
              <div
                key={c.id}
                className="rounded-2xl border border-[#111111]/10 bg-white p-4 space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-display text-sm font-bold text-[#111111]">
                      {c.orgName} — {c.propertyName} ({c.groupSize} guests)
                    </p>
                    <p className="text-[11px] text-[#57534E] tabular-nums">
                      {c.contactName} ({c.contactEmail}) · Move-in: {c.preferredMoveIn} · {c.stayLength}
                    </p>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#F6F5F1] text-[10px] font-bold uppercase tracking-wider">
                    {c.status}
                  </span>
                </div>
                {c.notes && <p className="text-xs text-[#57534E]">{c.notes}</p>}

                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    value={cohortNoteDrafts[c.id] || ''}
                    onChange={(e) =>
                      setCohortNoteDrafts((prev) => ({ ...prev, [c.id]: e.target.value }))
                    }
                    maxLength={600}
                    placeholder="Add quote or availability note for this group..."
                    className="flex-1 rounded-xl border border-[#D9D6D2] px-3 py-1.5 text-xs focus:outline-none focus:border-[#077b80]"
                  />
                  <button
                    type="button"
                    disabled={busyId === c.id}
                    onClick={() => updateCohort(c.id, c.status)}
                    className="px-3 py-1.5 rounded-xl bg-[#F6F5F1] hover:bg-[#E9FFED] text-[11px] font-bold text-[#111111] cursor-pointer shrink-0"
                  >
                    Save note
                  </button>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={busyId === c.id}
                    onClick={() => updateCohort(c.id, 'reviewing')}
                    className="px-3 py-1 rounded-full border border-[#D9D6D2] text-[11px] font-semibold cursor-pointer"
                  >
                    Reviewing
                  </button>
                  <button
                    type="button"
                    disabled={busyId === c.id}
                    onClick={() => updateCohort(c.id, 'quoted')}
                    className="px-3 py-1 rounded-full bg-[#077b80] text-white text-[11px] font-semibold cursor-pointer"
                  >
                    Send quote
                  </button>
                  <button
                    type="button"
                    disabled={busyId === c.id}
                    onClick={() => updateCohort(c.id, 'declined')}
                    className="px-3 py-1 rounded-full border border-[#bb1e07]/40 text-[#bb1e07] text-[11px] font-semibold cursor-pointer"
                  >
                    Decline
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* CITY-HOP TRANSFERS */}
      {section === 'transfers' && (
        <div className="space-y-2.5">
          {filteredTransfers.length === 0 ? (
            <p className="text-xs text-[#57534E] py-6 text-center bg-[#F6F5F1] rounded-2xl">
              No matching city-hop requests.
            </p>
          ) : (
            filteredTransfers.map((t) => (
              <div
                key={t.id}
                className="rounded-2xl border border-[#111111]/10 bg-white p-4 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-display text-sm font-bold text-[#111111]">
                      {t.fromPropertyCode} → {t.toPropertyName}
                    </p>
                    <p className="text-[11px] text-[#57534E] tabular-nums">
                      Booking {t.bookingRef} · Move date: {t.preferredDate}
                    </p>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-[#F6F5F1] text-[10px] font-bold uppercase">
                    {t.status}
                  </span>
                </div>
                {t.reason && <p className="text-xs text-[#57534E]">{t.reason}</p>}
                {t.status === 'pending' && (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={busyId === t.id}
                      onClick={() => updateTransfer(t.id, 'approved')}
                      className="px-3 py-1 rounded-full bg-[#077b80] text-white text-[11px] font-semibold cursor-pointer"
                    >
                      Approve transfer
                    </button>
                    <button
                      type="button"
                      disabled={busyId === t.id}
                      onClick={() => updateTransfer(t.id, 'declined')}
                      className="px-3 py-1 rounded-full border border-[#bb1e07]/40 text-[#bb1e07] text-[11px] font-semibold cursor-pointer"
                    >
                      Decline
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* HELP-OUT SHIFTS */}
      {section === 'shifts' && (
        <div className="space-y-2.5">
          {filteredShifts.length === 0 ? (
            <p className="text-xs text-[#57534E] py-6 text-center bg-[#F6F5F1] rounded-2xl">
              No matching help-out shifts.
            </p>
          ) : (
            filteredShifts.map((s) => (
              <div
                key={s.id}
                className="rounded-2xl border border-[#111111]/10 bg-white p-4 flex flex-wrap items-center justify-between gap-3"
              >
                <div>
                  <p className="font-display text-sm font-bold text-[#111111]">
                    {s.memberName} · {s.role} ({s.hours} hrs)
                  </p>
                  <p className="text-[11px] text-[#57534E] tabular-nums">
                    {s.propertyName} · {s.shiftDate} · {s.status}
                  </p>
                </div>
                {s.status === 'scheduled' && (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      disabled={busyId === s.id}
                      onClick={() => updateShift(s.id, 'completed')}
                      className="px-3 py-1 rounded-full bg-[#077b80] text-white text-[11px] font-semibold cursor-pointer"
                    >
                      Mark completed
                    </button>
                    <button
                      type="button"
                      disabled={busyId === s.id}
                      onClick={() => updateShift(s.id, 'cancelled')}
                      className="px-3 py-1 rounded-full border border-[#bb1e07]/40 text-[#bb1e07] text-[11px] font-semibold cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* BOOKINGS / PAYMENTS */}
      {section === 'bookings' && (
        <div className="space-y-2.5">
          {filteredBookings.length === 0 ? (
            <p className="text-xs text-[#57534E] py-6 text-center bg-[#F6F5F1] rounded-2xl">
              No matching bookings.
            </p>
          ) : (
            filteredBookings.map((b) => (
              <div
                key={b.id}
                className="rounded-2xl border border-[#111111]/10 bg-white p-4 flex flex-wrap items-center justify-between gap-3"
              >
                <div>
                  <p className="font-display text-sm font-bold text-[#111111]">
                    {b.propertyName} — {b.guestName}
                  </p>
                  <p className="text-[11px] text-[#57534E] tabular-nums">
                    Ref {b.bookingRef} · {formatMoney(b.totalPrice, b.currency)} ·{' '}
                    {b.paymentMethod || 'arrival'} · {b.paymentStatus || 'pending'} · status:{' '}
                    <span className="font-semibold text-[#111111]">{b.status}</span>
                    {b.paymentRef ? ` (${b.paymentRef})` : ''}
                  </p>
                </div>
                {b.status !== 'cancelled' && (
                  <div className="flex flex-wrap gap-2">
                    {b.paymentStatus !== 'verified' && (
                      <button
                        type="button"
                        disabled={busyId === b.id}
                        onClick={() => verifyBookingPayment(b.id)}
                        className="px-3 py-1.5 rounded-full bg-[#111111] hover:bg-[#077b80] text-white text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                      >
                        <ShieldCheck className="w-3.5 h-3.5" />
                        Confirm payment
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={busyId === b.id}
                      onClick={() => cancelBookingAdmin(b.id)}
                      className="px-3 py-1.5 rounded-full border border-[#bb1e07]/40 text-[#bb1e07] hover:bg-[#FFF0EC] text-[11px] font-semibold cursor-pointer"
                    >
                      Cancel booking
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* WAITLIST */}
      {section === 'waitlist' && (
        <div className="space-y-2.5">
          {filteredWaitlist.length === 0 ? (
            <p className="text-xs text-[#57534E] py-6 text-center bg-[#F6F5F1] rounded-2xl">
              No matching waitlist entries.
            </p>
          ) : (
            filteredWaitlist.map((w) => (
              <div
                key={w.id}
                className="rounded-2xl border border-[#111111]/10 bg-white p-4 flex flex-wrap items-center justify-between gap-3"
              >
                <div>
                  <p className="font-display text-sm font-bold text-[#111111]">
                    {w.propertyName} — {w.guestName}
                  </p>
                  <p className="text-[11px] text-[#57534E] tabular-nums">
                    {w.guestEmail} · {w.roomType} · Preferred move-in: {w.preferredMoveIn} ·{' '}
                    <span className="font-semibold text-[#111111]">{w.status}</span>
                  </p>
                </div>
                {w.status === 'active' && (
                  <button
                    type="button"
                    disabled={busyId === w.id}
                    onClick={() => markWaitlistNotified(w.id)}
                    className="px-3 py-1.5 rounded-full bg-[#077b80] text-white text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <Bell className="w-3.5 h-3.5" />
                    Mark notified
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* INQUIRIES WITH TWO-WAY THREADS */}
      {section === 'inquiries' && (
        <div className="space-y-3">
          {filteredInquiries.length === 0 ? (
            <p className="text-xs text-[#57534E] py-6 text-center bg-[#F6F5F1] rounded-2xl">
              No matching messages.
            </p>
          ) : (
            filteredInquiries.map((inq) => (
              <div
                key={inq.id}
                className="rounded-2xl border border-[#111111]/10 bg-white p-4 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <strong className="font-display text-sm text-[#111111] capitalize">
                      {inq.topic.replace('-', ' ')} · {inq.name}
                    </strong>
                    <p className="text-[11px] text-[#57534E]">
                      {inq.email}
                      {inq.locationCode ? ` · House: ${inq.locationCode}` : ''}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${
                        inq.status === 'resolved'
                          ? 'bg-[#E9FFED] text-[#077b80]'
                          : 'bg-[#F6F5F1] text-[#111111]'
                      }`}
                    >
                      {inq.status}
                    </span>
                    {inq.status !== 'resolved' ? (
                      <button
                        type="button"
                        disabled={busyId === inq.id}
                        onClick={() => setInquiryStatus(inq.id, 'resolved')}
                        className="px-3 py-1 rounded-full bg-[#111111] text-white text-[11px] font-semibold cursor-pointer"
                      >
                        Mark resolved
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled={busyId === inq.id}
                        onClick={() => setInquiryStatus(inq.id, 'open')}
                        className="px-3 py-1 rounded-full border border-[#D9D6D2] text-[#111111] text-[11px] font-semibold cursor-pointer"
                      >
                        Reopen
                      </button>
                    )}
                  </div>
                </div>
                <p className="text-xs text-[#57534E] leading-relaxed">{inq.message}</p>
                <InquiryThreadPanel
                  inquiryId={inq.id}
                  senderId={adminUserId}
                  senderName={adminName || 'Ollur Team'}
                  isAdmin
                />
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
