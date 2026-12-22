import { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { CheckCircle2, Loader2, X } from 'lucide-react';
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
  const [topic, setTopic] = useState<InquiryRecord['topic']>('student-booking');
  const [locationCode, setLocationCode] = useState('');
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
        setErrorMsg('Please sign in with Google so you can track replies in My Basecamp.');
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
        className="bg-white rounded-3xl border border-[#D9D6D2] max-w-lg w-full overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-[#EFEEEA] flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#bb1e07]">
              Support &amp; tours
            </p>
            <h2 id="contact-modal-title" className="font-display text-2xl font-bold text-[#201F1F]">
              Contact our team
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close contact dialog"
            onClick={onClose}
            className="p-2 rounded-full hover:bg-[#EFEEEA] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {sent ? (
            <div className="py-6 text-center space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-[#E6FFEA] text-[#077b80] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="font-display text-xl font-bold text-[#201F1F]">
                Inquiry received
              </h3>
              <p className="text-sm text-[#57534E]">
                Our Basecamp team has saved your message. You can view its status anytime inside My Basecamp.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="px-6 py-2.5 rounded-full bg-[#201F1F] text-white text-sm font-semibold hover:bg-[#bb1e07] cursor-pointer"
              >
                Close
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {errorMsg && (
                <p className="text-sm text-[#941705] bg-[#bb1e07]/10 px-3 py-2 rounded-lg">
                  {errorMsg}
                </p>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="inq-name" className="block text-xs font-semibold text-[#57534E] mb-1">
                    Full name
                  </label>
                  <input
                    id="inq-name"
                    type="text"
                    required
                    maxLength={120}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl border border-[#D9D6D2] bg-[#F6F5F1] text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="inq-email" className="block text-xs font-semibold text-[#57534E] mb-1">
                    Email
                  </label>
                  <input
                    id="inq-email"
                    type="email"
                    required
                    maxLength={160}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl border border-[#D9D6D2] bg-[#F6F5F1] text-sm"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="inq-topic" className="block text-xs font-semibold text-[#57534E] mb-1">
                    Topic
                  </label>
                  <select
                    id="inq-topic"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value as InquiryRecord['topic'])}
                    className="w-full h-11 px-3 rounded-xl border border-[#D9D6D2] bg-[#F6F5F1] text-sm"
                  >
                    <option value="student-booking">Student booking</option>
                    <option value="hotel-stay">Hotel stay</option>
                    <option value="short-stay">Short stay</option>
                    <option value="tours">Schedule a tour</option>
                    <option value="general">General question</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="inq-loc" className="block text-xs font-semibold text-[#57534E] mb-1">
                    Location (optional)
                  </label>
                  <select
                    id="inq-loc"
                    value={locationCode}
                    onChange={(e) => setLocationCode(e.target.value)}
                    className="w-full h-11 px-3 rounded-xl border border-[#D9D6D2] bg-[#F6F5F1] text-sm"
                  >
                    <option value="">Any location</option>
                    {ALL_PROPERTIES.map((p) => (
                      <option key={p.code} value={p.code}>
                        {p.name} ({p.country})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label htmlFor="inq-msg" className="block text-xs font-semibold text-[#57534E] mb-1">
                  Message
                </label>
                <textarea
                  id="inq-msg"
                  rows={4}
                  required
                  minLength={10}
                  maxLength={1200}
                  placeholder="How can we help with your stay or move-in?"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-[#D9D6D2] bg-[#F6F5F1] text-sm resize-y"
                />
              </div>
              {!user && (
                <p className="text-xs text-[#57534E]">
                  You will be prompted to sign in with Google when submitting so you can track replies in My Basecamp.
                </p>
              )}
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-full border border-[#D9D6D2] text-sm font-semibold text-[#3F3C39] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#bb1e07] text-white text-sm font-semibold hover:bg-[#941705] disabled:opacity-60 cursor-pointer"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  Send message
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
