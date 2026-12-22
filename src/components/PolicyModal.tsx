import { X } from 'lucide-react';

interface PolicyModalProps {
  policy: 'privacy' | 'terms' | 'cookies' | null;
  onClose: () => void;
}

const CONTENT = {
  privacy: {
    title: 'Privacy Policy',
    body: [
      'Basecamp by Xior collects only the account and reservation information needed to manage your bookings, waiting list requests, and customer support inquiries.',
      'Your profile details, contact information, and bookings are stored privately under your authenticated account and are never exposed publicly. Public resident reviews store only your display name, chosen location, stay period, rating, and review text.',
      'You can withdraw waiting list requests, remove saved reviews, or contact our team at any time regarding data export or deletion requests.',
    ],
  },
  terms: {
    title: 'Terms & Conditions',
    body: [
      'Monthly student accommodation rates include room furnishings, private bathroom access, utilities, high-speed Wi-Fi, and shared resident spaces as outlined on each property page.',
      'Promo codes apply exclusively to eligible stay categories and are calculated before reservation confirmation. Cancelled reservations cannot be reopened without creating a new booking.',
      'All residents and hotel guests are expected to respect quiet hours, security guidelines, and shared community spaces.',
    ],
  },
  cookies: {
    title: 'Cookie Notice',
    body: [
      'This application uses essential storage solely to maintain your authentication session and ensure secure access to My Basecamp.',
      'We do not place third-party advertising trackers inside your resident portal or booking checkout flow.',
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
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-3xl border border-[#D9D6D2] max-w-lg w-full p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 id="policy-modal-title" className="font-display text-2xl font-bold text-[#201F1F]">
            {info.title}
          </h2>
          <button
            type="button"
            aria-label="Close policy dialog"
            onClick={onClose}
            className="p-2 rounded-full hover:bg-[#EFEEEA] cursor-pointer"
          >
            <X className="w-4 h-4" />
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
            className="px-5 py-2 rounded-full bg-[#201F1F] text-white text-sm font-semibold hover:bg-[#bb1e07] cursor-pointer"
          >
            Understood
          </button>
        </div>
      </div>
    </div>
  );
}
