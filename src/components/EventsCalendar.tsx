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
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  Calendar as CalendarIcon,
  CalendarDays,
  CalendarPlus,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  List,
  Loader2,
  MapPin,
  Users,
} from 'lucide-react';
import {
  EVENT_CATEGORIES,
  downloadEventIcs,
  formatEventDate,
  getEventCategoryMeta,
  getEventsForProperty,
  getUpcomingNetworkEvents,
} from '../data/events';
import {
  db,
  handleFirestoreError,
  OperationType,
  signInWithGoogle,
} from '../firebase';
import type {
  CommunityEvent,
  EventCategory,
  EventRsvpRecord,
  Property,
} from '../types';

interface EventsCalendarProps {
  mode: 'location' | 'portal';
  property?: Property;
  user: User | null;
  externalRsvps?: EventRsvpRecord[];
  onRsvpsChange?: (next: EventRsvpRecord[]) => void;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function toIsoDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function parseIsoMonth(isoDate: string): Date {
  const [y, m] = isoDate.split('-').map(Number);
  return new Date(y || new Date().getFullYear(), (m || 1) - 1, 1);
}

function getMonthGridDays(monthStart: Date): Array<{ date: Date; iso: string; inMonth: boolean }> {
  const year = monthStart.getFullYear();
  const month = monthStart.getMonth();
  const firstWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells: Array<{ date: Date; iso: string; inMonth: boolean }> = [];

  // Leading days from previous month
  for (let i = firstWeekday - 1; i >= 0; i -= 1) {
    const d = new Date(year, month, -i);
    cells.push({ date: d, iso: toIsoDate(d), inMonth: false });
  }

  // Days in active month
  for (let day = 1; day <= daysInMonth; day += 1) {
    const d = new Date(year, month, day);
    cells.push({ date: d, iso: toIsoDate(d), inMonth: true });
  }

  // Trailing days to complete 6 or 5 full weeks
  const remainder = cells.length % 7;
  if (remainder !== 0) {
    const need = 7 - remainder;
    for (let i = 1; i <= need; i += 1) {
      const d = new Date(year, month + 1, i);
      cells.push({ date: d, iso: toIsoDate(d), inMonth: false });
    }
  }

  return cells;
}

export function EventsCalendar({
  mode,
  property,
  user,
  externalRsvps,
  onRsvpsChange,
}: EventsCalendarProps) {
  const allEvents = useMemo<CommunityEvent[]>(() => {
    if (mode === 'location' && property) {
      return getEventsForProperty(property);
    }
    return getUpcomingNetworkEvents();
  }, [mode, property]);

  const cityOptions = useMemo(() => {
    if (mode !== 'portal') return [];
    const seen = new Map<string, { code: string; label: string }>();
    for (const ev of allEvents) {
      if (!seen.has(ev.propertyCode)) {
        seen.set(ev.propertyCode, {
          code: ev.propertyCode,
          label: `${ev.city} (${ev.propertyName})`,
        });
      }
    }
    return Array.from(seen.values()).sort((a, b) => a.label.localeCompare(b.label));
  }, [allEvents, mode]);

  const todayIso = useMemo(() => toIsoDate(new Date()), []);
  const firstEventIso = allEvents[0]?.date || todayIso;

  const [viewMode, setViewMode] = useState<'month' | 'agenda'>(
    mode === 'portal' ? 'agenda' : 'month'
  );
  const [categoryFilter, setCategoryFilter] = useState<'all' | EventCategory>('all');
  const [cityFilter, setCityFilter] = useState<string>('ALL');
  const [currentMonth, setCurrentMonth] = useState<Date>(() => parseIsoMonth(firstEventIso));
  const [selectedDate, setSelectedDate] = useState<string>(firstEventIso);
  const [localRsvps, setLocalRsvps] = useState<EventRsvpRecord[]>([]);
  const [loadingRsvps, setLoadingRsvps] = useState(false);
  const [busyEventId, setBusyEventId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'error'; text: string } | null>(null);

  const isControlled = Array.isArray(externalRsvps);
  const rsvps = isControlled ? externalRsvps : localRsvps;

  const setRsvps = (updater: (prev: EventRsvpRecord[]) => EventRsvpRecord[]) => {
    if (isControlled) {
      onRsvpsChange?.(updater(externalRsvps || []));
    } else {
      setLocalRsvps((prev) => {
        const next = updater(prev);
        onRsvpsChange?.(next);
        return next;
      });
    }
  };

  // Reset selected month/date when switching properties
  useEffect(() => {
    if (mode === 'location' && property) {
      const nextFirst = allEvents[0]?.date || todayIso;
      setSelectedDate(nextFirst);
      setCurrentMonth(parseIsoMonth(nextFirst));
      setCategoryFilter('all');
      setFeedback(null);
    }
  }, [mode, property?.code]); // eslint-disable-line react-hooks/exhaustive-deps

  // Fetch user's RSVPs once when rendered standalone on LocationDetailPage
  useEffect(() => {
    if (isControlled) return;
    if (!user) {
      setLocalRsvps([]);
      return;
    }

    let active = true;
    async function fetchMyRsvps() {
      setLoadingRsvps(true);
      try {
        const q = query(
          collection(db, 'eventRsvps'),
          where('userId', '==', user!.uid),
          limit(50)
        );
        const snap = await getDocs(q);
        if (!active) return;
        const rows = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<EventRsvpRecord, 'id'>),
        }));
        setLocalRsvps(rows);
      } catch (error) {
        console.error('Could not load event RSVPs:', error);
      } finally {
        if (active) setLoadingRsvps(false);
      }
    }

    fetchMyRsvps();
    return () => {
      active = false;
    };
  }, [user, isControlled]);

  const filteredEvents = useMemo(() => {
    return allEvents.filter((ev) => {
      if (categoryFilter !== 'all' && ev.category !== categoryFilter) return false;
      if (mode === 'portal' && cityFilter !== 'ALL' && ev.propertyCode !== cityFilter) return false;
      return true;
    });
  }, [allEvents, categoryFilter, cityFilter, mode]);

  const eventsByDate = useMemo(() => {
    const map = new Map<string, CommunityEvent[]>();
    for (const ev of filteredEvents) {
      const list = map.get(ev.date) || [];
      list.push(ev);
      map.set(ev.date, list);
    }
    return map;
  }, [filteredEvents]);

  const rsvpByEventId = useMemo(() => {
    const map = new Map<string, EventRsvpRecord>();
    for (const r of rsvps) {
      map.set(r.eventId, r);
    }
    return map;
  }, [rsvps]);

  const monthCells = useMemo(() => getMonthGridDays(currentMonth), [currentMonth]);
  const monthLabel = currentMonth.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  const selectedDayEvents = useMemo(
    () => eventsByDate.get(selectedDate) || [],
    [eventsByDate, selectedDate]
  );

  // If the selected date has no events after filtering, offer next upcoming matching events
  const visibleAgendaEvents = useMemo(() => filteredEvents.slice(0, 24), [filteredEvents]);

  const groupedAgenda = useMemo(() => {
    const groups: Array<{ date: string; events: CommunityEvent[] }> = [];
    for (const ev of visibleAgendaEvents) {
      const last = groups[groups.length - 1];
      if (last && last.date === ev.date) {
        last.events.push(ev);
      } else {
        groups.push({ date: ev.date, events: [ev] });
      }
    }
    return groups;
  }, [visibleAgendaEvents]);

  const shiftMonth = (delta: number) => {
    setCurrentMonth((prev) => new Date(prev.getFullYear(), prev.getMonth() + delta, 1));
  };

  const jumpToToday = () => {
    const now = new Date();
    setCurrentMonth(new Date(now.getFullYear(), now.getMonth(), 1));
    setSelectedDate(todayIso);
  };

  const handleToggleRsvp = async (ev: CommunityEvent) => {
    setFeedback(null);
    let activeUser = user;

    if (!activeUser) {
      try {
        activeUser = await signInWithGoogle();
      } catch {
        setFeedback({
          type: 'error',
          text: 'Sign in with Google to reserve your spot at house events.',
        });
        return;
      }
    }

    const rsvpId = `${activeUser.uid}_${ev.id}`.slice(0, 128);
    const existing = rsvpByEventId.get(ev.id);
    const nextStatus: 'going' | 'cancelled' =
      existing && existing.status === 'going' ? 'cancelled' : 'going';

    setBusyEventId(ev.id);
    try {
      const ref = doc(db, 'eventRsvps', rsvpId);
      if (existing) {
        await updateDoc(ref, {
          status: nextStatus,
          updatedAt: serverTimestamp(),
        });
        setRsvps((prev) =>
          prev.map((item) =>
            item.eventId === ev.id ? { ...item, status: nextStatus } : item
          )
        );
      } else {
        const payload = {
          userId: activeUser.uid.slice(0, 128),
          eventId: ev.id.slice(0, 96),
          propertyCode: ev.propertyCode,
          propertyName: ev.propertyName.slice(0, 80),
          eventTitle: ev.title.slice(0, 120),
          category: ev.category,
          eventDate: ev.date.slice(0, 10),
          startTime: ev.startTime.slice(0, 5),
          locationSpace: ev.locationSpace.slice(0, 80),
          status: 'going' as const,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        await setDoc(ref, payload);
        setRsvps((prev) => [
          ...prev.filter((item) => item.eventId !== ev.id),
          {
            id: rsvpId,
            userId: payload.userId,
            eventId: payload.eventId,
            propertyCode: payload.propertyCode,
            propertyName: payload.propertyName,
            eventTitle: payload.eventTitle,
            category: payload.category,
            eventDate: payload.eventDate,
            startTime: payload.startTime,
            locationSpace: payload.locationSpace,
            status: 'going',
            createdAt: null,
            updatedAt: null,
          },
        ]);
      }

      setFeedback({
        type: 'ok',
        text:
          nextStatus === 'going'
            ? `Spot saved for "${ev.title}" on ${formatEventDate(ev.date)}.`
            : `RSVP cancelled for "${ev.title}".`,
      });
    } catch (error) {
      setFeedback({
        type: 'error',
        text: 'Could not update your RSVP right now. Please try again.',
      });
      handleFirestoreError(
        error,
        existing ? OperationType.UPDATE : OperationType.CREATE,
        `eventRsvps/${rsvpId}`
      );
    } finally {
      setBusyEventId(null);
    }
  };

  const renderEventCard = (ev: CommunityEvent, showDateBadge = false) => {
    const cat = getEventCategoryMeta(ev.category);
    const rsvp = rsvpByEventId.get(ev.id);
    const isGoing = rsvp?.status === 'going';
    const isBusy = busyEventId === ev.id;
    const totalRegistered = ev.baseRegistered + (isGoing ? 1 : 0);
    const spotsLeft = Math.max(0, ev.capacity - totalRegistered);

    return (
      <article
        key={ev.id}
        className={`rounded-2xl border p-4 sm:p-5 transition-colors flex flex-col gap-3 ${
          isGoing
            ? 'bg-[#E9FFED]/60 border-[#0aa3a9]/40'
            : 'bg-white border-[#EFEEEA] hover:border-[#111111]/20'
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border text-[10px] font-bold uppercase tracking-[0.1em] ${cat.badgeClass}`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${cat.dotClass}`} aria-hidden="true" />
              {cat.shortLabel}
            </span>
            {showDateBadge && (
              <span className="text-[11px] font-semibold text-[#111111] tabular-nums">
                {formatEventDate(ev.date)}
              </span>
            )}
            {mode === 'portal' && (
              <span className="text-[11px] font-medium text-[#57534E]">
                {ev.city}
              </span>
            )}
          </div>
          <span
            className={`text-[11px] font-semibold tabular-nums ${
              spotsLeft <= 5 ? 'text-[#bb1e07]' : 'text-[#57534E]'
            }`}
          >
            {spotsLeft === 0 ? 'Waitlist open' : `${spotsLeft} spots left`}
          </span>
        </div>

        <div>
          <h4 className="font-display text-base sm:text-[17px] font-bold text-[#111111] leading-snug">
            {ev.title}
          </h4>
          <p className="text-xs sm:text-[13px] text-[#57534E] leading-relaxed mt-1">
            {ev.description}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px] text-[#3F3C39]">
          <span className="inline-flex items-center gap-1.5 tabular-nums">
            <Clock className="w-3.5 h-3.5 text-[#0aa3a9] shrink-0" />
            {ev.startTime} – {ev.endTime} local
          </span>
          <span className="inline-flex items-center gap-1.5 truncate">
            <MapPin className="w-3.5 h-3.5 text-[#0aa3a9] shrink-0" />
            <span className="truncate">{ev.locationSpace}</span>
          </span>
          <span className="inline-flex items-center gap-1.5 sm:col-span-2 truncate">
            <Users className="w-3.5 h-3.5 text-[#57534E] shrink-0" />
            <span className="truncate">
              Hosted by <strong className="font-semibold text-[#111111]">{ev.hostName}</strong> · {ev.hostRole}
            </span>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {ev.highlights.map((h) => (
            <span
              key={h}
              className="px-2.5 py-0.5 rounded-full bg-[#F6F5F1] text-[10px] font-medium text-[#3F3C39]"
            >
              {h}
            </span>
          ))}
        </div>

        <div className="pt-2 border-t border-[#111111]/8 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            disabled={isBusy}
            onClick={() => handleToggleRsvp(ev)}
            className={`inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold transition-colors cursor-pointer disabled:opacity-60 ${
              isGoing
                ? 'bg-[#111111] text-[#B7FFBF] hover:bg-[#3F3C39]'
                : 'bg-[#bb1e07] hover:bg-[#941705] text-white'
            }`}
          >
            {isBusy ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : isGoing ? (
              <Check className="w-3.5 h-3.5" />
            ) : null}
            {isBusy ? 'Saving...' : isGoing ? 'Going · Saved' : user ? 'RSVP now' : 'Sign in to RSVP'}
          </button>

          <button
            type="button"
            onClick={() => downloadEventIcs(ev)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[#D9D6D2] bg-white hover:border-[#111111] text-[11px] font-semibold text-[#111111] transition-colors cursor-pointer"
          >
            <CalendarPlus className="w-3.5 h-3.5 text-[#0aa3a9]" />
            Add to calendar
          </button>
        </div>
      </article>
    );
  };

  return (
    <div
      className={
        mode === 'location'
          ? 'mt-8 rounded-3xl bg-[#F6F5F1] border border-[#EFEEEA] p-5 sm:p-7 lg:p-8 space-y-5'
          : 'space-y-4'
      }
    >
      {/* Header & View Controls */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[#077b80]">
            <CalendarDays className="w-3.5 h-3.5" />
            {mode === 'location' && property
              ? `Upcoming Calendar · ${property.city}`
              : 'Network Programming Calendar'}
          </p>
          <h3 className="font-display text-xl sm:text-2xl font-bold tracking-[-0.02em] text-[#111111] mt-1">
            {mode === 'location'
              ? 'Workshops, hackathons & community dinners'
              : 'Browse upcoming house events'}
          </h3>
          {loadingRsvps && (
            <p className="text-[11px] text-[#57534E] mt-1 inline-flex items-center gap-1.5">
              <Loader2 className="w-3 h-3 animate-spin" />
              Syncing your saved RSVPs...
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {mode === 'portal' && (
            <select
              aria-label="Filter events by city"
              value={cityFilter}
              onChange={(e) => setCityFilter(e.target.value)}
              className="px-3 py-2 rounded-full border border-[#D9D6D2] bg-white text-xs font-semibold text-[#111111] focus:outline-none focus:border-[#111111] max-w-[210px]"
            >
              <option value="ALL">All featured cities</option>
              {cityOptions.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.label}
                </option>
              ))}
            </select>
          )}

          <div
            role="group"
            aria-label="Calendar view mode"
            className="inline-flex items-center rounded-full bg-white border border-[#D9D6D2] p-0.5"
          >
            <button
              type="button"
              onClick={() => setViewMode('month')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                viewMode === 'month'
                  ? 'bg-[#111111] text-white'
                  : 'text-[#57534E] hover:text-[#111111]'
              }`}
            >
              <CalendarIcon className="w-3.5 h-3.5" />
              Month
            </button>
            <button
              type="button"
              onClick={() => setViewMode('agenda')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                viewMode === 'agenda'
                  ? 'bg-[#111111] text-white'
                  : 'text-[#57534E] hover:text-[#111111]'
              }`}
            >
              <List className="w-3.5 h-3.5" />
              Agenda
            </button>
          </div>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
        <button
          type="button"
          onClick={() => setCategoryFilter('all')}
          className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            categoryFilter === 'all'
              ? 'bg-[#111111] border-[#111111] text-white'
              : 'bg-white border-[#D9D6D2] text-[#3F3C39] hover:border-[#111111]'
          }`}
        >
          All ({allEvents.filter((e) => mode !== 'portal' || cityFilter === 'ALL' || e.propertyCode === cityFilter).length})
        </button>
        {EVENT_CATEGORIES.map((cat) => {
          const active = categoryFilter === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategoryFilter(cat.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-[#111111] border-[#111111] text-white'
                  : 'bg-white border-[#D9D6D2] text-[#3F3C39] hover:border-[#111111]'
              }`}
            >
              <span
                className={`w-2 h-2 rounded-full ${active ? 'bg-[#B7FFBF]' : cat.dotClass}`}
                aria-hidden="true"
              />
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Inline RSVP Feedback */}
      {feedback && (
        <div
          role="status"
          className={`px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center justify-between gap-3 ${
            feedback.type === 'ok'
              ? 'bg-[#E9FFED] text-[#077b80] border border-[#0aa3a9]/25'
              : 'bg-[#bb1e07]/10 text-[#941705] border border-[#bb1e07]/20'
          }`}
        >
          <span>{feedback.text}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            className="text-[10px] font-bold uppercase tracking-wider underline cursor-pointer shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* MONTH GRID VIEW */}
      {viewMode === 'month' ? (
        <div
          className={
            mode === 'location'
              ? 'grid grid-cols-1 xl:grid-cols-12 gap-5 items-start'
              : 'space-y-4'
          }
        >
          {/* Calendar Grid Card */}
          <div
            className={`${
              mode === 'location' ? 'xl:col-span-7' : ''
            } rounded-2xl bg-white border border-[#EFEEEA] overflow-hidden`}
          >
            {/* Month Controls */}
            <div className="px-4 py-3 border-b border-[#EFEEEA] flex items-center justify-between gap-2 bg-[#FAF9F6]">
              <h4 className="font-display text-base sm:text-lg font-bold text-[#111111]">
                {monthLabel}
              </h4>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={jumpToToday}
                  className="px-2.5 py-1 rounded-full border border-[#D9D6D2] bg-white hover:border-[#111111] text-[11px] font-semibold text-[#111111] cursor-pointer"
                >
                  Today
                </button>
                <button
                  type="button"
                  aria-label="Previous month"
                  onClick={() => shiftMonth(-1)}
                  className="w-8 h-8 rounded-full border border-[#D9D6D2] bg-white hover:border-[#111111] text-[#111111] flex items-center justify-center cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  aria-label="Next month"
                  onClick={() => shiftMonth(1)}
                  className="w-8 h-8 rounded-full border border-[#D9D6D2] bg-white hover:border-[#111111] text-[#111111] flex items-center justify-center cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Weekday Header */}
            <div className="grid grid-cols-7 border-b border-[#EFEEEA] bg-[#FAF9F6]">
              {WEEKDAYS.map((day) => (
                <div
                  key={day}
                  className="py-2 text-center text-[10px] font-bold uppercase tracking-[0.08em] text-[#57534E]"
                >
                  {day}
                </div>
              ))}
            </div>

            {/* Days Grid */}
            <div className="grid grid-cols-7 divide-x divide-y divide-[#EFEEEA]">
              {monthCells.map((cell) => {
                const dayEvents = eventsByDate.get(cell.iso) || [];
                const isSelected = selectedDate === cell.iso;
                const isToday = todayIso === cell.iso;
                const hasGoing = dayEvents.some(
                  (e) => rsvpByEventId.get(e.id)?.status === 'going'
                );

                return (
                  <button
                    key={cell.iso}
                    type="button"
                    onClick={() => {
                      setSelectedDate(cell.iso);
                      if (!cell.inMonth) {
                        setCurrentMonth(new Date(cell.date.getFullYear(), cell.date.getMonth(), 1));
                      }
                    }}
                    className={`relative min-h-[54px] sm:min-h-[84px] p-1 sm:p-1.5 text-left flex flex-col justify-between transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#E9FFED] ring-2 ring-inset ring-[#111111]'
                        : dayEvents.length > 0 && cell.inMonth
                        ? 'bg-white hover:bg-[#F6F5F1]'
                        : cell.inMonth
                        ? 'bg-white hover:bg-[#FAF9F6]'
                        : 'bg-[#FAF9F6]/70 text-[#8A8580]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span
                        className={`inline-flex items-center justify-center w-5 h-5 sm:w-6 sm:h-6 rounded-full text-[11px] font-bold tabular-nums ${
                          isToday
                            ? 'bg-[#bb1e07] text-white'
                            : isSelected
                            ? 'bg-[#111111] text-white'
                            : cell.inMonth
                            ? 'text-[#111111]'
                            : 'text-[#8A8580]'
                        }`}
                      >
                        {cell.date.getDate()}
                      </span>
                      {hasGoing && (
                        <span
                          className="w-1.5 h-1.5 rounded-full bg-[#0aa3a9] shrink-0"
                          title="You are going"
                        />
                      )}
                    </div>

                    {/* Event Dots on mobile */}
                    {dayEvents.length > 0 && (
                      <div className="flex sm:hidden items-center justify-center gap-1 mt-1">
                        {dayEvents.slice(0, 3).map((ev) => (
                          <span
                            key={ev.id}
                            className={`w-1.5 h-1.5 rounded-full ${getEventCategoryMeta(ev.category).dotClass}`}
                          />
                        ))}
                      </div>
                    )}

                    {/* Compact Chips on sm+ */}
                    {dayEvents.length > 0 && (
                      <div className="hidden sm:flex flex-col gap-0.5 mt-1 min-w-0">
                        {dayEvents.slice(0, 2).map((ev) => (
                          <span
                            key={ev.id}
                            className={`block truncate rounded px-1 py-0.5 text-[9.5px] font-semibold leading-tight ${getEventCategoryMeta(ev.category).chipClass}`}
                          >
                            {mode === 'portal' ? `${ev.propertyCode} · ` : ''}
                            {ev.title}
                          </span>
                        ))}
                        {dayEvents.length > 2 && (
                          <span className="text-[9px] font-bold text-[#57534E] pl-1">
                            +{dayEvents.length - 2} more
                          </span>
                        )}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Selected Date Panel */}
          <div className={`${mode === 'location' ? 'xl:col-span-5' : ''} space-y-3`}>
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#57534E]">
                  Selected day
                </p>
                <h4 className="font-display text-lg font-bold text-[#111111]">
                  {formatEventDate(selectedDate, {
                    weekday: 'long',
                    month: 'long',
                    day: 'numeric',
                  })}
                </h4>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-white border border-[#EFEEEA] text-[11px] font-bold text-[#111111] tabular-nums">
                {selectedDayEvents.length} {selectedDayEvents.length === 1 ? 'event' : 'events'}
              </span>
            </div>

            {selectedDayEvents.length > 0 ? (
              <div className="space-y-3">
                {selectedDayEvents.map((ev) => renderEventCard(ev))}
              </div>
            ) : (
              <div className="rounded-2xl bg-white border border-[#EFEEEA] p-5 space-y-3">
                <p className="text-sm font-semibold text-[#111111]">
                  Nothing scheduled on this day yet.
                </p>
                <p className="text-xs text-[#57534E] leading-relaxed">
                  Pick a highlighted date on the calendar, or jump to one of the next upcoming sessions below.
                </p>
                {filteredEvents.length > 0 && (
                  <div className="space-y-2 pt-1">
                    {filteredEvents.slice(0, 3).map((ev) => {
                      const cat = getEventCategoryMeta(ev.category);
                      return (
                        <button
                          key={ev.id}
                          type="button"
                          onClick={() => {
                            setSelectedDate(ev.date);
                            setCurrentMonth(parseIsoMonth(ev.date));
                          }}
                          className="w-full text-left px-3 py-2.5 rounded-xl bg-[#F6F5F1] hover:bg-[#E9FFED] transition-colors flex items-center justify-between gap-2 cursor-pointer"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-[#111111] truncate">{ev.title}</p>
                            <p className="text-[11px] text-[#57534E] tabular-nums">
                              {formatEventDate(ev.date)} · {ev.startTime}
                              {mode === 'portal' ? ` · ${ev.city}` : ''}
                            </p>
                          </div>
                          <span className={`w-2 h-2 rounded-full shrink-0 ${cat.dotClass}`} />
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      ) : (
        /* AGENDA LIST VIEW */
        <div className="space-y-5">
          {groupedAgenda.length === 0 ? (
            <div className="rounded-2xl bg-white border border-[#EFEEEA] p-8 text-center">
              <p className="text-sm font-semibold text-[#111111]">
                No upcoming events match this filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCategoryFilter('all');
                  setCityFilter('ALL');
                }}
                className="mt-3 px-4 py-2 rounded-full bg-[#111111] text-white text-xs font-bold cursor-pointer"
              >
                Reset filters
              </button>
            </div>
          ) : (
            groupedAgenda.map((group) => (
              <div key={group.date} className="space-y-2.5">
                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#3F3C39] border-b border-[#111111]/10 pb-1.5">
                  {formatEventDate(group.date, {
                    weekday: 'long',
                    month: 'short',
                    day: 'numeric',
                  })}
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {group.events.map((ev) => renderEventCard(ev))}
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
