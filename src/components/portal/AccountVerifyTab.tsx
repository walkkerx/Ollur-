import { useEffect, useMemo, useState } from 'react';
import type { User } from 'firebase/auth';
import { doc, getDoc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import {
  Bell,
  CheckCircle2,
  CreditCard,
  Loader2,
  ShieldCheck,
} from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../../firebase';
import type {
  BookingRecord,
  EventRsvpRecord,
  InquiryRecord,
  TransferRequestRecord,
  UserProfileRecord,
  WaitingListRecord,
} from '../../types';

interface AccountVerifyTabProps {
  user: User;
  bookings: BookingRecord[];
  waitlist: WaitingListRecord[];
  inquiries: InquiryRecord[];
  eventRsvps: EventRsvpRecord[];
  transfers: TransferRequestRecord[];
}

export function AccountVerifyTab({
  user,
  bookings,
  waitlist,
  inquiries,
  eventRsvps,
  transfers,
}: AccountVerifyTabProps) {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [hasDoc, setHasDoc] = useState(false);
  const [msg, setMsg] = useState('');
  const [errMsg, setErrMsg] = useState('');

  const [notifyEmail, setNotifyEmail] = useState(true);
  const [notifyWhatsapp, setNotifyWhatsapp] = useState(false);
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [idDocumentType, setIdDocumentType] = useState('National ID');
  const [verificationStatus, setVerificationStatus] = useState<'unverified' | 'submitted' | 'verified'>('unverified');
  const [passportCardRequested, setPassportCardRequested] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadProfile() {
      setLoading(true);
      try {
        const snap = await getDoc(doc(db, 'users', user.uid));
        if (!active) return;
        if (snap.exists()) {
          const data = snap.data() as UserProfileRecord;
          setHasDoc(true);
          setNotifyEmail(data.notifyEmail !== false);
          setNotifyWhatsapp(Boolean(data.notifyWhatsapp));
          setWhatsappNumber(data.whatsappNumber || '');
          setIdDocumentType(data.idDocumentType || 'National ID');
          setVerificationStatus(data.verificationStatus || 'unverified');
          setPassportCardRequested(Boolean(data.passportCardRequested));
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.GET, `users/${user.uid}`);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadProfile();
    return () => {
      active = false;
    };
  }, [user.uid]);

  const notifications = useMemo(() => {
    const items: Array<{ id: string; title: string; detail: string; tone: 'mint' | 'amber' | 'stone' }> = [];

    for (const b of bookings.filter((x) => x.status !== 'cancelled').slice(0, 3)) {
      const payLabel =
        b.paymentStatus === 'verified'
          ? 'Payment verified'
          : b.paymentStatus === 'pay_on_arrival'
          ? 'Pay on arrival'
          : b.paymentRef
          ? `Awaiting payment ref ${b.paymentRef}`
          : 'Stay confirmed';
      items.push({
        id: `bk-${b.id}`,
        title: `Upcoming stay: ${b.propertyName}`,
        detail: `${b.checkIn} to ${b.checkOut} · ${payLabel}`,
        tone: b.paymentStatus === 'verified' ? 'mint' : 'stone',
      });
    }

    for (const t of transfers) {
      items.push({
        id: `tr-${t.id}`,
        title: `City-hop request (${t.status})`,
        detail: `${t.fromPropertyCode} → ${t.toPropertyName} for ${t.preferredDate}`,
        tone: t.status === 'approved' ? 'mint' : t.status === 'declined' ? 'amber' : 'stone',
      });
    }

    for (const w of waitlist.filter((x) => x.status === 'notified')) {
      items.push({
        id: `wl-${w.id}`,
        title: `Spot alert: ${w.propertyName}`,
        detail: `${w.roomType} opening near ${w.preferredMoveIn}`,
        tone: 'mint',
      });
    }

    for (const ev of eventRsvps.filter((x) => x.status === 'going').slice(0, 2)) {
      items.push({
        id: `ev-${ev.id}`,
        title: `Event RSVP: ${ev.eventTitle}`,
        detail: `${ev.eventDate} at ${ev.startTime} · ${ev.propertyName}`,
        tone: 'stone',
      });
    }

    for (const inq of inquiries.filter((x) => x.status === 'resolved').slice(0, 2)) {
      items.push({
        id: `inq-${inq.id}`,
        title: `Message answered: ${inq.topic.replace('-', ' ')}`,
        detail: inq.message.slice(0, 90),
        tone: 'mint',
      });
    }

    return items;
  }, [bookings, waitlist, inquiries, eventRsvps, transfers]);

  const persistProfile = async (nextStatus?: 'unverified' | 'submitted') => {
    setErrMsg('');
    setMsg('');
    setSaving(true);
    const cleanPhone = whatsappNumber.trim().slice(0, 40);
    const statusToSave =
      verificationStatus === 'verified'
        ? 'verified'
        : nextStatus || (verificationStatus === 'submitted' ? 'submitted' : 'unverified');

    try {
      if (hasDoc) {
        const payload: Record<string, unknown> = {
          notifyEmail,
          notifyWhatsapp,
          whatsappNumber: cleanPhone,
          idDocumentType: idDocumentType.slice(0, 40),
          passportCardRequested,
          updatedAt: serverTimestamp(),
        };
        if (verificationStatus !== 'verified' && statusToSave !== verificationStatus) {
          payload.verificationStatus = statusToSave;
        }
        await updateDoc(doc(db, 'users', user.uid), payload);
      } else {
        await setDoc(doc(db, 'users', user.uid), {
          uid: user.uid,
          displayName: (user.displayName || user.email?.split('@')[0] || 'Member').slice(0, 120),
          email: user.email || '',
          preferredCountry: 'All',
          notifyEmail,
          notifyWhatsapp,
          whatsappNumber: cleanPhone,
          idDocumentType: idDocumentType.slice(0, 40),
          passportCardRequested,
          verificationStatus: 'unverified',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        setHasDoc(true);
        if (statusToSave === 'submitted') {
          await updateDoc(doc(db, 'users', user.uid), {
            verificationStatus: 'submitted',
            updatedAt: serverTimestamp(),
          });
        }
      }
      setVerificationStatus(statusToSave);
      setMsg(
        nextStatus === 'submitted'
          ? 'ID check submitted! Our house team verifies documents at check-in or within 24 hours.'
          : 'Your account preferences have been saved.'
      );
    } catch (error) {
      setErrMsg('Could not save settings right now. Please try again.');
      handleFirestoreError(error, OperationType.WRITE, `users/${user.uid}`);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="py-14 flex items-center justify-center gap-2 text-sm text-[#57534E]">
        <Loader2 className="w-4 h-4 animate-spin" />
        Loading account &amp; alerts...
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {errMsg && (
        <p className="text-xs text-[#941705] bg-[#bb1e07]/10 px-3.5 py-2.5 rounded-xl">{errMsg}</p>
      )}
      {msg && (
        <p className="text-xs text-[#077b80] bg-[#E9FFED] px-3.5 py-2.5 rounded-xl font-medium">
          {msg}
        </p>
      )}

      {/* In-App Notifications */}
      <div className="rounded-2xl border border-[#111111]/10 bg-white p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h4 className="font-display text-sm font-bold text-[#111111] inline-flex items-center gap-2">
            <Bell className="w-4 h-4 text-[#0aa3a9]" />
            Recent Alerts &amp; Updates
          </h4>
          <span className="text-[11px] font-semibold text-[#57534E] tabular-nums">
            {notifications.length} item{notifications.length === 1 ? '' : 's'}
          </span>
        </div>
        {notifications.length === 0 ? (
          <p className="text-xs text-[#57534E]">
            No updates yet. Stay confirmations, transfer approvals, waitlist spots, and answered messages will appear here.
          </p>
        ) : (
          <div className="space-y-2">
            {notifications.map((n) => (
              <div
                key={n.id}
                className={`rounded-xl px-3.5 py-2.5 text-xs border ${
                  n.tone === 'mint'
                    ? 'bg-[#E9FFED]/60 border-[#0aa3a9]/20'
                    : n.tone === 'amber'
                    ? 'bg-amber-50 border-amber-200'
                    : 'bg-[#F6F5F1] border-[#EFEEEA]'
                }`}
              >
                <p className="font-bold text-[#111111]">{n.title}</p>
                <p className="text-[#57534E] mt-0.5">{n.detail}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Reminder Preferences */}
      <div className="rounded-2xl border border-[#111111]/10 bg-[#FAF9F6] p-5 space-y-4">
        <div>
          <h4 className="font-display text-sm font-bold text-[#111111]">
            Booking &amp; Event Reminders
          </h4>
          <p className="text-xs text-[#57534E] mt-0.5">
            Choose how you want to be reached. Note: live email and WhatsApp sending connects once the house team enables messaging keys.
          </p>
        </div>

        <div className="space-y-2.5 text-xs">
          <label className="flex items-center justify-between gap-3 rounded-xl bg-white border border-[#D9D6D2] px-3.5 py-2.5 cursor-pointer">
            <span className="font-semibold text-[#111111]">Email reminders ({user.email})</span>
            <input
              type="checkbox"
              checked={notifyEmail}
              onChange={(e) => setNotifyEmail(e.target.checked)}
              className="accent-[#111111] w-4 h-4"
            />
          </label>
          <label className="flex items-center justify-between gap-3 rounded-xl bg-white border border-[#D9D6D2] px-3.5 py-2.5 cursor-pointer">
            <span className="font-semibold text-[#111111]">WhatsApp check-in &amp; event reminders</span>
            <input
              type="checkbox"
              checked={notifyWhatsapp}
              onChange={(e) => setNotifyWhatsapp(e.target.checked)}
              className="accent-[#111111] w-4 h-4"
            />
          </label>
          {notifyWhatsapp && (
            <input
              type="tel"
              maxLength={40}
              value={whatsappNumber}
              onChange={(e) => setWhatsappNumber(e.target.value)}
              placeholder="+256 700 000 000"
              className="w-full h-10 px-3 rounded-lg border border-[#D9D6D2] bg-white text-xs"
            />
          )}
        </div>

        <label className="flex items-center justify-between gap-3 rounded-xl bg-white border border-[#D9D6D2] px-3.5 py-2.5 cursor-pointer text-xs">
          <span className="inline-flex items-center gap-2 font-semibold text-[#111111]">
            <CreditCard className="w-4 h-4 text-[#0aa3a9]" />
            Request physical NFC Passport Card at check-in
          </span>
          <input
            type="checkbox"
            checked={passportCardRequested}
            onChange={(e) => setPassportCardRequested(e.target.checked)}
            className="accent-[#111111] w-4 h-4"
          />
        </label>

        <button
          type="button"
          disabled={saving}
          onClick={() => persistProfile()}
          className="px-5 py-2 rounded-full bg-[#111111] hover:bg-[#bb1e07] text-white text-xs font-bold cursor-pointer disabled:opacity-50"
        >
          {saving ? 'Saving...' : 'Save preferences'}
        </button>
      </div>

      {/* ID Verification */}
      <div className="rounded-2xl border border-[#111111]/10 bg-white p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h4 className="font-display text-sm font-bold text-[#111111] inline-flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#0aa3a9]" />
            Check-In ID Verification
          </h4>
          <span
            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
              verificationStatus === 'verified'
                ? 'bg-[#E9FFED] text-[#077b80]'
                : verificationStatus === 'submitted'
                ? 'bg-[#FFF000]/40 text-[#111111]'
                : 'bg-[#F6F5F1] text-[#57534E]'
            }`}
          >
            {verificationStatus}
          </span>
        </div>

        <p className="text-xs text-[#57534E] leading-relaxed">
          We only ask which document type you’ll show at check-in — no passport photos are uploaded to this site.
        </p>

        {verificationStatus === 'verified' ? (
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#077b80]">
            <CheckCircle2 className="w-4 h-4" />
            Your ID has been verified for fast check-in across all Ollur houses.
          </p>
        ) : (
          <div className="flex flex-col sm:flex-row gap-2.5">
            <select
              value={idDocumentType}
              onChange={(e) => setIdDocumentType(e.target.value)}
              className="h-10 px-3 rounded-lg border border-[#D9D6D2] bg-white text-xs flex-1"
            >
              <option value="National ID">National ID</option>
              <option value="Passport">Passport</option>
              <option value="University Student ID">University Student ID</option>
              <option value="Driver License">Driver License</option>
            </select>
            <button
              type="button"
              disabled={saving || verificationStatus === 'submitted'}
              onClick={() => persistProfile('submitted')}
              className="px-5 py-2.5 rounded-full bg-[#bb1e07] hover:bg-[#941705] text-white text-xs font-bold cursor-pointer disabled:opacity-50 shrink-0"
            >
              {verificationStatus === 'submitted' ? 'Submitted for review' : 'Mark ready for check-in'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
