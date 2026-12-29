import { ArrowRight, Check, MapPin, Scale, X } from 'lucide-react';
import { useLocale } from '../contexts/LocaleContext';
import type { Property } from '../types';
import { ResilientImage } from './ResilientImage';

interface CompareDrawerProps {
  selected: Property[];
  modalOpen: boolean;
  onOpenModal: () => void;
  onCloseModal: () => void;
  onRemove: (code: Property['code']) => void;
  onClear: () => void;
  onSelectProperty: (property: Property) => void;
  onQuickBook: (property: Property) => void;
}

function getPrivateRoomPrice(prop: Property): number | null {
  const priv = prop.rooms.find(
    (r) =>
      r.name.toLowerCase().includes('private') ||
      r.name.toLowerCase().includes('en-suite') ||
      r.name.toLowerCase().includes('studio')
  );
  if (!priv) return null;
  return priv.monthlyPrice || priv.nightlyPrice || null;
}

export function CompareDrawer({
  selected,
  modalOpen,
  onOpenModal,
  onCloseModal,
  onRemove,
  onClear,
  onSelectProperty,
  onQuickBook,
}: CompareDrawerProps) {
  const { formatFromUsd } = useLocale();

  if (selected.length === 0) return null;

  return (
    <>
      {/* Floating bottom compare tray */}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-24px)] max-w-3xl rounded-2xl bg-[#111111] text-white shadow-2xl border border-white/10 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 min-w-0">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#B7FFBF] shrink-0">
            <Scale className="w-3.5 h-3.5" />
            Compare ({selected.length}/3)
          </span>
          {selected.map((prop) => (
            <span
              key={prop.code}
              className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-2.5 py-1 text-xs font-semibold"
            >
              {prop.name}
              <button
                type="button"
                onClick={() => onRemove(prop.code)}
                className="text-white/70 hover:text-white cursor-pointer"
                aria-label={`Remove ${prop.name} from compare`}
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onClear}
            className="px-3 py-1.5 rounded-full text-xs font-semibold text-white/75 hover:text-white cursor-pointer"
          >
            Clear
          </button>
          <button
            type="button"
            disabled={selected.length < 2}
            onClick={onOpenModal}
            className="px-4 py-1.5 rounded-full bg-[#B7FFBF] hover:bg-[#a0f5a9] disabled:opacity-45 text-[#111111] text-xs font-bold cursor-pointer"
          >
            {selected.length < 2 ? 'Pick 1 more' : 'Compare now'}
          </button>
        </div>
      </div>

      {/* Side-by-side comparison modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label="Compare houses side by side"
          onClick={onCloseModal}
        >
          <div
            className="w-full max-w-5xl bg-white rounded-3xl shadow-2xl border border-[#111111]/10 overflow-hidden my-auto max-h-[90vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 sm:px-6 py-4 bg-[#F6F5F1] border-b border-[#111111]/10 flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2">
                <Scale className="w-4 h-4 text-[#077b80]" />
                <h3 className="font-display text-lg font-extrabold text-[#111111]">
                  Side-by-side house comparison
                </h3>
              </div>
              <button
                type="button"
                onClick={onCloseModal}
                className="p-2 rounded-full hover:bg-black/10 text-[#111111] cursor-pointer"
                aria-label="Close comparison"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="overflow-x-auto overflow-y-auto p-5 sm:p-6">
              <table className="w-full min-w-[600px] border-collapse text-left text-xs">
                <thead>
                  <tr>
                    <th className="w-36 pb-4 pr-4 text-[10px] font-bold uppercase tracking-wider text-[#57534E] align-bottom">
                      Details
                    </th>
                    {selected.map((prop) => (
                      <th key={prop.code} className="pb-4 px-3 align-top min-w-[200px]">
                        <div className="space-y-2">
                          <div className="relative aspect-[16/10] rounded-xl overflow-hidden bg-[#EFEEEA]">
                            <ResilientImage
                              src={prop.imageUrl}
                              alt={prop.name}
                              className="w-full h-full object-cover"
                            />
                            <button
                              type="button"
                              onClick={() => onRemove(prop.code)}
                              className="absolute top-2 right-2 w-6 h-6 rounded-full bg-black/60 text-white flex items-center justify-center hover:bg-black cursor-pointer"
                              aria-label={`Remove ${prop.name}`}
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <div>
                            <p className="font-display text-base font-extrabold text-[#111111]">
                              {prop.name}
                            </p>
                            <p className="text-[11px] font-medium text-[#57534E]">
                              {prop.city}, {prop.countryName}
                            </p>
                          </div>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFEEEA]">
                  <tr>
                    <td className="py-3 pr-4 font-bold text-[#57534E]">Region</td>
                    {selected.map((prop) => (
                      <td key={prop.code} className="py-3 px-3 font-semibold text-[#111111]">
                        {prop.country}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-bold text-[#57534E]">Monthly Pod</td>
                    {selected.map((prop) => (
                      <td
                        key={prop.code}
                        className="py-3 px-3 font-display text-base font-extrabold text-[#111111] tabular-nums"
                      >
                        {formatFromUsd(prop.startingMonthly || 40)}/mo
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-bold text-[#57534E]">Day Pass</td>
                    {selected.map((prop) => (
                      <td
                        key={prop.code}
                        className="py-3 px-3 font-bold text-[#077b80] tabular-nums"
                      >
                        {formatFromUsd(prop.startingDailyPass || 2.5)}/day
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-bold text-[#57534E]">Private Room</td>
                    {selected.map((prop) => {
                      const price = getPrivateRoomPrice(prop);
                      return (
                        <td key={prop.code} className="py-3 px-3 font-semibold tabular-nums">
                          {price ? `${formatFromUsd(price)}/mo` : 'Shared / Day Pass focus'}
                        </td>
                      );
                    })}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-bold text-[#57534E]">House Size</td>
                    {selected.map((prop) => (
                      <td key={prop.code} className="py-3 px-3 tabular-nums">
                        {prop.totalRooms} rooms / beds
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-bold text-[#57534E]">Distance to Hub</td>
                    {selected.map((prop) => (
                      <td key={prop.code} className="py-3 px-3">
                        <span className="inline-flex items-start gap-1 text-[#3F3C39]">
                          <MapPin className="w-3.5 h-3.5 text-[#0aa3a9] shrink-0 mt-0.5" />
                          {prop.distanceToUni}
                        </span>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-bold text-[#57534E]">Local Currency</td>
                    {selected.map((prop) => (
                      <td key={prop.code} className="py-3 px-3 text-[#57534E]">
                        {prop.localCurrencyNote}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 pr-4 font-bold text-[#57534E] align-top">Highlights</td>
                    {selected.map((prop) => (
                      <td key={prop.code} className="py-3 px-3 align-top">
                        <ul className="space-y-1">
                          {prop.highlights.slice(0, 3).map((h) => (
                            <li key={h} className="flex items-start gap-1.5 text-[#3F3C39]">
                              <Check className="w-3.5 h-3.5 text-[#077b80] shrink-0 mt-0.5" />
                              <span>{h}</span>
                            </li>
                          ))}
                        </ul>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="pt-4 pr-4" />
                    {selected.map((prop) => (
                      <td key={prop.code} className="pt-4 px-3">
                        <div className="flex flex-col gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              onCloseModal();
                              onSelectProperty(prop);
                            }}
                            className="w-full py-2 rounded-full border border-[#111111]/20 hover:border-[#111111] text-[#111111] font-bold cursor-pointer"
                          >
                            Explore house
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onCloseModal();
                              onQuickBook(prop);
                            }}
                            className="w-full py-2 rounded-full bg-[#bb1e07] hover:bg-[#941705] text-white font-bold inline-flex items-center justify-center gap-1 cursor-pointer"
                          >
                            Book
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
