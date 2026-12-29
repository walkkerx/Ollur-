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
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  Hammer,
  Loader2,
  MapPin,
  MessageSquare,
  Plus,
  Trash2,
  Users,
} from 'lucide-react';
import { ALL_PROPERTIES } from '../../data/properties';
import {
  db,
  generateDocId,
  handleFirestoreError,
  OperationType,
} from '../../firebase';
import type {
  CommunityPostRecord,
  CommunityPostTopic,
  CommunityProfileRecord,
  LookingForTag,
  PropertyCode,
  WorkShiftRecord,
  WorkShiftRole,
} from '../../types';

interface CommunityHubTabProps {
  user: User;
  onWorkShiftsChange?: (shifts: WorkShiftRecord[]) => void;
}

const POST_TOPICS: Array<{ id: CommunityPostTopic; label: string }> = [
  { id: 'general', label: 'House update' },
  { id: 'roommate', label: 'Looking for roommate' },
  { id: 'study', label: 'Study group' },
  { id: 'event', label: 'Hangout / Event' },
  { id: 'marketplace', label: 'Swap / Borrow' },
];

const LOOKING_FOR_OPTIONS: Array<{ id: LookingForTag; label: string }> = [
  { id: 'friends', label: 'Friends & neighbors' },
  { id: 'roommates', label: 'Roommates' },
  { id: 'study-group', label: 'Study group' },
  { id: 'cofounder', label: 'Project partner' },
  { id: 'mentoring', label: 'Mentoring' },
];

const SHIFT_ROLES: Array<{ id: WorkShiftRole; label: string; reward: string }> = [
  { id: 'hosting', label: 'Welcome new arrivals', reward: '~$2/hr + free night credits' },
  { id: 'kitchen', label: 'Community dinner prep', reward: '~$2/hr + free meal' },
  { id: 'garden', label: 'Garden & courtyard care', reward: '~$2/hr + rent credit' },
  { id: 'solar', label: 'Solar & Wi-Fi check', reward: '~$2/hr + rent credit' },
  { id: 'mentoring', label: 'Study / skills circle', reward: '~$2/hr + rent credit' },
];

export function CommunityHubTab({ user, onWorkShiftsChange }: CommunityHubTabProps) {
  const [subTab, setSubTab] = useState<'noticeboard' | 'directory' | 'shifts'>('noticeboard');
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Noticeboard
  const [posts, setPosts] = useState<CommunityPostRecord[]>([]);
  const [postProperty, setPostProperty] = useState<PropertyCode>('KLA');
  const [postTopic, setPostTopic] = useState<CommunityPostTopic>('general');
  const [postBody, setPostBody] = useState('');
  const [postFilter, setPostFilter] = useState<'all' | PropertyCode>('all');

  // Directory
  const [profiles, setProfiles] = useState<CommunityProfileRecord[]>([]);
  const [dirFilter, setDirFilter] = useState<'all' | PropertyCode>('all');
  const [showProfileForm, setShowProfileForm] = useState(false);
  const [profName, setProfName] = useState(user.displayName || '');
  const [profProperty, setProfProperty] = useState<PropertyCode>('KLA');
  const [profCraft, setProfCraft] = useState('');
  const [profLooking, setProfLooking] = useState<LookingForTag>('friends');
  const [profBio, setProfBio] = useState('');

  // Help-Out Shifts
  const [shifts, setShifts] = useState<WorkShiftRecord[]>([]);
  const [shiftProperty, setShiftProperty] = useState<PropertyCode>('KLA');
  const [shiftRole, setShiftRole] = useState<WorkShiftRole>('hosting');
  const [shiftDate, setShiftDate] = useState(() => {
    const d = new Date(Date.now() + 86400000 * 3);
    return d.toISOString().slice(0, 10);
  });
  const [shiftHours, setShiftHours] = useState(2);
  const [shiftNotes, setShiftNotes] = useState('');

  const myProfile = useMemo(
    () => profiles.find((p) => p.userId === user.uid) || null,
    [profiles, user.uid]
  );

  useEffect(() => {
    let active = true;
    async function loadCommunity() {
      setLoading(true);
      try {
        const [pSnap, dSnap, sSnap] = await Promise.all([
          getDocs(query(collection(db, 'communityPosts'), limit(50))),
          getDocs(query(collection(db, 'communityProfiles'), limit(50))),
          getDocs(query(collection(db, 'workShifts'), where('userId', '==', user.uid), limit(50))),
        ]);
        if (!active) return;
        const postRows = pSnap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<CommunityPostRecord, 'id'>) }))
          .sort((a, b) => (b.createdAt?.toMillis() || 0) - (a.createdAt?.toMillis() || 0));
        const profileRows = dSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<CommunityProfileRecord, 'id'>),
        }));
        const shiftRows = sSnap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<WorkShiftRecord, 'id'>) }))
          .sort((a, b) => a.shiftDate.localeCompare(b.shiftDate));

        setPosts(postRows);
        setProfiles(profileRows);
        setShifts(shiftRows);
        onWorkShiftsChange?.(shiftRows);

        const own = profileRows.find((p) => p.userId === user.uid);
        if (own) {
          setProfName(own.displayName);
          setProfProperty(own.homePropertyCode);
          setProfCraft(own.craft);
          setProfLooking(own.lookingFor);
          setProfBio(own.bio || '');
        }
      } catch (error) {
        handleFirestoreError(error, OperationType.LIST, 'community');
      } finally {
        if (active) setLoading(false);
      }
    }
    loadCommunity();
    return () => {
      active = false;
    };
  }, [user.uid, onWorkShiftsChange]);

  const flash = (msg: string) => {
    setErrorMsg('');
    setSuccessMsg(msg);
    window.setTimeout(() => setSuccessMsg((prev) => (prev === msg ? '' : prev)), 3000);
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    const body = postBody.trim();
    if (body.length < 5) {
      setErrorMsg('Please write at least a short sentence (5+ characters).');
      return;
    }
    const id = generateDocId('post');
    const authorName = (user.displayName || user.email?.split('@')[0] || 'Member').trim().slice(0, 80);
    setBusyId('new-post');
    try {
      await setDoc(doc(db, 'communityPosts', id), {
        userId: user.uid,
        authorName,
        propertyCode: postProperty,
        topic: postTopic,
        body: body.slice(0, 600),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setPosts((prev) => [
        {
          id,
          userId: user.uid,
          authorName,
          propertyCode: postProperty,
          topic: postTopic,
          body: body.slice(0, 600),
          createdAt: null,
          updatedAt: null,
        },
        ...prev,
      ]);
      setPostBody('');
      flash('Note posted to the house noticeboard.');
    } catch (error) {
      setErrorMsg('Could not post right now. Please try again.');
      handleFirestoreError(error, OperationType.CREATE, `communityPosts/${id}`);
    } finally {
      setBusyId(null);
    }
  };

  const handleDeletePost = async (post: CommunityPostRecord) => {
    setBusyId(post.id);
    try {
      await deleteDoc(doc(db, 'communityPosts', post.id));
      setPosts((prev) => prev.filter((p) => p.id !== post.id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `communityPosts/${post.id}`);
    } finally {
      setBusyId(null);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    const name = profName.trim();
    const craft = profCraft.trim();
    if (name.length < 2 || craft.length < 2) {
      setErrorMsg('Please enter your first/display name and what you do or study.');
      return;
    }
    const prop = ALL_PROPERTIES.find((p) => p.code === profProperty) || ALL_PROPERTIES[0];
    const bio = profBio.trim().slice(0, 280);
    setBusyId('save-profile');
    try {
      if (myProfile) {
        await updateDoc(doc(db, 'communityProfiles', user.uid), {
          displayName: name.slice(0, 80),
          homePropertyCode: prop.code,
          homeCity: prop.city.slice(0, 60),
          craft: craft.slice(0, 60),
          lookingFor: profLooking,
          ...(bio ? { bio } : { bio: '' }),
          updatedAt: serverTimestamp(),
        });
        setProfiles((prev) =>
          prev.map((p) =>
            p.userId === user.uid
              ? {
                  ...p,
                  displayName: name.slice(0, 80),
                  homePropertyCode: prop.code,
                  homeCity: prop.city.slice(0, 60),
                  craft: craft.slice(0, 60),
                  lookingFor: profLooking,
                  bio,
                }
              : p
          )
        );
      } else {
        await setDoc(doc(db, 'communityProfiles', user.uid), {
          userId: user.uid,
          displayName: name.slice(0, 80),
          homePropertyCode: prop.code,
          homeCity: prop.city.slice(0, 60),
          craft: craft.slice(0, 60),
          lookingFor: profLooking,
          ...(bio ? { bio } : {}),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        setProfiles((prev) => [
          {
            id: user.uid,
            userId: user.uid,
            displayName: name.slice(0, 80),
            homePropertyCode: prop.code,
            homeCity: prop.city.slice(0, 60),
            craft: craft.slice(0, 60),
            lookingFor: profLooking,
            bio,
            createdAt: null,
            updatedAt: null,
          },
          ...prev,
        ]);
      }
      setShowProfileForm(false);
      flash('Your directory card is live (no email or phone shared).');
    } catch (error) {
      setErrorMsg('Could not save your directory card. Please try again.');
      handleFirestoreError(error, OperationType.WRITE, `communityProfiles/${user.uid}`);
    } finally {
      setBusyId(null);
    }
  };

  const handleRemoveProfile = async () => {
    setBusyId('remove-profile');
    try {
      await deleteDoc(doc(db, 'communityProfiles', user.uid));
      setProfiles((prev) => prev.filter((p) => p.userId !== user.uid));
      setShowProfileForm(false);
      flash('Removed your card from the resident directory.');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `communityProfiles/${user.uid}`);
    } finally {
      setBusyId(null);
    }
  };

  const handleCreateShift = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    const prop = ALL_PROPERTIES.find((p) => p.code === shiftProperty) || ALL_PROPERTIES[0];
    const hoursInt = Math.min(8, Math.max(1, Math.round(shiftHours)));
    const memberName = (user.displayName || user.email?.split('@')[0] || 'Member').trim().slice(0, 80);
    const id = generateDocId('shf');
    const cleanNotes = shiftNotes.trim().slice(0, 240);

    setBusyId('new-shift');
    try {
      await setDoc(doc(db, 'workShifts', id), {
        userId: user.uid,
        memberName,
        propertyCode: prop.code,
        propertyName: prop.name.slice(0, 80),
        role: shiftRole,
        shiftDate,
        hours: hoursInt,
        ...(cleanNotes ? { notes: cleanNotes } : {}),
        status: 'scheduled',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      const next: WorkShiftRecord[] = [
        ...shifts,
        {
          id,
          userId: user.uid,
          memberName,
          propertyCode: prop.code,
          propertyName: prop.name.slice(0, 80),
          role: shiftRole,
          shiftDate,
          hours: hoursInt,
          notes: cleanNotes || undefined,
          status: 'scheduled' as const,
          createdAt: null,
          updatedAt: null,
        },
      ].sort((a, b) => a.shiftDate.localeCompare(b.shiftDate));
      setShifts(next);
      onWorkShiftsChange?.(next);
      setShiftNotes('');
      flash('Help-out shift saved! Your house lead will confirm completion.');
    } catch (error) {
      setErrorMsg('Could not sign up for this shift. Please check the date.');
      handleFirestoreError(error, OperationType.CREATE, `workShifts/${id}`);
    } finally {
      setBusyId(null);
    }
  };

  const handleCancelShift = async (shift: WorkShiftRecord) => {
    setBusyId(shift.id);
    try {
      await updateDoc(doc(db, 'workShifts', shift.id), {
        status: 'cancelled',
        updatedAt: serverTimestamp(),
      });
      const next = shifts.map((s) => (s.id === shift.id ? { ...s, status: 'cancelled' as const } : s));
      setShifts(next);
      onWorkShiftsChange?.(next);
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `workShifts/${shift.id}`);
    } finally {
      setBusyId(null);
    }
  };

  const completedHours = useMemo(
    () => shifts.filter((s) => s.status === 'completed').reduce((sum, s) => sum + s.hours, 0),
    [shifts]
  );
  const scheduledHours = useMemo(
    () => shifts.filter((s) => s.status === 'scheduled').reduce((sum, s) => sum + s.hours, 0),
    [shifts]
  );

  const visiblePosts = postFilter === 'all' ? posts : posts.filter((p) => p.propertyCode === postFilter);
  const visibleProfiles =
    dirFilter === 'all' ? profiles : profiles.filter((p) => p.homePropertyCode === dirFilter);

  if (loading) {
    return (
      <div className="py-14 flex items-center justify-center gap-2 text-sm text-[#57534E]">
        <Loader2 className="w-4 h-4 animate-spin" />
        Loading community space...
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Sub-navigation */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFEEEA] pb-3">
        <div className="inline-flex flex-wrap items-center gap-1 rounded-full bg-[#F6F5F1] p-1">
          {[
            { id: 'noticeboard' as const, label: 'Noticeboard', icon: MessageSquare },
            { id: 'directory' as const, label: `Residents (${profiles.length})`, icon: Users },
            { id: 'shifts' as const, label: `Help-Out Shifts (${shifts.length})`, icon: Hammer },
          ].map((item) => {
            const Icon = item.icon;
            const active = subTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSubTab(item.id);
                  setErrorMsg('');
                }}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                  active ? 'bg-[#111111] text-white' : 'text-[#57534E] hover:text-[#111111]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {errorMsg && (
        <p className="text-xs text-[#941705] bg-[#bb1e07]/10 px-3.5 py-2.5 rounded-xl">{errorMsg}</p>
      )}
      {successMsg && (
        <p className="text-xs text-[#077b80] bg-[#E9FFED] px-3.5 py-2.5 rounded-xl font-medium">
          {successMsg}
        </p>
      )}

      {/* NOTICEBOARD */}
      {subTab === 'noticeboard' && (
        <div className="space-y-4">
          <form
            onSubmit={handleCreatePost}
            className="rounded-2xl border border-[#D9D6D2] bg-[#FAF9F6] p-4 space-y-3"
          >
            <p className="text-xs font-bold text-[#111111]">Post a note to fellow residents</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <select
                value={postProperty}
                onChange={(e) => setPostProperty(e.target.value as PropertyCode)}
                className="h-9 px-3 rounded-lg border border-[#D9D6D2] bg-white text-xs font-medium"
              >
                {ALL_PROPERTIES.map((p) => (
                  <option key={p.code} value={p.code}>
                    {p.name} ({p.city})
                  </option>
                ))}
              </select>
              <select
                value={postTopic}
                onChange={(e) => setPostTopic(e.target.value as CommunityPostTopic)}
                className="h-9 px-3 rounded-lg border border-[#D9D6D2] bg-white text-xs font-medium"
              >
                {POST_TOPICS.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
            <textarea
              rows={2}
              maxLength={600}
              value={postBody}
              onChange={(e) => setPostBody(e.target.value)}
              placeholder="e.g. Hosting a casual rooftop tea at 6pm tonight, or looking for someone to split an airport ride Friday..."
              className="w-full px-3 py-2 rounded-lg border border-[#D9D6D2] bg-white text-xs resize-y"
            />
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] text-[#57534E]">
                Visible to signed-in members only. Avoid posting phone numbers or emails.
              </span>
              <button
                type="submit"
                disabled={busyId === 'new-post'}
                className="px-4 py-2 rounded-full bg-[#111111] hover:bg-[#bb1e07] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 shrink-0"
              >
                <Plus className="w-3.5 h-3.5" />
                {busyId === 'new-post' ? 'Posting...' : 'Post note'}
              </button>
            </div>
          </form>

          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-[#57534E]">
              {visiblePosts.length} house note{visiblePosts.length === 1 ? '' : 's'}
            </p>
            <select
              value={postFilter}
              onChange={(e) => setPostFilter(e.target.value as 'all' | PropertyCode)}
              className="h-8 px-2.5 rounded-lg border border-[#D9D6D2] text-xs bg-white"
            >
              <option value="all">All houses</option>
              {ALL_PROPERTIES.map((p) => (
                <option key={p.code} value={p.code}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          {visiblePosts.length === 0 ? (
            <div className="py-10 text-center rounded-2xl bg-[#F6F5F1] border border-[#EFEEEA] p-6 space-y-1">
              <p className="text-sm font-semibold text-[#111111]">No notes here yet.</p>
              <p className="text-xs text-[#57534E]">
                Be the first to share a study meetup, ride share, or house tip.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {visiblePosts.map((post) => {
                const prop = ALL_PROPERTIES.find((p) => p.code === post.propertyCode);
                const topicLabel = POST_TOPICS.find((t) => t.id === post.topic)?.label || post.topic;
                return (
                  <div
                    key={post.id}
                    className="rounded-2xl border border-[#111111]/10 bg-white p-4 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <strong className="text-[#111111]">{post.authorName}</strong>
                        <span className="px-2 py-0.5 rounded-full bg-[#E9FFED] text-[#077b80] text-[10px] font-bold">
                          {topicLabel}
                        </span>
                        <span className="text-[#57534E] inline-flex items-center gap-1">
                          <MapPin className="w-3 h-3" />
                          {prop?.name || post.propertyCode}
                        </span>
                      </div>
                      {post.userId === user.uid && (
                        <button
                          type="button"
                          disabled={busyId === post.id}
                          onClick={() => handleDeletePost(post)}
                          className="text-[#57534E] hover:text-[#bb1e07] p-1 cursor-pointer"
                          aria-label="Delete note"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                    <p className="text-sm text-[#3F3C39] leading-relaxed whitespace-pre-wrap">
                      {post.body}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* RESIDENT DIRECTORY */}
      {subTab === 'directory' && (
        <div className="space-y-4">
          <div className="rounded-2xl bg-[#E9FFED] border border-[#0aa3a9]/20 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-xs font-bold text-[#111111]">
                {myProfile ? 'You are listed in the directory' : 'Introduce yourself to housemates'}
              </p>
              <p className="text-[11px] text-[#3F3C39] mt-0.5">
                Opt-in only. Your email and phone number are never shown publicly.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setShowProfileForm((v) => !v)}
                className="px-4 py-2 rounded-full bg-[#111111] text-white text-xs font-bold cursor-pointer"
              >
                {showProfileForm ? 'Close form' : myProfile ? 'Edit my card' : 'Add my card'}
              </button>
              {myProfile && (
                <button
                  type="button"
                  disabled={busyId === 'remove-profile'}
                  onClick={handleRemoveProfile}
                  className="px-3 py-2 rounded-full border border-[#bb1e07]/40 text-[#bb1e07] text-xs font-semibold cursor-pointer"
                >
                  Hide
                </button>
              )}
            </div>
          </div>

          {showProfileForm && (
            <form
              onSubmit={handleSaveProfile}
              className="rounded-2xl border border-[#D9D6D2] bg-[#FAF9F6] p-4 space-y-3"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  maxLength={80}
                  value={profName}
                  onChange={(e) => setProfName(e.target.value)}
                  placeholder="First name or nickname"
                  className="h-10 px-3 rounded-lg border border-[#D9D6D2] bg-white text-xs"
                />
                <input
                  type="text"
                  required
                  maxLength={60}
                  value={profCraft}
                  onChange={(e) => setProfCraft(e.target.value)}
                  placeholder="What do you study or do? (e.g. Designer, Civil Eng)"
                  className="h-10 px-3 rounded-lg border border-[#D9D6D2] bg-white text-xs"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <select
                  value={profProperty}
                  onChange={(e) => setProfProperty(e.target.value as PropertyCode)}
                  className="h-10 px-3 rounded-lg border border-[#D9D6D2] bg-white text-xs"
                >
                  {ALL_PROPERTIES.map((p) => (
                    <option key={p.code} value={p.code}>
                      Home house: {p.name}
                    </option>
                  ))}
                </select>
                <select
                  value={profLooking}
                  onChange={(e) => setProfLooking(e.target.value as LookingForTag)}
                  className="h-10 px-3 rounded-lg border border-[#D9D6D2] bg-white text-xs"
                >
                  {LOOKING_FOR_OPTIONS.map((o) => (
                    <option key={o.id} value={o.id}>
                      Open to: {o.label}
                    </option>
                  ))}
                </select>
              </div>
              <textarea
                rows={2}
                maxLength={280}
                value={profBio}
                onChange={(e) => setProfBio(e.target.value)}
                placeholder="Short hello (optional) — hobbies, favorite foods, or what you're working on."
                className="w-full px-3 py-2 rounded-lg border border-[#D9D6D2] bg-white text-xs resize-y"
              />
              <button
                type="submit"
                disabled={busyId === 'save-profile'}
                className="px-5 py-2 rounded-full bg-[#bb1e07] hover:bg-[#941705] text-white text-xs font-bold cursor-pointer disabled:opacity-50"
              >
                {busyId === 'save-profile' ? 'Saving...' : 'Save directory card'}
              </button>
            </form>
          )}

          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-[#57534E]">
              {visibleProfiles.length} member{visibleProfiles.length === 1 ? '' : 's'}
            </p>
            <select
              value={dirFilter}
              onChange={(e) => setDirFilter(e.target.value as 'all' | PropertyCode)}
              className="h-8 px-2.5 rounded-lg border border-[#D9D6D2] text-xs bg-white"
            >
              <option value="all">All houses</option>
              {ALL_PROPERTIES.map((p) => (
                <option key={p.code} value={p.code}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          {visibleProfiles.length === 0 ? (
            <div className="py-10 text-center rounded-2xl bg-[#F6F5F1] border border-[#EFEEEA] p-6">
              <p className="text-sm font-semibold text-[#111111]">No directory cards yet.</p>
              <p className="text-xs text-[#57534E] mt-1">
                Add yours above so fellow residents can say hello when you arrive.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {visibleProfiles.map((prof) => {
                const lookingLabel =
                  LOOKING_FOR_OPTIONS.find((o) => o.id === prof.lookingFor)?.label || prof.lookingFor;
                return (
                  <div
                    key={prof.id}
                    className="rounded-2xl border border-[#111111]/10 bg-white p-4 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-8 h-8 rounded-full bg-[#111111] text-[#B7FFBF] text-xs font-bold flex items-center justify-center shrink-0">
                          {prof.displayName.charAt(0).toUpperCase()}
                        </span>
                        <div className="min-w-0">
                          <p className="font-display text-sm font-bold text-[#111111] truncate">
                            {prof.displayName}
                          </p>
                          <p className="text-[11px] text-[#57534E] truncate">{prof.craft}</p>
                        </div>
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-[#F6F5F1] text-[10px] font-semibold text-[#3F3C39] shrink-0">
                        {prof.homeCity}
                      </span>
                    </div>
                    {prof.bio && (
                      <p className="text-xs text-[#57534E] leading-relaxed">{prof.bio}</p>
                    )}
                    <p className="text-[10px] font-semibold text-[#077b80]">
                      Open to: {lookingLabel}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* HELP-OUT SHIFTS */}
      {subTab === 'shifts' && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-[#E9FFED] border border-[#0aa3a9]/20 p-4">
              <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#077b80]">
                Verified Hours
              </p>
              <p className="font-display text-2xl font-extrabold text-[#111111] tabular-nums mt-0.5">
                {completedHours} hrs
              </p>
              <p className="text-[11px] text-[#3F3C39] mt-0.5">
                ≈ ${(completedHours * 2).toFixed(0)} credit toward rent &amp; savings
              </p>
            </div>
            <div className="rounded-2xl bg-[#F6F5F1] border border-[#EFEEEA] p-4">
              <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#57534E]">
                Upcoming Scheduled
              </p>
              <p className="font-display text-2xl font-extrabold text-[#111111] tabular-nums mt-0.5">
                {scheduledHours} hrs
              </p>
              <p className="text-[11px] text-[#57534E] mt-0.5">
                Confirmed by your house lead after each shift
              </p>
            </div>
          </div>

          <form
            onSubmit={handleCreateShift}
            className="rounded-2xl border border-[#D9D6D2] bg-[#FAF9F6] p-4 space-y-3"
          >
            <p className="text-xs font-bold text-[#111111]">Sign up for a help-out shift</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <select
                value={shiftProperty}
                onChange={(e) => setShiftProperty(e.target.value as PropertyCode)}
                className="h-10 px-3 rounded-lg border border-[#D9D6D2] bg-white text-xs"
              >
                {ALL_PROPERTIES.map((p) => (
                  <option key={p.code} value={p.code}>
                    {p.name} ({p.city})
                  </option>
                ))}
              </select>
              <select
                value={shiftRole}
                onChange={(e) => setShiftRole(e.target.value as WorkShiftRole)}
                className="h-10 px-3 rounded-lg border border-[#D9D6D2] bg-white text-xs"
              >
                {SHIFT_ROLES.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.label} — {r.reward}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="date"
                required
                value={shiftDate}
                onChange={(e) => setShiftDate(e.target.value)}
                className="h-10 px-3 rounded-lg border border-[#D9D6D2] bg-white text-xs tabular-nums"
              />
              <select
                value={shiftHours}
                onChange={(e) => setShiftHours(Number(e.target.value))}
                className="h-10 px-3 rounded-lg border border-[#D9D6D2] bg-white text-xs"
              >
                {[1, 2, 3, 4, 5, 6, 7, 8].map((h) => (
                  <option key={h} value={h}>
                    {h} hour{h > 1 ? 's' : ''} (~${h * 2} value)
                  </option>
                ))}
              </select>
            </div>
            <input
              type="text"
              maxLength={240}
              value={shiftNotes}
              onChange={(e) => setShiftNotes(e.target.value)}
              placeholder="Preferred time or notes (optional)"
              className="w-full h-10 px-3 rounded-lg border border-[#D9D6D2] bg-white text-xs"
            />
            <button
              type="submit"
              disabled={busyId === 'new-shift'}
              className="px-5 py-2 rounded-full bg-[#111111] hover:bg-[#bb1e07] text-white text-xs font-bold cursor-pointer disabled:opacity-50"
            >
              {busyId === 'new-shift' ? 'Saving...' : 'Reserve shift'}
            </button>
          </form>

          {shifts.length === 0 ? (
            <div className="py-8 text-center rounded-2xl bg-[#F6F5F1] border border-[#EFEEEA] p-6">
              <p className="text-sm font-semibold text-[#111111]">No shifts logged yet.</p>
              <p className="text-xs text-[#57534E] mt-1">
                Pick a small shift above to lower rent, earn free nights, and meet your neighbors.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {shifts.map((s) => {
                const roleLabel = SHIFT_ROLES.find((r) => r.id === s.role)?.label || s.role;
                return (
                  <div
                    key={s.id}
                    className="rounded-2xl border border-[#111111]/10 bg-white p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-0.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <strong className="font-display text-sm text-[#111111]">{roleLabel}</strong>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            s.status === 'completed'
                              ? 'bg-[#E9FFED] text-[#077b80]'
                              : s.status === 'cancelled'
                              ? 'bg-[#bb1e07]/10 text-[#bb1e07]'
                              : 'bg-[#FFF000]/35 text-[#111111]'
                          }`}
                        >
                          {s.status}
                        </span>
                      </div>
                      <p className="text-xs text-[#57534E] tabular-nums">
                        {s.propertyName} · {s.shiftDate} · {s.hours} hr{s.hours > 1 ? 's' : ''}
                      </p>
                      {s.notes && <p className="text-xs text-[#57534E]">{s.notes}</p>}
                    </div>
                    {s.status === 'scheduled' && (
                      <button
                        type="button"
                        disabled={busyId === s.id}
                        onClick={() => handleCancelShift(s)}
                        className="self-start sm:self-center px-3 py-1.5 rounded-full border border-[#bb1e07]/40 text-[#bb1e07] text-xs font-semibold hover:bg-[#bb1e07] hover:text-white cursor-pointer"
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
