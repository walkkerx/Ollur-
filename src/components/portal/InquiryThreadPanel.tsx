import { useEffect, useState } from 'react';
import {
  addDoc,
  collection,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
} from 'firebase/firestore';
import { Loader2, MessageSquare, Send } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../../firebase';
import type { InquiryMessageRecord } from '../../types';

interface InquiryThreadPanelProps {
  inquiryId: string;
  senderId: string;
  senderName: string;
  isAdmin?: boolean;
  defaultOpen?: boolean;
  closedNote?: boolean;
}

function formatTime(ts: InquiryMessageRecord['createdAt']): string {
  if (!ts) return 'Just now';
  try {
    return ts.toDate().toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return 'Sent';
  }
}

export function InquiryThreadPanel({
  inquiryId,
  senderId,
  senderName,
  isAdmin = false,
  defaultOpen = false,
  closedNote = false,
}: InquiryThreadPanelProps) {
  const [open, setOpen] = useState(defaultOpen);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [messages, setMessages] = useState<InquiryMessageRecord[]>([]);
  const [draft, setDraft] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open || loaded) return;
    let active = true;
    async function loadMessages() {
      setLoading(true);
      try {
        const snap = await getDocs(
          query(
            collection(db, 'inquiries', inquiryId, 'messages'),
            orderBy('createdAt', 'asc'),
            limit(50)
          )
        );
        if (!active) return;
        setMessages(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<InquiryMessageRecord, 'id'>),
          }))
        );
        setLoaded(true);
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, `inquiries/${inquiryId}/messages`);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadMessages();
    return () => {
      active = false;
    };
  }, [open, loaded, inquiryId]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed) return;
    if (trimmed.length > 1000) {
      setError('Replies must be 1,000 characters or fewer.');
      return;
    }
    setError('');
    setSending(true);
    const cleanName = senderName.trim().slice(0, 80);
    const safeName = cleanName.length >= 2 ? cleanName : isAdmin ? 'Ollur Team' : 'Member';
    const role: 'member' | 'admin' = isAdmin ? 'admin' : 'member';
    try {
      const ref = await addDoc(collection(db, 'inquiries', inquiryId, 'messages'), {
        senderId,
        senderName: safeName,
        senderRole: role,
        body: trimmed,
        createdAt: serverTimestamp(),
      });
      setMessages((prev) => [
        ...prev,
        {
          id: ref.id,
          senderId,
          senderName: safeName,
          senderRole: role,
          body: trimmed,
          createdAt: null,
        },
      ]);
      setDraft('');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `inquiries/${inquiryId}/messages`);
      setError('Could not send reply. Please confirm your email is verified and try again.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="pt-2 border-t border-[#111111]/8">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#077b80] hover:underline cursor-pointer"
      >
        <MessageSquare className="w-3.5 h-3.5" />
        {open
          ? 'Hide conversation'
          : messages.length > 0
          ? `View replies (${messages.length})`
          : isAdmin
          ? 'Reply to message'
          : 'Open replies'}
      </button>

      {open && (
        <div className="mt-3 space-y-2.5">
          {loading ? (
            <div className="flex items-center gap-2 text-xs text-[#57534E] py-2">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              Loading replies...
            </div>
          ) : messages.length === 0 ? (
            <p className="text-xs text-[#57534E] bg-[#F6F5F1] rounded-xl px-3 py-2">
              No replies yet. {isAdmin ? 'Write the first reply below.' : 'Our team will reply here.'}
            </p>
          ) : (
            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {messages.map((msg) => {
                const isTeam = msg.senderRole === 'admin';
                return (
                  <div
                    key={msg.id}
                    className={`rounded-xl px-3 py-2 text-xs border ${
                      isTeam
                        ? 'bg-[#E9FFED] border-[#B7E7C4] text-[#0B3B3E]'
                        : 'bg-[#F6F5F1] border-[#111111]/8 text-[#111111]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-0.5">
                      <span className="font-bold">
                        {msg.senderName}
                        {isTeam ? ' · Ollur team' : ''}
                      </span>
                      <span className="text-[10px] text-[#57534E] tabular-nums">
                        {formatTime(msg.createdAt)}
                      </span>
                    </div>
                    <p className="whitespace-pre-line leading-relaxed">{msg.body}</p>
                  </div>
                );
              })}
            </div>
          )}

          {closedNote && !isAdmin && (
            <p className="text-[11px] text-[#57534E]">
              This thread is marked resolved. Send a reply below if you still need help.
            </p>
          )}

          <form onSubmit={handleSend} className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              maxLength={1000}
              placeholder={isAdmin ? 'Write a reply to this member...' : 'Add a follow-up message...'}
              className="flex-1 rounded-xl border border-[#D9D6D2] bg-white px-3 py-2 text-xs text-[#111111] focus:outline-none focus:border-[#077b80]"
            />
            <button
              type="submit"
              disabled={sending || !draft.trim()}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#111111] hover:bg-[#077b80] disabled:opacity-50 text-white text-xs font-bold cursor-pointer shrink-0"
            >
              {sending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
              Send
            </button>
          </form>
          {error && <p className="text-[11px] text-[#bb1e07]">{error}</p>}
        </div>
      )}
    </div>
  );
}
