import { useEffect, useState } from 'react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  where,
} from 'firebase/firestore';
import { Calendar, CheckCircle2, Loader2, Trash2, Users } from 'lucide-react';
import { ALL_PROPERTIES } from '../../data/properties';
import { db, handleFirestoreError, OperationType } from '../../firebase';
import type { CohortRequestRecord, PropertyCode } from '../../types';

interface CohortRequestsTabProps {
  userId: string;
  userName: string;
  userEmail: string;
  defaultPropertyCode?: PropertyCode;
}

const STAY_LENGTHS = [
  '1 week sprint',
  '2 weeks',
  '1 month',
  '1 semester (3–4 months)',
  '6 months',
  'Full academic year',
];

const STATUS_BADGES: Record<CohortRequestRecord['status'], string> = {
  submitted: 'bg-[#F6F5F1] text-[#111111]',
  reviewing: 'bg-[#E8F6F7] text-[#077b80]',
  quoted: 'bg-[#E9FFED] text-[#077b80]',
  declined: 'bg-[#FFF0EC] text-[#bb1e07]',
};

export function CohortRequestsTab({
  userId,
  userName,
  userEmail,
  defaultPropertyCode,
}: CohortRequestsTabProps) {
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [requests, setRequests] = useState<CohortRequestRecord[]>([]);
  const [savedBanner, setSavedBanner] = useState('');
  const [error, setError] = useState('');

  const [orgName, setOrgName] = useState('');
  const [contactName, setContactName] = useState(userName || '');
  const [contactEmail, setContactEmail] = useState(userEmail || '');
  const [propertyCode, setPropertyCode] = useState<PropertyCode>(defaultPropertyCode || 'KLA');
  const [groupSize, setGroupSize] = useState(12);
  const [preferredMoveIn, setPreferredMoveIn] = useState('2026-02-01');
  const [stayLength, setStayLength] = useState(STAY_LENGTHS[2]);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    let active = true;
    async function loadRequests() {
      setLoading(true);
      try {
        const snap = await getDocs(
          query(
            collection(db, 'cohortRequests'),
            where('userId', '==', userId),
            orderBy('createdAt', 'desc'),
            limit(20)
          )
        );
        if (!active) return;
        setRequests(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<CohortRequestRecord, 'id'>),
          }))
        );
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, 'cohortRequests');
      } finally {
        if (active) setLoading(false);
      }
    }
    loadRequests();
    return () => {
      active = false;
    };
  }, [userId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSavedBanner('');

    const cleanOrg = orgName.trim();
    const cleanContact = contactName.trim();
    const cleanEmail = contactEmail.trim();
    const parsedSize = Math.round(Number(groupSize));

    if (cleanOrg.length < 2) {
      setError('Please enter your school, team, or organization name.');
      return;
    }
    if (cleanContact.length < 2) {
      setError('Please enter a contact person name.');
      return;
    }
    if (!cleanEmail.includes('@')) {
      setError('Please enter a valid contact email.');
      return;
    }
    if (!Number.isInteger(parsedSize) || parsedSize < 5 || parsedSize > 200) {
      setError('Group bookings must be between 5 and 200 people.');
      return;
    }

    const prop = ALL_PROPERTIES.find((p) => p.code === propertyCode) || ALL_PROPERTIES[0];
    setSubmitting(true);
    try {
      const payload: Record<string, unknown> = {
        userId,
        orgName: cleanOrg.slice(0, 120),
        contactName: cleanContact.slice(0, 120),
        contactEmail: cleanEmail.slice(0, 160),
        propertyCode: prop.code,
        propertyName: prop.name.slice(0, 80),
        groupSize: parsedSize,
        preferredMoveIn,
        stayLength,
        status: 'submitted',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (notes.trim()) payload.notes = notes.trim().slice(0, 1000);

      const ref = await addDoc(collection(db, 'cohortRequests'), payload);
      setRequests((prev) => [
        {
          id: ref.id,
          userId,
          orgName: cleanOrg.slice(0, 120),
          contactName: cleanContact.slice(0, 120),
          contactEmail: cleanEmail.slice(0, 160),
          propertyCode: prop.code,
          propertyName: prop.name.slice(0, 80),
          groupSize: parsedSize,
          preferredMoveIn,
          stayLength,
          notes: notes.trim() || undefined,
          status: 'submitted',
          createdAt: null,
          updatedAt: null,
        },
        ...prev,
      ]);
      setOrgName('');
      setNotes('');
      setSavedBanner('Group request sent! Our team will review availability and reply with a quote.');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'cohortRequests');
      setError('Could not save your request. Please confirm your email is verified.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleWithdraw = async (id: string) => {
    setBusyId(id);
    try {
      await deleteDoc(doc(db, 'cohortRequests', id));
      setRequests((prev) => prev.filter((r) => r.id !== id));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `cohortRequests/${id}`);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleSubmit}
        className="rounded-2xl border border-[#111111]/10 bg-[#F6F5F1] p-5 space-y-4"
      >
        <div>
          <h3 className="font-display text-lg font-extrabold text-[#111111] flex items-center gap-2">
            <Users className="w-5 h-5 text-[#077b80]" />
            Request a Group or University Stay
          </h3>
          <p className="text-xs text-[#57534E] mt-1">
            Bringing 5 to 200 students, researchers, or remote teammates? Reserve a block of rooms and shared work tables together.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#57534E] mb-1">
              School, team, or organization
            </label>
            <input
              type="text"
              value={orgName}
              onChange={(e) => setOrgName(e.target.value)}
              maxLength={120}
              required
              placeholder="e.g. Makerere AI Lab"
              className="w-full rounded-xl border border-[#D9D6D2] bg-white px-3 py-2 text-sm focus:outline-none focus:border-[#077b80]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#57534E] mb-1">
              House location
            </label>
            <select
              value={propertyCode}
              onChange={(e) => setPropertyCode(e.target.value as PropertyCode)}
              className="w-full rounded-xl border border-[#D9D6D2] bg-white px-3 py-2 text-sm focus:outline-none focus:border-[#077b80]"
            >
              {ALL_PROPERTIES.map((p) => (
                <option key={p.code} value={p.code}>
                  {p.name} — {p.countryName}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#57534E] mb-1">
              Contact person
            </label>
            <input
              type="text"
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
              maxLength={120}
              required
              className="w-full rounded-xl border border-[#D9D6D2] bg-white px-3 py-2 text-sm focus:outline-none focus:border-[#077b80]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#57534E] mb-1">
              Contact email
            </label>
            <input
              type="email"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              maxLength={160}
              required
              className="w-full rounded-xl border border-[#D9D6D2] bg-white px-3 py-2 text-sm focus:outline-none focus:border-[#077b80]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#57534E] mb-1">
              Group size (5–200)
            </label>
            <input
              type="number"
              min={5}
              max={200}
              value={groupSize}
              onChange={(e) => setGroupSize(Number(e.target.value))}
              required
              className="w-full rounded-xl border border-[#D9D6D2] bg-white px-3 py-2 text-sm tabular-nums focus:outline-none focus:border-[#077b80]"
            />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#57534E] mb-1">
              Preferred move-in date
            </label>
            <input
              type="date"
              value={preferredMoveIn}
              onChange={(e) => setPreferredMoveIn(e.target.value)}
              required
              className="w-full rounded-xl border border-[#D9D6D2] bg-white px-3 py-2 text-sm focus:outline-none focus:border-[#077b80]"
            />
          </div>
        </div>

        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-[#57534E] mb-1">
            Stay length
          </label>
          <select
            value={stayLength}
            onChange={(e) => setStayLength(e.target.value)}
            className="w-full sm:w-72 rounded-xl border border-[#D9D6D2] bg-white px-3 py-2 text-sm focus:outline-none focus:border-[#077b80]"
          >
            {STAY_LENGTHS.map((len) => (
              <option key={len} value={len}>
                {len}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-[#57534E] mb-1">
            Room mix, meals, or workshop needs (optional)
          </label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            maxLength={1000}
            rows={3}
            placeholder="e.g. Need 6 private rooms + 12 shared pods, projector access for morning sessions."
            className="w-full rounded-xl border border-[#D9D6D2] bg-white px-3 py-2 text-sm focus:outline-none focus:border-[#077b80]"
          />
        </div>

        {error && <p className="text-xs font-semibold text-[#bb1e07]">{error}</p>}
        {savedBanner && (
          <p className="text-xs font-semibold text-[#077b80] inline-flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4" />
            {savedBanner}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#111111] hover:bg-[#077b80] disabled:opacity-50 text-white text-xs font-bold cursor-pointer"
        >
          {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
          Send group request
        </button>
      </form>

      <div className="space-y-3">
        <h4 className="font-display text-sm font-bold text-[#111111]">
          Your group requests ({requests.length})
        </h4>
        {loading ? (
          <div className="flex items-center gap-2 text-xs text-[#57534E] py-4">
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            Loading requests...
          </div>
        ) : requests.length === 0 ? (
          <p className="text-xs text-[#57534E] bg-[#F6F5F1] rounded-2xl p-5 text-center">
            No group booking requests yet.
          </p>
        ) : (
          requests.map((r) => (
            <div
              key={r.id}
              className="rounded-2xl border border-[#111111]/10 bg-white p-4 space-y-2"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <p className="font-display text-sm font-bold text-[#111111]">
                    {r.orgName} — {r.propertyName}
                  </p>
                  <p className="text-xs text-[#57534E] flex flex-wrap items-center gap-x-2 gap-y-0.5 tabular-nums mt-0.5">
                    <span className="inline-flex items-center gap-1">
                      <Users className="w-3 h-3" />
                      {r.groupSize} guests
                    </span>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {r.preferredMoveIn}
                    </span>
                    <span>·</span>
                    <span>{r.stayLength}</span>
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                      STATUS_BADGES[r.status]
                    }`}
                  >
                    {r.status}
                  </span>
                  {r.status === 'submitted' && (
                    <button
                      type="button"
                      disabled={busyId === r.id}
                      onClick={() => handleWithdraw(r.id)}
                      className="p-1.5 rounded-full text-[#57534E] hover:text-[#bb1e07] hover:bg-[#FFF0EC] cursor-pointer"
                      aria-label="Withdraw group request"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
              {r.notes && <p className="text-xs text-[#57534E]">{r.notes}</p>}
              {r.adminNote && (
                <div className="rounded-xl bg-[#E9FFED] border border-[#B7E7C4] px-3 py-2 text-xs text-[#0B3B3E]">
                  <strong>Ollur quote / note:</strong> {r.adminNote}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
