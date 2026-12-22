import { useEffect, useRef, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { ChevronLeft, ChevronRight, Loader2, Plus, Star, Trash2, X } from 'lucide-react';
import { ALL_PROPERTIES, INITIAL_REVIEWS } from '../data/properties';
import {
  db,
  generateDocId,
  handleFirestoreError,
  isAdminEmail,
  OperationType,
  signInWithGoogle,
} from '../firebase';
import type { LanguageCode, PropertyCode, ReviewItem } from '../types';

interface ReviewsSectionProps {
  user: User | null;
}

const AVATAR_COLORS = [
  'bg-[#b95e1a]',
  'bg-[#5a4a9e]',
  'bg-[#b85239]',
  'bg-[#d3621a]',
  'bg-[#4f5975]',
  'bg-[#077b80]',
];

export function ReviewsSection({ user }: ReviewsSectionProps) {
  const [communityReviews, setCommunityReviews] = useState<ReviewItem[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const [locationCode, setLocationCode] = useState<PropertyCode>('KRK');
  const [rating, setRating] = useState(5);
  const [language, setLanguage] = useState<LanguageCode>('en');
  const [stayPeriod, setStayPeriod] = useState('December 2026');
  const [comment, setComment] = useState('');

  const trackRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let active = true;
    async function loadReviews() {
      try {
        const q = query(
          collection(db, 'reviews'),
          orderBy('createdAt', 'desc'),
          limit(30)
        );
        const snap = await getDocs(q);
        if (!active) return;
        const rows: ReviewItem[] = snap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            userId: data.userId,
            authorName: data.authorName,
            locationCode: data.locationCode,
            locationName: data.locationName,
            rating: data.rating,
            language: data.language,
            stayPeriod: data.stayPeriod,
            comment: data.comment,
            isCommunity: true,
            createdAt: data.createdAt || null,
            updatedAt: data.updatedAt || null,
          };
        });
        setCommunityReviews(rows);
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, 'reviews');
      }
    }
    loadReviews();
    return () => {
      active = false;
    };
  }, []);

  const allReviews = [...communityReviews, ...INITIAL_REVIEWS];

  const scrollTrack = (dir: 'prev' | 'next') => {
    const el = trackRef.current;
    if (!el) return;
    const step = Math.max(260, el.clientWidth * 0.65);
    el.scrollBy({ left: dir === 'next' ? step : -step, behavior: 'smooth' });
  };

  const handleOpenForm = async () => {
    setErrorMsg('');
    setSuccessMsg('');
    if (!user) {
      try {
        await signInWithGoogle();
      } catch {
        setErrorMsg('Please sign in with Google to share a resident review.');
        return;
      }
    }
    setFormOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setErrorMsg('');
    setSuccessMsg('');

    const trimmedComment = comment.trim();
    const trimmedPeriod = stayPeriod.trim();
    if (trimmedComment.length < 8 || trimmedComment.length > 800) {
      setErrorMsg('Review must be between 8 and 800 characters.');
      return;
    }
    if (trimmedPeriod.length < 2 || trimmedPeriod.length > 40) {
      setErrorMsg('Please enter a valid date or stay period.');
      return;
    }

    const prop = ALL_PROPERTIES.find((p) => p.code === locationCode) || ALL_PROPERTIES[0];
    const authorName = (user.displayName || user.email?.split('@')[0] || 'Resident').slice(0, 80);
    const id = generateDocId('rev');

    setSubmitting(true);
    try {
      await setDoc(doc(db, 'reviews', id), {
        userId: user.uid,
        authorName,
        locationCode: prop.code,
        locationName: prop.name,
        rating: Math.round(Math.min(5, Math.max(1, rating))),
        language,
        stayPeriod: trimmedPeriod,
        comment: trimmedComment,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      setCommunityReviews((prev) => [
        {
          id,
          userId: user.uid,
          authorName,
          locationCode: prop.code,
          locationName: prop.name,
          rating,
          language,
          stayPeriod: trimmedPeriod,
          comment: trimmedComment,
          isCommunity: true,
        },
        ...prev,
      ]);
      setComment('');
      setFormOpen(false);
      setSuccessMsg('Thank you — your review is now live.');
    } catch (error) {
      setErrorMsg('Could not publish review. Please verify your email and try again.');
      handleFirestoreError(error, OperationType.CREATE, `reviews/${id}`);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (review: ReviewItem) => {
    if (!user || !review.isCommunity) return;
    try {
      await deleteDoc(doc(db, 'reviews', review.id));
      setCommunityReviews((prev) => prev.filter((r) => r.id !== review.id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `reviews/${review.id}`);
    }
  };

  return (
    <section id="reviews" className="bg-white py-16 sm:py-24">
      <div className="max-w-[1720px] mx-auto px-5 sm:px-8 lg:px-10">
        {/* Dual-Column Eyebrow Rule matching screenshot */}
        <div className="border-t border-[#111111]/40 pt-4 mb-10 flex flex-wrap items-center justify-between sm:grid sm:grid-cols-2 gap-x-4 gap-y-1 text-[11px] sm:text-[12px] font-bold uppercase tracking-[0.12em] text-[#201F1F]">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-[#111111]" aria-hidden="true" />
            <span>Testimonials</span>
          </div>
          <div className="text-left sm:pl-6">Why students love Basecamp by Xior</div>
        </div>

        <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
          <h2 className="font-display text-3xl sm:text-[2.65rem] font-bold tracking-tight text-[#111111]">
            Don’t just take our word for it
          </h2>
          <button
            type="button"
            onClick={handleOpenForm}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#D9D6D2] hover:border-[#111111] text-xs font-semibold text-[#111111] transition-colors cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Write a review
          </button>
        </div>

        {successMsg && (
          <div className="mb-6 px-4 py-3 rounded-xl bg-[#E6FFEA] border border-[#0aa3a9]/30 text-sm text-[#065e62] font-medium">
            {successMsg}
          </div>
        )}

        {formOpen && (
          <form
            onSubmit={handleSubmit}
            className="mb-10 bg-[#F6F5F1] rounded-2xl border border-[#D9D6D2] p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#111111]">
                Share your Basecamp experience
              </h3>
              <button
                type="button"
                aria-label="Close review form"
                onClick={() => setFormOpen(false)}
                className="p-1.5 rounded-lg hover:bg-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {errorMsg && (
              <p className="text-sm text-[#bb1e07] bg-[#bb1e07]/10 px-3 py-2 rounded-lg">
                {errorMsg}
              </p>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <select
                value={locationCode}
                onChange={(e) => setLocationCode(e.target.value as PropertyCode)}
                className="h-10 px-3 rounded-lg border border-[#D9D6D2] bg-white text-sm"
              >
                {ALL_PROPERTIES.map((p) => (
                  <option key={p.code} value={p.code}>
                    {p.name} ({p.country})
                  </option>
                ))}
              </select>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as LanguageCode)}
                className="h-10 px-3 rounded-lg border border-[#D9D6D2] bg-white text-sm"
              >
                <option value="en">English</option>
                <option value="pl">Polski</option>
                <option value="es">Español</option>
                <option value="de">Deutsch</option>
                <option value="da">Dansk</option>
              </select>
              <input
                type="text"
                maxLength={40}
                value={stayPeriod}
                onChange={(e) => setStayPeriod(e.target.value)}
                placeholder="Stay date (e.g. Dec 2026)"
                className="h-10 px-3 rounded-lg border border-[#D9D6D2] bg-white text-sm"
              />
            </div>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  aria-label={`Rate ${star} stars`}
                  onClick={() => setRating(star)}
                  className="p-1 cursor-pointer"
                >
                  <Star
                    className={`w-5 h-5 ${
                      star <= rating ? 'fill-[#F59E0B] text-[#F59E0B]' : 'text-[#D9D6D2]'
                    }`}
                  />
                </button>
              ))}
            </div>
            <textarea
              rows={3}
              required
              minLength={8}
              maxLength={800}
              placeholder="Write your review..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#D9D6D2] bg-white text-sm"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setFormOpen(false)}
                className="px-4 py-2 rounded-full border border-[#D9D6D2] bg-white text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-[#bb1e07] text-white text-xs font-semibold hover:bg-[#941705] cursor-pointer"
              >
                {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Publish review
              </button>
            </div>
          </form>
        )}

        {/* Horizontal 5-Card Google Review Carousel */}
        <div className="relative">
          <button
            type="button"
            aria-label="Previous reviews"
            onClick={() => scrollTrack('prev')}
            className="hidden md:flex absolute -left-4 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-white border border-[#D9D6D2] shadow-sm items-center justify-center hover:border-[#111111] cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4 text-[#57534E]" />
          </button>

          <div
            ref={trackRef}
            className="flex gap-4 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-2"
          >
            {allReviews.map((rev, idx) => {
              const avatarBg = AVATAR_COLORS[idx % AVATAR_COLORS.length];
              const initial = rev.authorName.trim().charAt(0).toUpperCase() || 'B';
              const isExpanded = expandedId === rev.id;
              const canDelete =
                rev.isCommunity &&
                user &&
                (rev.userId === user.uid || isAdminEmail(user.email));

              return (
                <article
                  key={rev.id}
                  onClick={() => setExpandedId(isExpanded ? null : rev.id)}
                  className="snap-start shrink-0 w-[82vw] max-w-[280px] sm:w-[250px] bg-[#F6F5F1] rounded-lg p-5 flex flex-col cursor-pointer hover:bg-[#EFEEEA] transition-colors"
                >
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`w-8 h-8 rounded-full ${avatarBg} text-white text-xs font-bold flex items-center justify-center shrink-0`}
                      >
                        {initial}
                      </span>
                      <div className="min-w-0">
                        <h3 className="text-[12px] font-bold text-[#111111] truncate">
                          {rev.authorName}
                        </h3>
                        <p className="text-[10px] text-[#78716C] truncate">
                          {rev.stayPeriod}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      {canDelete && (
                        <button
                          type="button"
                          aria-label="Delete review"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDelete(rev);
                          }}
                          className="p-1 text-[#78716C] hover:text-[#bb1e07] cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      )}
                      <span
                        aria-label="Google review"
                        className="font-display font-extrabold text-sm leading-none text-[#4285F4]"
                      >
                        G
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-0.5 mb-2.5">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className={`w-3.5 h-3.5 ${
                          s <= rev.rating ? 'fill-[#F59E0B] text-[#F59E0B]' : 'text-[#D9D6D2]'
                        }`}
                      />
                    ))}
                  </div>

                  <p
                    className={`text-[12px] text-[#3F3C39] leading-relaxed ${
                      isExpanded ? '' : 'line-clamp-6'
                    }`}
                  >
                    {rev.comment}
                  </p>
                </article>
              );
            })}
          </div>

          <button
            type="button"
            aria-label="Next reviews"
            onClick={() => scrollTrack('next')}
            className="hidden md:flex absolute -right-4 top-1/2 -translate-y-1/2 z-10 w-9 h-9 rounded-full bg-white border border-[#D9D6D2] shadow-sm items-center justify-center hover:border-[#111111] cursor-pointer"
          >
            <ChevronRight className="w-4 h-4 text-[#57534E]" />
          </button>
        </div>
      </div>
    </section>
  );
}
