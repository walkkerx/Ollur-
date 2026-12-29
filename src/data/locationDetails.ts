import type { Property } from '../types';
import { OLLUR_MEDIA } from './ollurMedia';
import { AMENITIES, STUDENT_LIFE_GALLERY } from './properties';
import { getLocationHistory, type LocationHistoryProfile } from './locationHistory';
import { getLocationCulture, type LocationCultureProfile } from './locationCulture';
import { LAUNCH_CITY_TEAMS } from './launchCityTeams';

export interface RoomDetailSpec {
  id: string;
  name: string;
  monthlyPrice: number;
  originalMonthlyPrice?: number;
  sizeLabel: string;
  bedLabel: string;
  perPerson?: boolean;
  offerBanner?: string;
  soldOut?: boolean;
  localEquivalent?: string;
  badges?: Array<{ text: string; tone: 'red' | 'green' }>;
  description: string;
  photos: string[];
  floorPlanUrl?: string;
  tour360Url?: string;
  amenities: string[];
  available: boolean;
}

export interface LocationManager {
  name: string;
  role: string;
  photoUrl?: string;
  avatarTone?: 'stone' | 'mint' | 'teal' | 'sand';
  qa: Array<{ question: string; answer: string }>;
}

export interface LocationFeatureCard {
  id: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  iconName: string;
}

export interface LocationDistance {
  label: string;
  time: string;
  iconName: 'train' | 'trees' | 'utensils' | 'bus' | 'shopping' | 'bag';
}

export interface LocationHighlightSpot {
  number: string;
  title: string;
  description: string;
  imageUrl: string;
}

export interface LocationDetailContent {
  code: string;
  heroTitle: string;
  subtitlePill: string;
  urgencyBanner: string;
  phone: string;
  email: string;
  officeHours: string[];
  mapEmbedQuery: string;
  mapLinkUrl: string;
  mapLat: number;
  mapLon: number;
  heroGallery: Array<{ url: string; alt: string }>;
  sharedSpacePreviewUrl: string;
  sharedSpaceTourUrl?: string;
  sharedSpaceTitle: string;
  sharedSpaceCopy: string[];
  rooms: RoomDetailSpec[];
  features: LocationFeatureCard[];
  impactQuote: string;
  impactAuthor: string;
  impactImageUrl: string;
  impactStats: Array<{
    value: string;
    label: string;
    highlight?: boolean;
    iconName: 'building' | 'home' | 'shield' | 'bed';
  }>;
  dayInLifeTitle: string;
  dayInLifeImageUrl: string;
  dayInLifeQuote: string;
  dayInLifeGallery: Array<{ title: string; imageUrl: string }>;
  faqs: Array<{ id: string; question: string; answer: string }>;
  managersTitle: string;
  managersIntro: string;
  managers: LocationManager[];
  funTitle: string;
  funPhotos: string[];
  funItems: Array<{ title: string; body: string }>;
  gettingAroundTitle: string;
  distances: LocationDistance[];
  favouriteThingsTitle: string;
  favouriteThings: LocationHighlightSpot[];
  history: LocationHistoryProfile;
  culture: LocationCultureProfile;
}

export const PROPERTY_COORDS: Record<string, { lat: number; lon: number; phone: string; email: string }> = {
  // East Africa
  KLA: { lat: 0.3346, lon: 32.5675, phone: '+256 393 240 110', email: 'kikoni@ollur.network' },
  KLA2: { lat: 0.3547, lon: 32.6152, phone: '+256 393 240 120', email: 'ntinda@ollur.network' },
  NBO: { lat: -1.2921, lon: 36.7852, phone: '+254 205 140 200', email: 'nairobi@ollur.network' },
  MBA: { lat: -4.0435, lon: 39.6682, phone: '+254 41 222 0190', email: 'mombasa@ollur.network' },
  KGL: { lat: -1.9441, lon: 30.0897, phone: '+250 788 120 300', email: 'kigali@ollur.network' },
  DAR: { lat: -6.758, lon: 39.281, phone: '+255 222 110 450', email: 'dar@ollur.network' },
  ZNZ: { lat: -6.1659, lon: 39.2026, phone: '+255 242 230 090', email: 'zanzibar@ollur.network' },
  // West & Central Africa
  LOS: { lat: 6.5095, lon: 3.3711, phone: '+234 1 700 8820', email: 'lagos@ollur.network' },
  ABV: { lat: 9.0765, lon: 7.4765, phone: '+234 9 700 4410', email: 'abuja@ollur.network' },
  ACC: { lat: 5.6358, lon: -0.1558, phone: '+233 302 990 140', email: 'accra@ollur.network' },
  ABJ: { lat: 5.36, lon: -3.99, phone: '+225 27 22 40 10', email: 'abidjan@ollur.network' },
  DKR: { lat: 14.6928, lon: -17.4567, phone: '+221 33 820 40 50', email: 'dakar@ollur.network' },
  FIH: { lat: -4.3036, lon: 15.3029, phone: '+243 81 000 4120', email: 'kinshasa@ollur.network' },
  // Southern Africa & Sahel
  CPT: { lat: -33.9271, lon: 18.4481, phone: '+27 21 400 8120', email: 'capetown@ollur.network' },
  JNB: { lat: -26.1929, lon: 28.0305, phone: '+27 11 400 7120', email: 'joburg@ollur.network' },
  LUN: { lat: -15.4089, lon: 28.3137, phone: '+260 211 250 180', email: 'lusaka@ollur.network' },
  BKO: { lat: 12.6392, lon: -8.0029, phone: '+223 20 22 11 40', email: 'bamako@ollur.network' },
  OUA: { lat: 12.3714, lon: -1.5197, phone: '+226 25 30 14 20', email: 'ouaga@ollur.network' },
  // North Africa & Middle East
  CAI: { lat: 29.9602, lon: 31.2569, phone: '+20 2 2380 4100', email: 'cairo@ollur.network' },
  CMN: { lat: 33.5951, lon: -7.6187, phone: '+212 522 400 810', email: 'casablanca@ollur.network' },
  DXB: { lat: 25.095, lon: 55.1561, phone: '+971 4 400 8810', email: 'dubai@ollur.network' },
  AMM: { lat: 31.9566, lon: 35.9106, phone: '+962 6 500 2210', email: 'amman@ollur.network' },
  // Hanseatic & Northern Europe
  HAM: { lat: 53.5413, lon: 9.9937, phone: '+49 40 500 9120', email: 'hamburg@ollur.network' },
  TLL: { lat: 59.4389, lon: 24.7281, phone: '+372 600 4120', email: 'tallinn@ollur.network' },
  RTM: { lat: 51.9082, lon: 4.4488, phone: '+31 10 800 3190', email: 'rotterdam@ollur.network' },
  LON: { lat: 51.5245, lon: -0.0786, phone: '+44 20 7946 0880', email: 'london@ollur.network' },
  // Mediterranean & Atlantic
  LIS: { lat: 38.7069, lon: -9.1449, phone: '+351 21 000 4120', email: 'lisbon@ollur.network' },
  OPO: { lat: 41.1419, lon: -8.6188, phone: '+351 22 000 3190', email: 'porto@ollur.network' },
  BCN: { lat: 41.4036, lon: 2.1997, phone: '+34 93 000 5120', email: 'barcelona@ollur.network' },
  // South Asia
  BLR: { lat: 12.9719, lon: 77.6412, phone: '+91 80 4000 8120', email: 'bengaluru@ollur.network' },
  BOM: { lat: 19.0596, lon: 72.8295, phone: '+91 22 4000 6120', email: 'mumbai@ollur.network' },
  CMB: { lat: 6.9147, lon: 79.8487, phone: '+94 11 200 4120', email: 'colombo@ollur.network' },
  // Southeast Asia
  SIN: { lat: 1.3008, lon: 103.8589, phone: '+65 6000 4120', email: 'singapore@ollur.network' },
  CGK: { lat: -6.2607, lon: 106.8135, phone: '+62 21 5000 4120', email: 'jakarta@ollur.network' },
  SGN: { lat: 10.7905, lon: 106.6975, phone: '+84 28 3000 4120', email: 'saigon@ollur.network' },
  BKK: { lat: 13.7796, lon: 100.5449, phone: '+66 2 000 4120', email: 'bangkok@ollur.network' },
  // East Asia
  TYO: { lat: 35.6674, lon: 139.6897, phone: '+81 3 5000 4120', email: 'tokyo@ollur.network' },
  SEL: { lat: 37.5446, lon: 127.056, phone: '+82 2 000 4120', email: 'seoul@ollur.network' },
  TPE: { lat: 25.0569, lon: 121.51, phone: '+886 2 0000 4120', email: 'taipei@ollur.network' },
  // Americas
  NYC: { lat: 40.7033, lon: -73.9881, phone: '+1 212 555 0194', email: 'nyc@ollur.network' },
  AUS: { lat: 30.2557, lon: -97.7219, phone: '+1 512 555 0148', email: 'austin@ollur.network' },
  MDE: { lat: 6.2106, lon: -75.5707, phone: '+57 604 000 4120', email: 'medellin@ollur.network' },
  GRU: { lat: -23.5632, lon: -46.6914, phone: '+55 11 0000 4120', email: 'saopaulo@ollur.network' },
};

export function getPropertyContact(property: Property): { phone: string; email: string } {
  const meta = PROPERTY_COORDS[property.code];
  return {
    phone: meta?.phone || '+256 393 240 110',
    email: meta?.email || 'hello@ollur.network',
  };
}

const DEFAULT_MANAGERS: LocationManager[] = [
  {
    name: 'Grace Nabirye',
    role: 'House Lead · On-site 24/7',
    avatarTone: 'mint',
    qa: [
      {
        question: 'When do house tours run?',
        answer: 'Tours run Monday to Saturday at 10am and 4pm. Just bring your ID or passport — we’ll show you the pods, work lounge, backup power system, and canteen.',
      },
      {
        question: 'What makes Ollur different from a hostel?',
        answer: 'One membership replaces separate rent, desk, data, and power bills. You also get a Passport Card that works as your tap-to-enter key across every city in the network.',
      },
    ],
  },
  {
    name: 'Arjun Patel',
    role: 'Community & Cohorts Fellow',
    avatarTone: 'teal',
    qa: [
      {
        question: 'What happens in the evenings?',
        answer: 'Accelerator demo days, coding study groups, founder dinners, and cross-city sprint preparation.',
      },
      {
        question: 'How do Stay Credits work?',
        answer: 'Every stay or Passport Card swipe earns 5% back in Months 1–3, 8% in Months 4–11, and 10% from Month 12+, redeemable across any Ollur house worldwide.',
      },
    ],
  },
];

const DEFAULT_FAQS = [
  {
    id: 'h-faq-1',
    question: 'Can I pay weekly or monthly in local currency?',
    answer: 'Yes — Builder Pods start from $12 a week and Day Passes from $2.50/day ($12/week), settled via MoMo, M-Pesa, UPI, Pix, bank transfer, or card.',
  },
  {
    id: 'h-faq-2',
    question: 'How much is the deposit?',
    answer: 'One month’s pod fee, refunded when you give 30 days’ notice. Zero 3–6 month upfront semester lock-ins.',
  },
  {
    id: 'h-faq-3',
    question: 'What if the power or internet goes down?',
    answer: 'Every Ollur house runs solar/inverter backup power paired with Starlink and/or dual fibre internet so you stay online 24/7.',
  },
  {
    id: 'h-faq-4',
    question: 'Do I need a smartphone for the door or payments?',
    answer: 'No. Your physical Ollur Passport Card combines a payment chip with a tap-to-enter room key — works even with a dead phone.',
  },
];

export function getLocationDetail(property: Property): LocationDetailContent {
  const coords = PROPERTY_COORDS[property.code] || PROPERTY_COORDS.KLA;
  const contact = getPropertyContact(property);
  const customTeam = LAUNCH_CITY_TEAMS[property.code];

  return {
    code: property.code,
    heroTitle: `${property.name} — ${property.country}`,
    subtitlePill: `${property.tier} · ${property.countryName}`,
    urgencyBanner: property.isLaunchWedge
      ? `NEXT INTAKE: 6 JANUARY 2026 | ${property.name.toUpperCase()} (${property.countryName.toUpperCase()})`
      : `ONE MEMBERSHIP · ${property.country.toUpperCase()} · ${property.hubsInLeg} HUBS IN REGION`,
    phone: contact.phone,
    email: contact.email,
    officeHours: [
      'Tours: Monday – Saturday, 10:00am and 4:00pm (bring ID).',
      'Work Lounge: Open 24/7 with backup power & high-speed fibre/Starlink.',
      'Quiet hours in pods: 22:00 – 06:00. House lead lives on site.',
    ],
    mapEmbedQuery: property.address,
    mapLinkUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(property.address)}`,
    mapLat: coords.lat,
    mapLon: coords.lon,
    heroGallery: [
      { url: property.imageUrl, alt: `${property.name} outpost main view` },
      { url: OLLUR_MEDIA.workLounge, alt: '24/7 work lounge with backup power' },
      { url: OLLUR_MEDIA.heroDining, alt: 'Shared dining hall and cohort lounge' },
      { url: OLLUR_MEDIA.canteenKitchen, alt: 'Canteen and shared kitchen' },
      { url: OLLUR_MEDIA.privateEnsuite, alt: 'Modern private en-suite room' },
    ],
    sharedSpacePreviewUrl: OLLUR_MEDIA.heroLounge,
    sharedSpaceTitle: customTeam?.sharedSpaceTitle || `A calm, well-run house for students and builders in ${property.city}`,
    sharedSpaceCopy: customTeam?.sharedSpaceCopy || [
      property.tagline,
      'One membership replaces separate rent, desk, data, and power bills. Solar/inverter backup keeps the lights and internet online through outages, while the kitchen serves fresh daily meals paid with one tap on your Passport Card.',
    ],
    rooms: property.rooms.map((room, idx) => {
      const lowerName = room.name.toLowerCase();
      const bedLabel = lowerName.includes('micro-pass')
        ? '24/7 lounge seat'
        : lowerName.includes('studio')
        ? 'Double bed'
        : lowerName.includes('en-suite')
        ? 'Private room'
        : 'Lockable pod';
      const photos =
        lowerName.includes('en-suite') || lowerName.includes('studio')
          ? [OLLUR_MEDIA.privateEnsuite, OLLUR_MEDIA.workLounge, OLLUR_MEDIA.canteenKitchen]
          : lowerName.includes('micro-pass')
          ? [OLLUR_MEDIA.workLounge, OLLUR_MEDIA.heroLounge, OLLUR_MEDIA.cityMakers]
          : [OLLUR_MEDIA.builderPod, OLLUR_MEDIA.workLounge, OLLUR_MEDIA.canteenKitchen];

      return {
        id: room.id,
        name: room.name,
        monthlyPrice: property.isHotel ? room.nightlyPrice : room.monthlyPrice,
        originalMonthlyPrice: property.isHotel ? undefined : room.originalMonthlyPrice,
        sizeLabel: room.sizeRangeLabel || `${room.sizeSqm} m²`,
        bedLabel,
        perPerson: room.perPerson,
        offerBanner: room.offerBanner,
        soldOut: room.soldOut,
        localEquivalent: room.localEquivalent,
        badges: room.soldOut
          ? [{ text: 'SOLD OUT!', tone: 'red' as const }]
          : idx === 0
          ? [{ text: 'Most members start here', tone: 'green' as const }]
          : room.originalMonthlyPrice
          ? [{ text: `Save $${room.originalMonthlyPrice - room.monthlyPrice}`, tone: 'green' as const }]
          : undefined,
        description: room.description,
        photos,
        amenities: [
          room.sizeRangeLabel || `${room.sizeSqm} m²`,
          'Backup power & climate',
          'Starlink or fibre internet',
          '24/7 work lounge desk',
          'Canteen & shared kitchen',
          'Passport Card NFC key',
        ],
        available: room.available,
      };
    }),
    features: AMENITIES.map((a) => ({
      id: a.id,
      title: a.title,
      subtitle: a.subtitle,
      imageUrl: a.imageUrl,
      iconName: a.iconName,
    })),
    impactQuote:
      customTeam?.impactQuote ||
      '“One card for the whole house — and every connected city across the network. Tap the door even with a dead phone, and earn 5–10% Stay Credits.”',
    impactAuthor: customTeam?.impactAuthor || 'Ollur Global Network',
    impactImageUrl: property.imageUrl,
    impactStats: [
      { value: '10', label: 'global regions connecting port cities, universities, and startup hubs', highlight: true, iconName: 'building' },
      { value: '5–10%', label: 'Stay Credits earned on every stay & Passport Card tap', iconName: 'home' },
      { value: '24/7', label: 'backup power, fast fibre/Starlink & on-site house lead', iconName: 'shield' },
      { value: '$2.50', label: 'starting day pass in launch cities', iconName: 'bed' },
    ],
    dayInLifeTitle: `A day at Ollur ${property.name}`,
    dayInLifeImageUrl: OLLUR_MEDIA.heroDining,
    dayInLifeQuote:
      customTeam?.dayInLifeQuote ||
      '06:30 Coffee and a shower — hot water, house coffee from $1.00 in launch cities.\n08:00 The work room fills — desks, power and fibre to study, build, and apply.\n13:00 Lunch with the house — bowls, rice and local plates, paid with one tap.\n18:00 Evening session — demo night, guest speaker or study group.\n22:00 Quiet hours — bedrooms are for sleeping; the work lounge stays open late.',
    dayInLifeGallery: STUDENT_LIFE_GALLERY,
    faqs: DEFAULT_FAQS,
    managersTitle: customTeam?.managersTitle || `House Leads at ${property.name}`,
    managersIntro:
      customTeam?.managersIntro ||
      'Every Ollur house is run by an on-site house lead and student fellows who keep the space welcoming, safe, and online 24/7.',
    managers: customTeam?.managers || DEFAULT_MANAGERS,
    funTitle: `You will not be the only builder in ${property.city}`,
    funPhotos: [OLLUR_MEDIA.communityDemo, OLLUR_MEDIA.heroCourtyard, OLLUR_MEDIA.cityMakers],
    funItems: [
      { title: 'Accelerator Demo Days', body: 'Hosted right inside the work lounge — bringing visiting founders, mentors, and peers to your doorstep.' },
      { title: 'Bootcamp Study Groups', body: 'Peer coding circles and exam prep run every evening with reliable high-speed internet.' },
      { title: 'Global Sprint Retreats', body: 'Every quarter, members across all 10 regions gather at coastal campuses like Zanzibar, Lisbon, and Bali.' },
    ],
    gettingAroundTitle: `Connected inside ${property.city} & ${property.country}`,
    distances: [
      { label: 'to nearest campus / tech hub', time: '05min.', iconName: 'bus' },
      { label: 'walk to local cafés & markets', time: '04min.', iconName: 'utensils' },
      { label: 'walk to transit / port link', time: '06min.', iconName: 'train' },
      { label: 'to green space & courtyard', time: '02min.', iconName: 'trees' },
      { label: 'to pharmacy & groceries', time: '05min.', iconName: 'shopping' },
      { label: 'outpost local rate note', time: property.localCurrencyNote.split(' ')[0], iconName: 'bag' },
    ],
    favouriteThingsTitle: `Inside ${property.country}`,
    favouriteThings: [
      {
        number: '01',
        title: `${property.tier} Configuration`,
        description: `${property.totalRooms} beds with zoned sleeping pods, private en-suites, work lounge seating, canteen, and 24/7 security.`,
        imageUrl: property.imageUrl,
      },
      {
        number: '02',
        title: 'Ollur Passport Card Access',
        description: 'Fund via MoMo, M-Pesa, UPI, Pix, bank transfer, or Apple Pay. Spend globally with zero friction and earn 5–10% Stay Credits.',
        imageUrl: OLLUR_MEDIA.passportNfc,
      },
      {
        number: '03',
        title: 'Portable Membership Worldwide',
        description: `Your membership and Stay Credits travel seamlessly between ${property.name} and every hub across all 10 global regions.`,
        imageUrl: OLLUR_MEDIA.campusExterior,
      },
    ],
    history: getLocationHistory(property),
    culture: getLocationCulture(property),
  };
}

export interface RoomBookingSlot {
  id: string;
  startIso: string;
  endIso: string;
  startLabel: string;
  endLabel: string;
  priceAmount: number;
  priceLabel: string;
}

export function getRoomBookingSlots(
  room: RoomDetailSpec,
  property: Property
): RoomBookingSlot[] {
  const isMicroPass = room.name.toLowerCase().includes('micro-pass');
  const isFlex = room.name.toLowerCase().includes('flex night');
  const unit = property.isHotel || isFlex ? 'Nightly' : isMicroPass ? 'Monthly Pass' : 'Monthly';
  const base = room.monthlyPrice;

  if (property.isHotel || isFlex) {
    const windows = [
      { startIso: '2026-01-06', endIso: '2026-01-09', startLabel: '06 Jan 2026', endLabel: '09 Jan 2026', mult: 1 },
      { startIso: '2026-01-16', endIso: '2026-01-19', startLabel: '16 Jan 2026', endLabel: '19 Jan 2026', mult: 1 },
      { startIso: '2026-02-06', endIso: '2026-02-10', startLabel: '06 Feb 2026', endLabel: '10 Feb 2026', mult: 1.05 },
      { startIso: '2026-03-06', endIso: '2026-03-13', startLabel: '06 Mar 2026', endLabel: '13 Mar 2026', mult: 1 },
      { startIso: '2026-04-03', endIso: '2026-04-06', startLabel: '03 Apr 2026', endLabel: '06 Apr 2026', mult: 1.08 },
    ];
    return windows.map((w, i) => {
      const amount = Math.round(base * w.mult * 100) / 100;
      return {
        id: `${room.id}-slot-${i}`,
        startIso: w.startIso,
        endIso: w.endIso,
        startLabel: w.startLabel,
        endLabel: w.endLabel,
        priceAmount: amount,
        priceLabel: `$${amount.toLocaleString('en-US')} USD ${unit}`,
      };
    });
  }

  const intakes = [
    { startIso: '2026-01-06', endIso: '2026-02-05', startLabel: '06 Jan 2026 (Next Intake)', endLabel: '05 Feb 2026', mult: 1 },
    { startIso: '2026-01-06', endIso: '2026-04-05', startLabel: '06 Jan 2026 (90-Day Sprint)', endLabel: '05 Apr 2026', mult: 1 },
    { startIso: '2026-01-06', endIso: '2026-07-05', startLabel: '06 Jan 2026 (6-Month Term)', endLabel: '05 Jul 2026', mult: 0.95 },
    { startIso: '2026-02-01', endIso: '2026-05-01', startLabel: '01 Feb 2026', endLabel: '01 May 2026', mult: 1 },
    { startIso: '2026-03-01', endIso: '2026-08-31', startLabel: '01 Mar 2026', endLabel: '31 Aug 2026', mult: 1 },
    { startIso: '2026-09-01', endIso: '2027-07-31', startLabel: '01 Sep 2026 (Annual)', endLabel: '31 Jul 2027', mult: 0.92 },
  ];

  return intakes.map((w, i) => {
    const amount = Math.max(10, Math.round(base * w.mult));
    return {
      id: `${room.id}-slot-${i}`,
      startIso: w.startIso,
      endIso: w.endIso,
      startLabel: w.startLabel,
      endLabel: w.endLabel,
      priceAmount: amount,
      priceLabel: `$${amount.toLocaleString('en-US')} USD ${unit}`,
    };
  });
}
