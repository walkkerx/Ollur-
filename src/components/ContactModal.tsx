import { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { CheckCircle2, Clock, Loader2, X } from 'lucide-react';
import { ALL_PROPERTIES } from '../data/properties';
import {
  db,
  generateDocId,
  handleFirestoreError,
  OperationType,
  signInWithGoogle,
} from '../firebase';
import type { InquiryRecord } from '../types';

interface ContactModalProps {
  open: boolean;
  user: User | null;
  onClose: () => void;
}

export function ContactModal({ open, user, onClose }: ContactModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState<InquiryRecord['topic']>('tours');
  const [locationCode, setLocationCode] = useState('KLA');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!open) return;
    setSent(false);
    setErrorMsg('');
    setName(user?.displayName || '');
    setEmail(user?.email || '');
  }, [open, user]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedMsg = message.trim();

    if (trimmedName.length < 2) {
      setErrorMsg('Please enter your name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (trimmedMsg.length < 10) {
      setErrorMsg('Message must be at least 10 characters.');
      return;
    }

    let activeUser = user;
    if (!activeUser) {
      try {
        activeUser = await signInWithGoogle();
      } catch {
        setErrorMsg('Please sign in with Google so you can track replies in My Ollur.');
        return;
      }
    }

    const id = generateDocId('inq');
    setSubmitting(true);
    try {
      const payload: Record<string, unknown> = {
        userId: activeUser.uid,
        name: trimmedName.slice(0, 120),
        email: trimmedEmail.slice(0, 160),
        topic,
        message: trimmedMsg.slice(0, 1200),
        status: 'open',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (locationCode) payload.locationCode = locationCode;
      await setDoc(doc(db, 'inquiries', id), payload);
      setMessage('');
      setSent(true);
    } catch (error) {
      setErrorMsg('Could not send your message. Please verify your email and try again.');
      handleFirestoreError(error, OperationType.CREATE, `inquiries/${id}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-modal-title"
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl border border-[#D9D6D2] max-w-lg w-full overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-5 border-b border-[#EFEEEA] flex items-center justify-between bg-[#F6F5F1]">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#bb1e07]">
              Book a Tour &amp; Support
            </p>
            <h2 id="contact-modal-title" className="font-display text-2xl font-bold text-[#111111]">
              Talk to an Ollur house lead
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close contact dialog"
            onClick={onClose}
            className="p-2 rounded-full hover:bg-white cursor-pointer"
          >
            <X className="w-5 h-5 text-[#13162A]" />
          </button>
        </div>

        <div className="p-6">
          {sent ? (
            <div className="py-6 text-center space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-[#E6FFEA] text-[#077b80] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="font-display text-xl font-bold text-[#111111]">
                Request received
              </h3>
              <p className="text-sm text-[#57534E]">
                Your house lead has received your message. Track updates anytime inside <strong>My Ollur</strong>.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-2.5 rounded-full bg-[#111111] text-white text-sm font-semibold hover:bg-[#bb1e07] transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="flex items-center gap-2.5 rounded-xl bg-[#E6FFEA] px-3.5 py-2.5 text-xs text-[#111111]">
                <Clock className="w-4 h-4 text-[#077b80] shrink-0" />
                <span>
                  Walk-in &amp; guided tours run <strong>Mon–Sat at 10am and 4pm</strong>. Bring your ID. Next intake: <strong>6 Jan 2026</strong>.
                </span>
              </div>

              {errorMsg && (
                <p className="text-sm text-[#941705] bg-[#bb1e07]/10 px-3 py-2 rounded-lg">
                  {errorMsg}
                </p>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="inq-name" className="block text-xs font-semibold text-[#4A4E69] mb-1">
                    Full name
                  </label>
                  <input
                    id="inq-name"
                    type="text"
                    required
                    maxLength={120}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Amina Kato"
                    className="w-full h-11 px-3 rounded-xl border border-[#13162A]/15 bg-[#FAF9F6] text-sm focus:outline-none focus:border-[#1D5BFF]"
                  />
                </div>
                <div>
                  <label htmlFor="inq-email" className="block text-xs font-semibold text-[#4A4E69] mb-1">
                    Email
                  </label>
                  <input
                    id="inq-email"
                    type="email"
                    required
                    maxLength={160}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@domain.com"
                    className="w-full h-11 px-3 rounded-xl border border-[#13162A]/15 bg-[#FAF9F6] text-sm focus:outline-none focus:border-[#1D5BFF]"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="inq-topic" className="block text-xs font-semibold text-[#4A4E69] mb-1">
                    Topic
                  </label>
                  <select
                    id="inq-topic"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value as InquiryRecord['topic'])}
                    className="w-full h-11 px-3 rounded-xl border border-[#13162A]/15 bg-[#FAF9F6] text-sm focus:outline-none focus:border-[#1D5BFF]"
                  >
                    <option value="tours">Schedule a tour (10am / 4pm)</option>
                    <option value="student-booking">Builder Pod / En-suite</option>
                    <option value="short-stay">Micro-Pass ($0.80/day)</option>
                    <option value="hotel-stay">Flex Night / Sprint week</option>
                    <option value="general">University cohort / General</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="inq-loc" className="block text-xs font-semibold text-[#4A4E69] mb-1">
                    Outpost
                  </label>
                  <select
                    id="inq-loc"
                    value={locationCode}
                    onChange={(e) => setLocationCode(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl border border-[#13162A]/15 bg-[#FAF9F6] text-sm focus:outline-none focus:border-[#1D5BFF]"
                  >
                    <option value="">Any corridor / outpost</option>
                    {ALL_PROPERTIES.map((p) => (
                      <option key={p.code} value={p.code}>
                        {p.name} ({p.corridorLeg})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label htmlFor="inq-msg" className="block text-xs font-semibold text-[#4A4E69] mb-1">
                  Message
                </label>
                <textarea
                  id="inq-msg"
                  rows={4}
                  required
                  minLength={10}
                  maxLength={1200}
                  placeholder="Preferred tour day (10am or 4pm), airport pickup request, cohort size, or question..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-[#13162A]/15 bg-[#FAF9F6] text-sm resize-y focus:outline-none focus:border-[#1D5BFF]"
                />
              </div>
              {!user && (
                <p className="text-xs text-[#4A4E69]">
                  You will be prompted to sign in with Google when submitting so you can track replies in My Ollur.
                </p>
              )}
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-full border border-[#13162A]/15 text-sm font-semibold text-[#13162A] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#bb1e07] hover:bg-[#941705] text-white text-sm font-bold disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  Send request
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
