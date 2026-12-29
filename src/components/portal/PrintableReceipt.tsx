import { Printer, X, CheckCircle2 } from 'lucide-react';
import { formatMoney } from '../../data/properties';
import type { BookingRecord } from '../../types';

interface PrintableReceiptProps {
  mode: 'receipt' | 'statement';
  booking?: BookingRecord | null;
  bookings: BookingRecord[];
  memberName: string;
  memberEmail: string;
  onClose: () => void;
}

export function PrintableReceipt({
  mode,
  booking,
  bookings,
  memberName,
  memberEmail,
  onClose,
}: PrintableReceiptProps) {
  const issuedDate = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const activeBookings = bookings.filter((b) => b.status !== 'cancelled');
  const totalsByCurrency = activeBookings.reduce<Record<string, number>>((acc, b) => {
    acc[b.currency] = (acc[b.currency] || 0) + Number(b.totalPrice || 0);
    return acc;
  }, {});

  const handlePrint = () => {
    window.print();
  };

  return (
    <div
      className="fixed inset-0 z-[100] bg-black/50 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto print:static print:inset-auto print:bg-white print:p-0 print:block"
      role="dialog"
      aria-modal="true"
      aria-label={mode === 'receipt' ? 'Printable Booking Receipt' : 'Verified Rent-History Statement'}
    >
      <div
        id="ollur-printable-receipt"
        className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-[#111111]/10 overflow-hidden my-auto print:shadow-none print:border-0 print:rounded-none print:max-w-none"
      >
        {/* Top controls (hidden when printing) */}
        <div className="flex items-center justify-between gap-3 px-6 py-4 bg-[#F6F5F1] border-b border-[#111111]/10 print:hidden">
          <p className="text-xs font-bold text-[#111111]">
            {mode === 'receipt' ? 'Booking Receipt Preview' : 'Rent-History Statement Preview'}
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#111111] hover:bg-[#077b80] text-white text-xs font-bold cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              Print or Save PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-full hover:bg-black/10 text-[#111111] cursor-pointer"
              aria-label="Close preview"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Printable paper body */}
        <div className="p-6 sm:p-10 space-y-6 text-[#111111]">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#111111]/12 pb-5">
            <div>
              <span className="font-display text-3xl font-extrabold tracking-tight leading-none lowercase">
                ollur
              </span>
              <p className="text-xs text-[#57534E] mt-1">
                Global student houses &amp; builder stays
              </p>
            </div>
            <div className="text-left sm:text-right text-xs text-[#57534E]">
              <p className="font-bold uppercase tracking-wider text-[#111111]">
                {mode === 'receipt' ? 'Official Booking Receipt' : 'Stay & Rent History Statement'}
              </p>
              <p className="mt-0.5 tabular-nums">Issued: {issuedDate}</p>
              {mode === 'receipt' && booking && (
                <p className="font-semibold text-[#111111] tabular-nums mt-0.5">
                  Ref: {booking.bookingRef}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs bg-[#F6F5F1] rounded-2xl p-4 print:bg-gray-50">
            <div>
              <p className="uppercase tracking-wider text-[10px] font-bold text-[#57534E]">
                Member
              </p>
              <p className="font-bold text-sm text-[#111111] mt-0.5">{memberName}</p>
              <p className="text-[#57534E]">{memberEmail}</p>
            </div>
            {mode === 'receipt' && booking ? (
              <div>
                <p className="uppercase tracking-wider text-[10px] font-bold text-[#57534E]">
                  House &amp; Status
                </p>
                <p className="font-bold text-sm text-[#111111] mt-0.5">{booking.propertyName}</p>
                <p className="text-[#077b80] font-semibold inline-flex items-center gap-1 capitalize">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {booking.status} · Payment: {(booking.paymentStatus || 'pending_settlement').replace('_', ' ')}
                </p>
              </div>
            ) : (
              <div>
                <p className="uppercase tracking-wider text-[10px] font-bold text-[#57534E]">
                  Summary
                </p>
                <p className="font-bold text-sm text-[#111111] mt-0.5 tabular-nums">
                  {activeBookings.length} active or past stay{activeBookings.length === 1 ? '' : 's'}
                </p>
                <p className="text-[#57534E]">
                  Suitable for bank, sponsor, or employer documentation
                </p>
              </div>
            )}
          </div>

          {mode === 'receipt' && booking ? (
            <div className="space-y-4">
              <div className="divide-y divide-[#111111]/10 text-xs">
                <div className="py-2.5 flex justify-between gap-4">
                  <span className="text-[#57534E]">Room / Pass</span>
                  <span className="font-semibold text-right">{booking.roomType}</span>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <span className="text-[#57534E]">Check-in / Check-out</span>
                  <span className="font-semibold tabular-nums text-right">
                    {booking.checkIn} → {booking.checkOut}
                  </span>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <span className="text-[#57534E]">Guests</span>
                  <span className="font-semibold tabular-nums">{booking.guests}</span>
                </div>
                <div className="py-2.5 flex justify-between gap-4">
                  <span className="text-[#57534E]">Payment Method</span>
                  <span className="font-semibold uppercase">
                    {booking.paymentMethod || 'arrival'}
                  </span>
                </div>
                {booking.paymentRef && (
                  <div className="py-2.5 flex justify-between gap-4">
                    <span className="text-[#57534E]">Payment Reference</span>
                    <span className="font-mono font-semibold">{booking.paymentRef}</span>
                  </div>
                )}
                {booking.discountAmount > 0 && (
                  <div className="py-2.5 flex justify-between gap-4 text-[#077b80]">
                    <span>Promo Discount {booking.promoCode ? `(${booking.promoCode})` : ''}</span>
                    <span className="font-semibold tabular-nums">
                      -{formatMoney(booking.discountAmount, booking.currency)}
                    </span>
                  </div>
                )}
                <div className="pt-3.5 flex justify-between gap-4 text-base font-display font-extrabold">
                  <span>Total Amount</span>
                  <span className="tabular-nums">
                    {formatMoney(booking.totalPrice, booking.currency)}
                  </span>
                </div>
              </div>
              {booking.notes && (
                <p className="text-[11px] text-[#57534E] bg-[#F6F5F1] rounded-xl p-3">
                  <strong>Notes:</strong> {booking.notes}
                </p>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[#111111]/15 text-[10px] uppercase tracking-wider text-[#57534E]">
                      <th className="py-2 pr-3">Ref</th>
                      <th className="py-2 pr-3">House &amp; Room</th>
                      <th className="py-2 pr-3">Dates</th>
                      <th className="py-2 pr-3">Status</th>
                      <th className="py-2 text-right">Amount</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#111111]/8">
                    {bookings.map((b) => (
                      <tr key={b.id} className={b.status === 'cancelled' ? 'opacity-55' : ''}>
                        <td className="py-2.5 pr-3 font-mono text-[11px]">{b.bookingRef}</td>
                        <td className="py-2.5 pr-3">
                          <span className="font-semibold">{b.propertyName}</span>
                          <span className="block text-[11px] text-[#57534E]">{b.roomType}</span>
                        </td>
                        <td className="py-2.5 pr-3 tabular-nums text-[11px]">
                          {b.checkIn} → {b.checkOut}
                        </td>
                        <td className="py-2.5 pr-3 capitalize text-[11px]">{b.status}</td>
                        <td className="py-2.5 text-right font-semibold tabular-nums">
                          {formatMoney(b.totalPrice, b.currency)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="border-t border-[#111111]/12 pt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-bold text-[#57534E] uppercase tracking-wider">
                  Total Confirmed / Active
                </span>
                <div className="flex flex-wrap gap-3 font-display font-extrabold text-sm tabular-nums">
                  {Object.entries(totalsByCurrency).length === 0 ? (
                    <span>$0.00</span>
                  ) : (
                    Object.entries(totalsByCurrency).map(([curr, amt]) => (
                      <span key={curr}>{formatMoney(amt, curr as BookingRecord['currency'])}</span>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          <p className="text-[10px] text-[#57534E] pt-4 border-t border-[#111111]/8 leading-relaxed">
            This document summarizes reservation details recorded in your Ollur account as of {issuedDate}. Payment status marked &ldquo;pending settlement&rdquo; or &ldquo;pay on arrival&rdquo; is verified by the house lead upon receipt of funds.
          </p>
        </div>
      </div>
    </div>
  );
}
