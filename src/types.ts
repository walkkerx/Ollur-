import type { Timestamp } from 'firebase/firestore';

export type Country = 'Denmark' | 'Germany' | 'Poland' | 'Sweden';
export type CountryFilter = 'All' | Country;
export type StayType = 'student' | 'hotel' | 'short-stay';
export type Currency = 'EUR' | 'PLN' | 'DKK' | 'SEK';
export type LanguageCode = 'en' | 'pl' | 'de' | 'da' | 'es';

export type PropertyCode =
  | 'CPH2' | 'CPH3' | 'AAR' | 'MAL'
  | 'WWEN' | 'WWOL' | 'LDZ1' | 'LDZ2' | 'KAT' | 'KRK' | 'WRO'
  | 'PROT' | 'LEI' | 'DTM' | 'PC' | 'WRO-H';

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
  description: string;
}

export interface Property {
  code: PropertyCode;
  name: string;
  city: string;
  country: Country;
  address: string;
  isNew?: boolean;
  isHotel?: boolean;
  supportsShortStay?: boolean;
  currency: Currency;
  startingMonthly?: number;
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
