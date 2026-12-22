import { MapPin, Users, Maximize2, X, Check, Clock } from 'lucide-react';
import { formatMoney } from '../data/properties';
import type { Property, RoomOption } from '../types';
import { ResilientImage } from './ResilientImage';

interface PropertyDetailModalProps {
  property: Property | null;
  onClose: () => void;
  onBookRoom: (property: Property, room: RoomOption, waitlistOnly: boolean) => void;
}

export function PropertyDetailModal({ property, onClose, onBookRoom }: PropertyDetailModalProps) {
  if (!property) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="property-modal-title"
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl border border-[#D9D6D2] max-w-3xl w-full max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative aspect-[21/9] w-full overflow-hidden">
          <ResilientImage
            src={property.imageUrl}
            alt={`Basecamp ${property.name}`}
            fallbackGradient={property.accentGradient}
            fallbackLabel={`${property.name} · ${property.code}`}
            className="w-full h-full object-cover"
          />
          <button
            type="button"
            aria-label="Close property details"
            onClick={onClose}
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/90 text-[#201F1F] hover:bg-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
          {property.isNew && (
            <span className="absolute bottom-4 left-6 px-3 py-1 rounded bg-[#B7FFBF] text-[#201F1F] text-xs font-bold uppercase tracking-wider">
              New Location
            </span>
          )}
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#077b80]">
                {property.country} &middot; {property.code}
              </p>
              <h2
                id="property-modal-title"
                className="font-display text-3xl font-bold text-[#201F1F] mt-1"
              >
                {property.name}
              </h2>
              <p className="mt-1.5 inline-flex items-center gap-1.5 text-sm text-[#57534E]">
                <MapPin className="w-4 h-4 text-[#bb1e07] shrink-0" />
                {property.address}
              </p>
            </div>
            <div className="sm:text-right shrink-0">
              <p className="text-xs text-[#57534E]">Capacity</p>
              <p className="font-display text-lg font-bold text-[#201F1F] tabular-nums">
                {property.totalRooms} rooms
              </p>
            </div>
          </div>

          <p className="text-sm sm:text-base text-[#3F3C39] leading-relaxed">
            {property.tagline}
          </p>

          <div className="flex flex-wrap gap-x-6 gap-y-2 py-3 border-y border-[#EFEEEA]">
            {property.highlights.map((h) => (
              <span key={h} className="inline-flex items-center gap-2 text-sm text-[#201F1F]">
                <Check className="w-4 h-4 text-[#077b80] shrink-0" />
                {h}
              </span>
            ))}
          </div>

          <div>
            <h3 className="font-display text-lg font-bold text-[#201F1F] mb-3">
              Room options
            </h3>
            <div className="space-y-3">
              {property.rooms.map((room) => (
                <div
                  key={room.id}
                  className="p-4 rounded-2xl border border-[#D9D6D2] bg-[#F6F5F1] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center gap-2.5">
                      <h4 className="font-display text-base font-bold text-[#201F1F]">
                        {room.name}
                      </h4>
                      {!room.available && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#941705]">
                          <Clock className="w-3 h-3" />
                          Waitlist only
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-[#57534E] mt-1">{room.description}</p>
                    <div className="mt-2 flex items-center gap-4 text-xs text-[#3F3C39] tabular-nums">
                      <span className="inline-flex items-center gap-1">
                        <Maximize2 className="w-3.5 h-3.5 text-[#57534E]" />
                        {room.sizeSqm} m²
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Users className="w-3.5 h-3.5 text-[#57534E]" />
                        Up to {room.maxGuests}
                      </span>
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                    <p className="font-display text-lg font-bold text-[#201F1F] tabular-nums">
                      {property.isHotel
                        ? `${formatMoney(room.nightlyPrice, property.currency)}/nt`
                        : `${formatMoney(room.monthlyPrice, property.currency)}/mo`}
                    </p>
                    <button
                      type="button"
                      onClick={() => onBookRoom(property, room, !room.available)}
                      className={`px-4 py-2 rounded-full text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                        room.available
                          ? 'bg-[#bb1e07] text-white hover:bg-[#941705]'
                          : 'bg-[#201F1F] text-white hover:bg-[#3F3C39]'
                      }`}
                    >
                      {room.available ? 'Book room' : 'Join waiting list'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
