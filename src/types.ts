import type { Timestamp } from 'firebase/firestore';

export type Corridor =
  | 'East Africa'
  | 'Gulf of Guinea'
  | 'Sahel'
  | 'Central Africa'
  | 'Southern Arc'
  | 'North Africa & Gateways';

export type Country = Corridor;
export type CountryFilter = 'All' | Corridor;
export type StayType = 'student' | 'hotel' | 'short-stay';
export type Currency = 'USD' | 'UGX' | 'KES' | 'RWF' | 'TZS' | 'NGN' | 'GHS' | 'XOF' | 'ZAR' | 'EGP' | 'AED' | 'GBP';
export type LanguageCode = 'en' | 'fr' | 'sw' | 'ar' | 'pt';
export type OutpostTier = 'Tier 1: Outpost' | 'Tier 2: Campus' | 'Tier 3: Flagship';

export type PropertyCode =
  | 'KLA' | 'KLA2' | 'ZNZ' | 'NBO' | 'KGL' | 'DAR'
  | 'LOS' | 'ACC' | 'ABJ' | 'DKR'
  | 'BKO' | 'OUA'
  | 'FIH'
  | 'CPT' | 'LUN'
  | 'CAI' | 'DXB' | 'LON';

export interface RoomOption {
  id: string;
  name: string;
  sizeSqm: number;
  sizeRangeLabel?: string;
  maxGuests: number;
  monthlyPrice: number;
  originalMonthlyPrice?: number;
  nightlyPrice: number;
  available: boolean;
  soldOut?: boolean;
  perPerson?: boolean;
  offerBanner?: string;
  localEquivalent?: string;
  description: string;
}

export interface Property {
  code: PropertyCode;
  name: string;
  city: string;
  countryName: string;
  country: Country;
  corridorLeg: string;
  corridorColor: string;
  tier: OutpostTier;
  hubsInLeg: number;
  localCurrencyNote: string;
  address: string;
  isNew?: boolean;
  isLaunchWedge?: boolean;
  isHotel?: boolean;
  supportsShortStay?: boolean;
  currency: Currency;
  startingMonthly?: number;
  startingDailyPass?: number;
  startingNightly?: number;
  imageUrl: string;
  accentGradient: string;
  tagline: string;
  distanceToUni: string;
  totalRooms: number;
  rooms: RoomOption[];
  highlights: string[];
}

export interface AmenityItem {
  id: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  iconName: string;
}

export interface BookingRecord {
  id: string;
  userId: string;
  bookingRef: string;
  propertyCode: PropertyCode;
  propertyName: string;
  country: Country;
  stayType: StayType;
  roomType: string;
  checkIn: string;
  checkOut: string;
  guests: number;
  promoCode?: string;
  discountAmount: number;
  totalPrice: number;
  currency: Currency;
  guestName: string;
  guestEmail: string;
  guestPhone?: string;
  notes?: string;
  status: 'confirmed' | 'pending' | 'cancelled';
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface WaitingListRecord {
  id: string;
  userId: string;
  propertyCode: PropertyCode;
  propertyName: string;
  country: Country;
  stayType: StayType;
  roomType: string;
  preferredMoveIn: string;
  guestName: string;
  guestEmail: string;
  guestPhone?: string;
  notes?: string;
  status: 'active' | 'notified' | 'withdrawn';
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface InquiryRecord {
  id: string;
  userId: string;
  name: string;
  email: string;
  topic: 'student-booking' | 'hotel-stay' | 'short-stay' | 'tours' | 'general';
  locationCode?: string;
  message: string;
  status: 'open' | 'resolved';
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export interface ReviewItem {
  id: string;
  userId?: string;
  authorName: string;
  locationCode: PropertyCode;
  locationName: string;
  rating: number;
  language: LanguageCode;
  stayPeriod: string;
  comment: string;
  isCommunity?: boolean;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface PromoCodeInfo {
  code: string;
  label: string;
  discountPercent: number;
  applicableTo: StayType[];
}

export interface FaqItem {
  id: string;
  category: 'Booking' | 'Living' | 'Payments' | 'Short Stay';
  question: string;
  answer: string;
}
