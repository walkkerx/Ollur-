import { X } from 'lucide-react';

interface PolicyModalProps {
  policy: 'privacy' | 'terms' | 'cookies' | null;
  onClose: () => void;
}

const CONTENT = {
  privacy: {
    title: 'Privacy Policy',
    body: [
      'Ollur Network collects only the account, booking, and tour inquiry information required to operate memberships, issue your Ollur Passport Card, and support your stay across our 10 global regions.',
      'Your reservations, waiting list requests, and contact messages are stored privately under your authenticated account. Public builder reviews display only your first/display name, hub location, stay period, rating, and review text.',
      'You may withdraw waiting list entries, delete your reviews, or request data export or deletion anytime by emailing hello@ollur.network.',
    ],
  },
  terms: {
    title: 'Terms & House Rules',
    body: [
      'Standard USD rate card applies across all regions, with local-currency equivalents settled at checkout via MoMo, M-Pesa, UPI, Pix, bank transfer, or Visa/Mastercard. Pods and Micro-passes can be paid weekly or monthly with no 3–6 month upfront rent.',
      'Security deposit equals one month’s pod fee and is refunded when you provide 30 days’ written notice to your house lead. Quiet hours run in pod wings from 10pm to 6am; guests leave the shared lounge by 10pm.',
      'Stay Credits (5% Months 1–3, 8% Months 4–11, 10% Month 12+) are a closed-loop loyalty ledger redeemable for beds, canteen meals, micro-passes, and Route travel. They are not a security, not a crypto token, and cannot be traded externally.',
    ],
  },
  cookies: {
    title: 'Cookie Notice',
    body: [
      'Ollur uses essential browser storage strictly to maintain your sign-in session and keep your My Ollur Passport dashboard, bookings, and Stay Credits synchronized.',
      'We do not place third-party advertising trackers inside the booking engine or resident portal.',
    ],
  },
};

export function PolicyModal({ policy, onClose }: PolicyModalProps) {
  if (!policy) return null;
  const info = CONTENT[policy];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="policy-modal-title"
      className="fixed inset-0 z-50 bg-[#111111]/70 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl border border-[#111111]/10 max-w-lg w-full p-6 sm:p-8 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 id="policy-modal-title" className="font-display text-2xl font-extrabold text-[#111111]">
            {info.title}
          </h2>
          <button
            type="button"
            aria-label="Close policy dialog"
            onClick={onClose}
            className="p-2 rounded-full hover:bg-[#F6F5F1] cursor-pointer"
          >
            <X className="w-4 h-4 text-[#111111]" />
          </button>
        </div>
        <div className="space-y-3 text-sm text-[#57534E] leading-relaxed">
          {info.body.map((paragraph, i) => (
            <p key={i}>{paragraph}</p>
          ))}
        </div>
        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-full bg-[#111111] text-white text-sm font-semibold hover:bg-[#bb1e07] transition-colors cursor-pointer"
          >
            Understood
          </button>
        </div>
      </div>
    </div>
  );
}
