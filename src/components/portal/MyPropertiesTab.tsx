import { useEffect, useState } from 'react';
import { collection, getDocs, limit, orderBy, query, where } from 'firebase/firestore';
import { Building2, Loader2, MapPin, MessageSquare, Plus } from 'lucide-react';
import { db, handleFirestoreError, OperationType } from '../../firebase';
import type { PropertyListingRecord } from '../../types';

interface MyPropertiesTabProps {
  userId: string;
  onListProperty: () => void;
}

const STATUS_BADGES: Record<PropertyListingRecord['status'], string> = {
  submitted: 'bg-[#F6F5F1] text-[#111111]',
  reviewing: 'bg-[#E8F6F7] text-[#077b80]',
  approved: 'bg-[#E9FFED] text-[#077b80]',
  declined: 'bg-[#FFF0EC] text-[#bb1e07]',
};

export function MyPropertiesTab({ userId, onListProperty }: MyPropertiesTabProps) {
  const [loading, setLoading] = useState(true);
  const [listings, setListings] = useState<PropertyListingRecord[]>([]);

  useEffect(() => {
    let active = true;
    async function loadListings() {
      setLoading(true);
      try {
        const snap = await getDocs(
          query(
            collection(db, 'propertyListings'),
            where('userId', '==', userId),
            orderBy('createdAt', 'desc'),
            limit(25)
          )
        );
        if (!active) return;
        setListings(
          snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<PropertyListingRecord, 'id'>),
          }))
        );
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, 'propertyListings');
      } finally {
        if (active) setLoading(false);
      }
    }
    loadListings();
    return () => {
      active = false;
    };
  }, [userId]);

  if (loading) {
    return (
      <div className="py-12 flex items-center justify-center gap-2 text-sm text-[#57534E]">
        <Loader2 className="w-4 h-4 animate-spin" />
        Loading your properties...
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="rounded-2xl bg-[#F6F5F1] border border-[#111111]/8 p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="font-display text-lg font-extrabold text-[#111111]">
            My Properties
          </h3>
          <p className="text-xs text-[#57534E] mt-1 max-w-lg leading-relaxed">
            Track buildings you’ve submitted to host with Ollur, check estimated bed counts, and read review notes from our operations team.
          </p>
        </div>
        <button
          type="button"
          onClick={onListProperty}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#111111] hover:bg-[#077b80] text-white text-xs font-bold cursor-pointer shrink-0"
        >
          <Plus className="w-3.5 h-3.5" />
          List another property
        </button>
      </div>

      {listings.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#D9D6D2] bg-white p-10 text-center space-y-3">
          <div className="w-11 h-11 rounded-2xl bg-[#E9FFED] text-[#077b80] flex items-center justify-center mx-auto">
            <Building2 className="w-5 h-5" />
          </div>
          <p className="font-display text-base font-bold text-[#111111]">
            No properties submitted yet
          </p>
          <p className="text-xs text-[#57534E] max-w-sm mx-auto">
            Own a guesthouse, apartment block, or student residence? Share a few details and our team will review it right here.
          </p>
          <button
            type="button"
            onClick={onListProperty}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#B7FFBF] hover:bg-[#a0f5a9] text-[#111111] text-xs font-bold cursor-pointer"
          >
            Submit a property
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {listings.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl border border-[#111111]/10 bg-white p-5 space-y-2.5"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h4 className="font-display text-base font-bold text-[#111111]">
                    {item.city} · {item.propertyType}
                  </h4>
                  <p className="text-xs text-[#57534E] flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-0.5">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      {item.region}
                    </span>
                    <span>·</span>
                    <span className="tabular-nums font-semibold text-[#111111]">
                      ~{item.estimatedBeds} beds
                    </span>
                    <span>·</span>
                    <span>Contact: {item.ownerEmail}</span>
                  </p>
                </div>
                <span
                  className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                    STATUS_BADGES[item.status]
                  }`}
                >
                  {item.status}
                </span>
              </div>

              {item.notes && (
                <p className="text-xs text-[#57534E] leading-relaxed">
                  <strong className="text-[#111111]">Your notes:</strong> {item.notes}
                </p>
              )}

              {item.adminNote && (
                <div className="rounded-xl bg-[#E9FFED] border border-[#B7E7C4] px-3.5 py-2.5 text-xs text-[#0B3B3E]">
                  <p className="font-bold inline-flex items-center gap-1.5 mb-0.5">
                    <MessageSquare className="w-3.5 h-3.5" />
                    Note from Ollur review team
                  </p>
                  <p className="leading-relaxed">{item.adminNote}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
