import type { Property } from '../types';
import { AMENITIES, STUDENT_LIFE_GALLERY } from './properties';

const IMG_BASE = 'https://www.basecampstudent.com/wp-content/uploads';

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
  photoUrl: string;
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
}

const PROPERTY_COORDS: Record<string, { lat: number; lon: number; phone: string; email: string }> = {
  KLA: { lat: 0.3346, lon: 32.5675, phone: '+256 393 240 110', email: 'kampala@ollur.network' },
  KLA2: { lat: 0.3547, lon: 32.6152, phone: '+256 393 240 120', email: 'ntinda@ollur.network' },
  ZNZ: { lat: -6.1659, lon: 39.2026, phone: '+255 242 230 090', email: 'zanzibar@ollur.network' },
  NBO: { lat: -1.2921, lon: 36.7852, phone: '+254 205 140 200', email: 'nairobi@ollur.network' },
  KGL: { lat: -1.9441, lon: 30.0897, phone: '+250 788 120 300', email: 'kigali@ollur.network' },
  DAR: { lat: -6.758, lon: 39.281, phone: '+255 222 110 450', email: 'dar@ollur.network' },
  LOS: { lat: 6.5095, lon: 3.3711, phone: '+234 1 700 8820', email: 'lagos@ollur.network' },
  ACC: { lat: 5.6358, lon: -0.1558, phone: '+233 302 990 140', email: 'accra@ollur.network' },
  ABJ: { lat: 5.36, lon: -3.99, phone: '+225 27 22 40 10', email: 'abidjan@ollur.network' },
  DKR: { lat: 14.6928, lon: -17.4567, phone: '+221 33 820 40 50', email: 'dakar@ollur.network' },
  BKO: { lat: 12.6392, lon: -8.0029, phone: '+223 20 22 11 40', email: 'bamako@ollur.network' },
  OUA: { lat: 12.3714, lon: -1.5197, phone: '+226 25 30 14 20', email: 'ouaga@ollur.network' },
  FIH: { lat: -4.3036, lon: 15.3029, phone: '+243 81 000 4120', email: 'kinshasa@ollur.network' },
  CPT: { lat: -33.9271, lon: 18.4481, phone: '+27 21 400 8120', email: 'capetown@ollur.network' },
  LUN: { lat: -15.4089, lon: 28.3137, phone: '+260 211 250 180', email: 'lusaka@ollur.network' },
  CAI: { lat: 29.9602, lon: 31.2569, phone: '+20 2 2380 4100', email: 'cairo@ollur.network' },
  DXB: { lat: 25.095, lon: 55.1561, phone: '+971 4 400 8810', email: 'dubai@ollur.network' },
  LON: { lat: 51.5245, lon: -0.0786, phone: '+44 20 7946 0880', email: 'london@ollur.network' },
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
    photoUrl: `${IMG_BASE}/2022/05/Assistant-Basecamp-Manager-KAROL-PERZ-1024x1024.jpg`,
    qa: [
      {
        question: 'When do house tours run?',
        answer: 'Tours run Monday to Saturday at 10am and 4pm. Just bring your ID or passport — we’ll show you the pods, work lounge, solar room, and canteen.',
      },
      {
        question: 'What makes Ollur different from a hostel?',
        answer: 'One membership replaces separate rent, desk, data, and power bills. You also get a Passport Card that works as your NFC key across every Route hub.',
      },
    ],
  },
  {
    name: 'Kwame Mensah',
    role: 'Community & Cohorts Fellow',
    photoUrl: `${IMG_BASE}/2023/09/Lounge-Spaces-BASECAMP-Student-Accommodation-Katowice2-1024x768.jpg`,
    qa: [
      {
        question: 'What happens in the evenings?',
        answer: 'Accelerator demo days, coding study groups, founder dinners, and quarterly Zanzibar sprint prep.',
      },
      {
        question: 'How do Stay Credits work?',
        answer: 'Every stay or Passport Card swipe earns 5% back in Months 1–3, 8% in Months 4–11, and 10% from Month 12+, redeemable across any Ollur hub.',
      },
    ],
  },
];

const DEFAULT_FAQS = [
  {
    id: 'h-faq-1',
    question: 'Can I pay weekly via MoMo or M-Pesa?',
    answer: 'Yes — Builder Pods start from $12 a week and Micro-passes from $3.20 a week, settled in local currency via MoMo, M-Pesa, bank transfer, or card.',
  },
  {
    id: 'h-faq-2',
    question: 'How much is the deposit?',
    answer: 'One month’s pod fee, refunded when you give 30 days’ notice. Zero 3–6 month upfront semester lock-ins.',
  },
  {
    id: 'h-faq-3',
    question: 'What if the power or internet goes down?',
    answer: 'Every Ollur outpost runs solar inverter backup power paired with Starlink and/or dual fibre so you stay online 24/7.',
  },
  {
    id: 'h-faq-4',
    question: 'Do I need a smartphone for the door or payments?',
    answer: 'No. Your physical Ollur Passport Card combines a Visa/Mastercard chip with an NFC room key — and USSD works for feature phones.',
  },
];

export function getLocationDetail(property: Property): LocationDetailContent {
  const coords = PROPERTY_COORDS[property.code] || PROPERTY_COORDS.KLA;
  const contact = getPropertyContact(property);

  return {
    code: property.code,
    heroTitle: `${property.name} — ${property.corridorLeg}`,
    subtitlePill: `${property.tier} · ${property.countryName}`,
    urgencyBanner: property.isLaunchWedge
      ? `NEXT INTAKE: 6 JANUARY 2026 | ${property.name.toUpperCase()} (${property.corridorLeg.toUpperCase()})`
      : `ONE MEMBERSHIP · ${property.corridorLeg.toUpperCase()} · ${property.hubsInLeg} HUBS IN CORRIDOR`,
    phone: contact.phone,
    email: contact.email,
    officeHours: [
      'Tours: Monday – Saturday, 10:00am and 4:00pm (bring ID).',
      'Work Lounge: Open 24/7 with solar backup & Starlink/fibre.',
      'Quiet hours in pods: 22:00 – 06:00. House lead lives on site.',
    ],
    mapEmbedQuery: property.address,
    mapLinkUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(property.address)}`,
    mapLat: coords.lat,
    mapLon: coords.lon,
    heroGallery: [
      { url: property.imageUrl, alt: `${property.name} outpost main view` },
      { url: `${IMG_BASE}/2025/04/11-study.webp`, alt: '24/7 work lounge with solar backup power' },
      { url: `${IMG_BASE}/2025/04/10-social-areas.webp`, alt: 'Shared lounge and cohort demo area' },
      { url: `${IMG_BASE}/2025/04/03-kitchenette.webp`, alt: 'Canteen and shared kitchen' },
      { url: `${IMG_BASE}/2025/04/02-bathroom.webp`, alt: 'Modern private en-suite bathroom' },
    ],
    sharedSpacePreviewUrl: `${IMG_BASE}/2025/04/10-social-areas.webp`,
    sharedSpaceTitle: `A normal house, rebuilt around builders in ${property.city}`,
    sharedSpaceCopy: [
      property.tagline,
      'One membership replaces separate rent, desk, data, and power bills. Solar backup keeps the lights and Starlink/fibre online through every outage, while the canteen serves fresh meals from $0.80 paid with one tap on your Passport Card.',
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
      const photos = lowerName.includes('en-suite') || lowerName.includes('studio')
        ? [`${IMG_BASE}/2025/04/02.webp`, `${IMG_BASE}/2025/04/02-bathroom.webp`, `${IMG_BASE}/2025/04/11-study.webp`]
        : lowerName.includes('micro-pass')
        ? [`${IMG_BASE}/2025/04/11-study.webp`, `${IMG_BASE}/2025/04/10-social-areas.webp`, `${IMG_BASE}/2025/04/01-wifi.webp`]
        : [property.imageUrl, `${IMG_BASE}/2025/04/11-study.webp`, `${IMG_BASE}/2025/04/03-kitchenette.webp`];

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
          'Solar backup power',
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
      '“One card for the whole campus — and everywhere the Route goes. Pay via MoMo or M-Pesa, tap the door even with a dead phone, and earn 5–10% Stay Credits.”',
    impactAuthor: 'Ollur Network · Master Concept v3',
    impactImageUrl: property.imageUrl,
    impactStats: [
      { value: '212', label: 'target hubs across 6 economic corridors & 39+ countries', highlight: true, iconName: 'building' },
      { value: '5–10%', label: 'Stay Credits earned on every stay & Passport Card swipe', iconName: 'home' },
      { value: '24/7', label: 'solar backup power, Starlink/fibre & on-site house lead', iconName: 'shield' },
      { value: '$0.80', label: 'starting daily Micro-Pass & canteen meals in emerging hubs', iconName: 'bed' },
    ],
    dayInLifeTitle: `A day at Ollur ${property.name}`,
    dayInLifeImageUrl: `${IMG_BASE}/2024/07/Captura-de-pantalla-2024-07-18-155303.png`,
    dayInLifeQuote:
      '06:30 Coffee and a shower — solar-heated water, canteen coffee from $0.80.\n08:00 The work lounge fills — desks, power and fibre to study, build, and apply.\n13:00 Lunch with the house — bowls, rice and local plates, paid with one tap.\n18:00 Cohort session — accelerator demo day, guest builder or study group.\n22:00 Quiet hours — pods are for sleeping; the lounge stays open for night owls.',
    dayInLifeGallery: STUDENT_LIFE_GALLERY,
    faqs: DEFAULT_FAQS,
    managersTitle: `House Leads at ${property.name}`,
    managersIntro:
      'Every Ollur outpost is anchored by an on-site house lead and work-trade student fellows who keep the space welcoming, safe, and running 24/7.',
    managers: DEFAULT_MANAGERS,
    funTitle: `You will not be the only builder in ${property.city}`,
    funPhotos: [
      `${IMG_BASE}/2026/02/1300159.jpg`,
      `${IMG_BASE}/2025/04/10-social-areas.webp`,
      `${IMG_BASE}/2025/04/04.webp`,
    ],
    funItems: [
      { title: 'Accelerator Demo Days', body: 'Hosted right inside the work lounge — bringing visiting founders, mentors, and investors to your doorstep.' },
      { title: 'Bootcamp Study Groups', body: 'Peer coding circles and exam prep run every evening with solar-backed fibre.' },
      { title: 'Zanzibar Sprint Retreats', body: 'Every quarter, members across all 6 corridors meet at the Zanzibar sprint campus.' },
    ],
    gettingAroundTitle: `Connected inside ${property.city} & ${property.corridorLeg}`,
    distances: [
      { label: 'to nearest campus / tech hub', time: '05min.', iconName: 'bus' },
      { label: 'walk to local cafés & markets', time: '04min.', iconName: 'utensils' },
      { label: 'walk to transit corridor', time: '06min.', iconName: 'train' },
      { label: 'to green space & courtyard', time: '02min.', iconName: 'trees' },
      { label: 'to pharmacy & groceries', time: '05min.', iconName: 'shopping' },
      { label: 'outpost local rate note', time: property.localCurrencyNote.split(' ')[0], iconName: 'bag' },
    ],
    favouriteThingsTitle: `Inside ${property.corridorLeg}`,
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
        description: 'Fund via MoMo, M-Pesa, bank transfer, or Apple Pay. Spend globally with 0% internal fee and earn 5–10% Stay Credits.',
        imageUrl: `${IMG_BASE}/2025/04/11-study.webp`,
      },
      {
        number: '03',
        title: 'Portable Membership Across 212 Hubs',
        description: `Your membership and Stay Credits travel seamlessly between ${property.name} and every hub across all 6 economic corridors.`,
        imageUrl: `${IMG_BASE}/2025/04/10-social-areas.webp`,
      },
    ],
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
