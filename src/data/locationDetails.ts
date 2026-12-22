import type { Property } from '../types';
import { STUDENT_LIFE_GALLERY, AMENITIES } from './properties';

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
  impactStats: Array<{ value: string; label: string; highlight?: boolean; iconName: 'building' | 'home' | 'shield' | 'bed' }>;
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

export const COPENHAGEN_SOUTH_DETAIL: LocationDetailContent = {
  code: 'CPH3',
  heroTitle: 'Student housing in Copenhagen South',
  subtitlePill: 'Walking distances to several Unis',
  urgencyBanner: 'LAST ROOMS AVAILABLE FROM JANUARY | BOOK NOW',
  phone: '+45 72109005',
  email: 'copenhagensouth@xior.eu',
  officeHours: [
    'Monday – Thursday: 09:00 – 12:00 | 14:00 – 17:00',
    'Friday: 09:00 – 12:00 | 14:00 – 16:00',
    'Closed weekends and public holidays.',
  ],
  mapEmbedQuery: 'Birketinget 6, 2300 København, Denmark',
  mapLinkUrl: 'https://www.google.com/maps/search/?api=1&query=Birketinget+6,+2300+København,+Denmark',
  mapLat: 55.6579,
  mapLon: 12.596,
  heroGallery: [
    { url: `${IMG_BASE}/2023/11/South-Campus_commonarea-7-Large.jpeg`, alt: 'Students relaxing in Basecamp Copenhagen South common lounge' },
    { url: `${IMG_BASE}/2023/10/IMG_20231002_200029-1.jpg`, alt: 'Private blue kitchenette inside Copenhagen South studio' },
    { url: `${IMG_BASE}/2023/11/South-Campus_commonkitchen-1-Large.jpeg`, alt: 'Shared designer kitchen and dining counter' },
    { url: `${IMG_BASE}/2022/06/South-campus-single-room-2.jpg`, alt: 'Sunlit furnished single room with cozy bedding' },
    { url: `${IMG_BASE}/2024/07/South-Campus_reception-1-Large.jpeg`, alt: 'Evening study and reception lounge at Copenhagen South' },
  ],
  sharedSpacePreviewUrl: `${IMG_BASE}/2023/11/South-Campus_commonarea-7-Large.jpeg`,
  sharedSpaceTourUrl: 'https://my.matterport.com/show/?m=6u6WKnWHf6B',
  sharedSpaceTitle: 'Explore the shared spaces at Copenhagen South',
  sharedSpaceCopy: [
    'Basecamp is about more than just student accommodation. It’s also about our amazing shared spaces for work, rest and play which are a huge part of making our incredibly welcoming international community.',
    'Looking for 360 tours of the rooms too? Scroll down to our rooms and click on the ‘view in 360’ button.',
  ],
  rooms: [
    {
      id: 'cph3-single',
      name: 'Single',
      monthlyPrice: 7895,
      sizeLabel: '26 m² BBR',
      bedLabel: '90cm Bed',
      badges: [
        { text: 'February sold out!', tone: 'red' },
        { text: 'Few rooms left from JANUARY', tone: 'green' },
      ],
      description:
        'These apartments are equipped with everything you need to feel at home, including a single bed, a workspace, plenty of storage and an ensuite bathroom and private kitchen equipped with a fridge, sink and hob. You’ll have full access to all our shared facilities, including WiFi, co-working spaces, gym, laundry, cinema, postboxes and chill-out zones.',
      photos: [
        `${IMG_BASE}/2022/06/South-campus-single-room.jpg`,
        `${IMG_BASE}/2022/06/South-campus-single-room-2.jpg`,
        `${IMG_BASE}/2023/10/IMG_20231002_200029-1.jpg`,
      ],
      floorPlanUrl: `${IMG_BASE}/2023/06/South-Campus-Single-01.png`,
      tour360Url: 'https://my.matterport.com/show/?m=5742oocDXz2',
      amenities: [
        '26 m² BBR',
        '90cm Bed',
        'Kitchenette',
        'WiFi',
        'Fully furnished',
        'Private bathroom',
        'Eligible for Student Grant & Housing Subsidy',
        'All amenities included',
      ],
      available: true,
    },
    {
      id: 'cph3-studio',
      name: 'Studio',
      monthlyPrice: 9195,
      sizeLabel: '32 m² BBR',
      bedLabel: '120cm Bed',
      badges: [{ text: 'Few rooms left from JANUARY', tone: 'green' }],
      description:
        'Our Studio apartment gives you extra room to breathe with a wider 120cm bed, generous desk workspace, private ensuite bathroom, and a fully equipped blue kitchenette with fridge, sink and induction hob.',
      photos: [
        `${IMG_BASE}/2022/06/South-campus-studio.jpg`,
        `${IMG_BASE}/2022/06/South-campus-studio-23.jpg`,
        `${IMG_BASE}/2026/03/South-Campus-studio-1-1.jpg`,
      ],
      floorPlanUrl: `${IMG_BASE}/2023/06/South-Campus-Studio-02.png`,
      tour360Url: 'https://my.matterport.com/show/?m=5aqWHKMxaCF',
      amenities: [
        '32 m² BBR',
        '120cm Bed',
        'Kitchenette',
        'WiFi',
        'Fully furnished',
        'Private bathroom',
        'Eligible for Student Grant & Housing Subsidy',
        'All amenities included',
      ],
      available: true,
    },
    {
      id: 'cph3-mezz',
      name: 'Studio Mezzanine',
      monthlyPrice: 9495,
      sizeLabel: '38 m² BBR',
      bedLabel: '140cm Mezzanine Bed',
      badges: [{ text: 'Popular layout', tone: 'green' }],
      description:
        'Elevated living with a lofted 140cm double bed above your living and study zone, creating distinct sleeping and daytime spaces alongside a private bathroom and full kitchenette.',
      photos: [
        `${IMG_BASE}/2022/06/south-campus-studio-mezzanine.jpg`,
        `${IMG_BASE}/2022/06/south-campus-studio-mezzanine-2.jpg`,
        `${IMG_BASE}/2023/04/South-Campus-single-bathroom-scaled.jpeg`,
      ],
      floorPlanUrl: `${IMG_BASE}/2023/06/South-Campus-Studio-Mezzanine-B.png`,
      tour360Url: 'https://my.matterport.com/show/?m=7JFh78X3VV5',
      amenities: [
        '38 m² BBR',
        '140cm Bed',
        'Kitchenette',
        'WiFi',
        'Fully furnished',
        'Private bathroom',
        'Eligible for Student Grant & Housing Subsidy',
        'All amenities included',
      ],
      available: true,
    },
    {
      id: 'cph3-mezz-l',
      name: 'Studio L Mezzanine',
      monthlyPrice: 9695,
      sizeLabel: '38 m² BBR',
      bedLabel: '140cm Mezzanine Bed',
      description:
        'Enhanced mezzanine layout offering expanded ceiling height, bright windows, dedicated lounge nook, elevated 140cm double bed, private bathroom, and full kitchenette.',
      photos: [
        `${IMG_BASE}/2022/06/mezzanie-large-1-1.jpg`,
        `${IMG_BASE}/2022/06/mezzanie-large-1-2.jpg`,
        `${IMG_BASE}/2023/10/IMG_20231002_200029-1.jpg`,
      ],
      floorPlanUrl: `${IMG_BASE}/2023/06/South-Campus-Studio-Mezzanine-3B.png`,
      tour360Url: 'https://my.matterport.com/show/?m=DuGmex9xBMy',
      amenities: [
        '38 m² BBR',
        '140cm Bed',
        'Kitchenette',
        'WiFi',
        'Fully furnished',
        'Private bathroom',
        'Eligible for Student Grant & Housing Subsidy',
        'All amenities included',
      ],
      available: true,
    },
    {
      id: 'cph3-xl',
      name: 'Studio XL',
      monthlyPrice: 11595,
      sizeLabel: '39 m² BBR',
      bedLabel: '140cm Double Bed',
      description:
        'Our most spacious residence in Copenhagen South — ideal for couples or students who love extra room to relax, study, and cook with a 140cm double bed and private bathroom.',
      photos: [
        `${IMG_BASE}/2022/06/studio-top-4.jpg`,
        `${IMG_BASE}/2026/03/South-Campus-studiotop-3.jpg`,
        `${IMG_BASE}/2023/04/South-Campus-single-bathroom-scaled.jpeg`,
      ],
      floorPlanUrl: `${IMG_BASE}/2023/06/South-Campus-Studio-XL.png`,
      tour360Url: 'https://my.matterport.com/show/?m=m2rVPc2WTnK',
      amenities: [
        '39 m² BBR',
        '140cm Bed',
        'Kitchenette',
        'WiFi',
        'Fully furnished',
        'Private bathroom',
        'Eligible for Student Grant & Housing Subsidy',
        'All amenities included',
      ],
      available: true,
    },
  ],
  features: [
    { id: 'private-rooms', title: 'Private rooms with bathroom', subtitle: 'Fully furnished rooms with plenty of storage', imageUrl: `${IMG_BASE}/2022/06/South-campus-single-room-2.jpg`, iconName: 'Bath' },
    { id: 'central', title: 'Located in the central Copenhagen', subtitle: 'Within walking distance of universities', imageUrl: `${IMG_BASE}/2023/08/Exterior-BASECAMP-Student-Accommodation-South-Campus.jpg-copy-1536x919.jpg`, iconName: 'MapPin' },
    { id: 'security', title: '24/7 security', subtitle: 'Keeping you and your belongings safe', imageUrl: `${IMG_BASE}/2024/07/South-Campus_reception-1-Large.jpeg`, iconName: 'ShieldCheck' },
    { id: 'laundry', title: '24/7 laundry facilities', subtitle: 'Prices include detergent and fabric softener', imageUrl: `${IMG_BASE}/2023/08/Laundry-Folding-Station-BASECAMP-Student-Accommodation-South-Campus.jpg-copy.jpg`, iconName: 'WashingMachine' },
    { id: 'kitchenette', title: 'Private kitchenette in all rooms', subtitle: 'fridge, sink and hob', imageUrl: `${IMG_BASE}/2023/10/IMG_20231002_200029-1.jpg`, iconName: 'Utensils' },
    { id: 'workspaces', title: 'Work spaces', subtitle: 'flexible, co-working solutions', imageUrl: `${IMG_BASE}/2023/09/Meeting-Rooms-BASECAMP-Student-Accommodation-South-Campus.jpg-copy.jpg`, iconName: 'BookOpen' },
    { id: 'shared-spaces', title: 'Shared spaces', subtitle: 'kitchens, work spaces, chill out areas', imageUrl: `${IMG_BASE}/2023/08/Game-Zones-BASECAMP-Student-Accommodation-South-Campus.jpg-copy-scaled.jpg`, iconName: 'Users' },
    { id: 'gym', title: '24/7 gym', subtitle: 'The latest and best equipment', imageUrl: `${IMG_BASE}/2025/04/05-gym.webp`, iconName: 'Dumbbell' },
    { id: 'events', title: 'Weekly social events', subtitle: 'Organised by our in house team', imageUrl: `${IMG_BASE}/2024/06/events.jpg`, iconName: 'CalendarDays' },
    { id: 'cinema', title: 'Cinema', subtitle: 'watch films or game together', imageUrl: `${IMG_BASE}/2023/08/Cinema-BASECAMP-Student-Accommodation-South-Campus.jpg-copy.jpg`, iconName: 'Film' },
    { id: 'grant', title: 'Student Grant and Housing Subsidy', subtitle: 'Our rooms are eligible for student grant and housing subsidy', imageUrl: `${IMG_BASE}/2023/11/South-Campus_commonarea-7-Large.jpeg`, iconName: 'GraduationCap' },
    { id: 'wifi', title: 'Super fast WiFi', subtitle: 'included in your rent', imageUrl: `${IMG_BASE}/2023/11/South-Campus_commonkitchen-1-Large.jpeg`, iconName: 'Wifi' },
    { id: 'social', title: 'Social areas', subtitle: 'Foosball, table tennis event spaces and more', imageUrl: `${IMG_BASE}/2023/08/Cinema-BASECAMP-Student-Accommodation-South-Campus-2-copy.jpg`, iconName: 'Coffee' },
  ],
  impactQuote:
    '“This is the best accomodation ever. Staff are really nice and helpful. Great location and people. Highly recommend staying here!”',
  impactAuthor: 'Alexandra',
  impactImageUrl: `${IMG_BASE}/2025/10/CopSouth.jpg`,
  impactStats: [
    { value: '94%', label: 'of residents are happy with their stay', highlight: true, iconName: 'building' },
    { value: '81%', label: 'say the atmosphere makes them feel at home', iconName: 'home' },
    { value: '92%', label: 'of students say they feel safe living at Basecamp by Xior Copenhagen South', iconName: 'shield' },
    { value: '94%', label: 'are happy with the facilities provided at the property', iconName: 'bed' },
  ],
  dayInLifeTitle: 'A day in my life at Basecamp by Xior Copenhagen South Student Accommodation',
  dayInLifeImageUrl: `${IMG_BASE}/2025/02/Laurar-small.jpg`,
  dayInLifeQuote:
    'Living in Basecamp is like having a huge loving family! Whether I’m chilling in the basement or working in the common areas, there is always someone to chat to, and if you’re having a bad day, all you need to do is roam the house for a bit until you find a friend who makes you feel better. It’s the perfect place for getting to know not only Danish culture, but also many other cultures! Basecamp gave me a great community and memories that I will cherish for life!',
  dayInLifeGallery: STUDENT_LIFE_GALLERY,
  faqs: [
    {
      id: 'cs-1',
      question: 'What is the contract length?',
      answer:
        'Basecamp contracts are open, unlimited contracts that run for the duration of your education or unless terminated by either party (a 3-months notice period must be observed).',
    },
    {
      id: 'cs-2',
      question: 'What documents do I need?',
      answer:
        '1. A copy of your passport (or local ID card for EU nationals) and 2. A university acceptance letter or copy of the student card if you are already studying.',
    },
    {
      id: 'cs-3',
      question: 'When can I move in?',
      answer:
        'You may move in at any time during office hours after your contract start date. If you plan to arrive outside of office hours, please obtain confirmation from the managers. Detailed arrival information will also be provided one month before your tenancy begins.',
    },
    {
      id: 'cs-4',
      question: 'What do I have to bring?',
      answer:
        'You need to supply your bedding and towels, cooking utensils, crockery and cutlery. Our team can help you look for the best deals and offer advice on where to find everything you might need. You can buy a bed set through Basecamp — contact the managers for more information.',
    },
    {
      id: 'cs-5',
      question: 'What about noise?',
      answer:
        'All Basecampers are requested to be respectful of other Basecampers. Noise levels should be kept to a minimum during the hours posted at the property.',
    },
    {
      id: 'cs-6',
      question: 'What is the process for moving out?',
      answer:
        'The termination period for all Danish properties is the current month plus 3 months, and termination can only be initiated after the contract start date. Please submit your termination request online through your Basecamp profile under the “Termination” section. You will need to move out 14 days before the end of your tenancy.',
    },
  ],
  managersTitle: "Meet Copenhagen South's Managers",
  managersIntro:
    'Basecamp by Xior Managers are the on-site leaders for each of our student communities. Your Manager is available to answer questions about anything from booking to bedding.',
  managers: [
    {
      name: 'Leandro',
      role: 'Residence Manager',
      photoUrl: `${IMG_BASE}/2026/04/227317e1-b3b2-4187-8767-eaa9b5c1308d.jpg`,
      qa: [
        {
          question: 'What is one piece of advice you would give to a new resident at Basecamp?',
          answer:
            '“My favourite part of the property is our common areas. They are not just beautiful spaces, but places where everyone can relax, meet new people, study, and feel part of something bigger. For me, that is what makes our residence special: it is not only about having a place to stay, but about feeling at home while living independently. And I can tell you, a cold beer on the rooftop terrace after a good workout is unbeatable.”',
        },
        {
          question: 'What is one ‘do not miss’ place or activity that you would recommend near your property or in the city?',
          answer:
            '“My best advice is simple: be curious and do not be afraid to ask the residence team questions. Say yes to meeting people, join the events, use the shared spaces (are also yours), and give yourself the chance to build new friendships and routines. Student life goes by very fast, and we have designed this place to help you feel safe, welcomed, and part of a community from day one!”',
        },
      ],
    },
    {
      name: 'Meritxell',
      role: 'Community Coordinator',
      photoUrl: `${IMG_BASE}/2026/02/profile-picture-1-1.jpg`,
      qa: [
        {
          question: 'Why do you love Basecamp?',
          answer:
            '“This place is more than just a place to live, it’s a place where people from all over the world can connect, feel at home, and create unforgettable memories. I love the international atmosphere, the sense of community, and the opportunities to meet new people and experience different cultures. It’s amazing to be part of a place that makes a new city feel a little less unfamiliar.”',
        },
        {
          question: 'What is your favorite spot/amenity in the property and why?',
          answer:
            '“My favorite spot is the common areas, especially the social spaces where residents can hang out, meet new people, and spend time together. I love how they make it easy for residents to connect naturally and turn a building full of people into a real community.”',
        },
      ],
    },
  ],
  funTitle: 'How we have fun in our student accommodation in Copenhagen South',
  funPhotos: [
    `${IMG_BASE}/2024/06/events.jpg`,
    `${IMG_BASE}/2024/06/aae1be73-2fd3-45f8-bcec-35ef74fb8bee.png`,
  ],
  funItems: [
    {
      title: 'COMMUNITY CHOICE',
      body: 'Community Choice Events are unique gatherings where the event themes, activities, and schedules are decided by you, our vibrant student community. Whether it’s a workshop, a game night, a movie screening, or a guest speaker, the possibilities are endless and entirely up to your preferences.',
    },
    {
      title: 'FOOD CLUB',
      body: 'Discover the joy of culinary adventure and community at Basecamp by Xior’s Meal Clubs! Our vibrant gatherings offer a unique opportunity to savor delicious dishes, explore diverse cuisines, and connect with fellow food enthusiasts. Each event is a celebration of flavor, culture, and camaraderie, set against the backdrop of our welcoming venue.',
    },
    {
      title: 'PARTY',
      body: 'At Basecamp by Xior, we believe in the magic of celebration. Our parties are designed to create unforgettable memories, whether you’re looking for a lively night out, a cozy gathering with friends, or a themed extravaganza. From retro nights to futuristic fêtes, there’s always something new to experience.',
    },
  ],
  gettingAroundTitle: 'Getting around Copenhagen from our student housing',
  distances: [
    { label: 'walk to the nearest metro station', time: '10min.', iconName: 'train' },
    { label: 'walk to the nearest park', time: '06min.', iconName: 'trees' },
    { label: 'walk to the nearest restaurant', time: '3min.', iconName: 'utensils' },
    { label: 'bus to the IT University of Copenhagen', time: '10min.', iconName: 'bus' },
    { label: 'walk to the nearest grocery store', time: '07min.', iconName: 'shopping' },
    { label: 'metro to the nearest shopping mall', time: '16min.', iconName: 'bag' },
  ],
  favouriteThingsTitle: 'Our favourite things to do in Copenhagen',
  favouriteThings: [
    {
      number: '01',
      title: 'Copenhagen Zoo',
      description:
        'Copenhagen Zoo is without a doubt one of the most popular tourist attractions in the city, and for good reason. The 4,000 inhabitants of the enclosures are just a short drive or bus journey away from our Basecamp by Xior.',
      imageUrl: `${IMG_BASE}/2024/07/Captura-de-pantalla-2024-07-15-114129.png`,
    },
    {
      number: '02',
      title: 'SMK – National Gallery Of Denmark',
      description:
        'SMK is the largest art museum in Denmark, and within its walls are some impressive displays from local and global artists alike. Go take a look to explore paintings, sculptures and graphic art comprising a 26,000-strong collection.',
      imageUrl: `${IMG_BASE}/2024/07/Captura-de-pantalla-2024-07-15-114158.png`,
    },
    {
      number: '03',
      title: 'Bakken',
      description:
        'A day out at the world’s oldest amusement park should be on everyone’s list when in Copenhagen. Located within Par Force Hunting Landscape of Jægersborg Deer Park, explore the preserved history and an 82 year old wooden roller coaster.',
      imageUrl: `${IMG_BASE}/2024/07/Captura-de-pantalla-2024-07-15-114429.png`,
    },
    {
      number: '04',
      title: 'Tivoli Gardens',
      description:
        'Little known fact – Tivoli amusement park was what inspired Walt Disney World. A must-see whilst in Copenhagen, and just about a 20 minute walk from Basecamp by Xior Copenhagen South.',
      imageUrl: `${IMG_BASE}/2024/07/Captura-de-pantalla-2024-07-15-114445.png`,
    },
    {
      number: '05',
      title: 'Amalienborg Palace',
      description:
        'Home to the Danish royal family, these four identical classical palace facades were initially intended for noble families, but was bought by the royal family when Christiansborg palace burned down in 1794.',
      imageUrl: `${IMG_BASE}/2025/10/CopSouth.jpg`,
    },
  ],
};

const PROPERTY_COORDS: Record<string, { lat: number; lon: number; phone?: string; email?: string }> = {
  CPH2: { lat: 55.7868, lon: 12.4876, phone: '+45 72109004', email: 'lyngby@xior.eu' },
  CPH3: { lat: 55.6579, lon: 12.596, phone: '+45 72109005', email: 'copenhagensouth@xior.eu' },
  AAR: { lat: 56.1714, lon: 10.1892, phone: '+45 72109006', email: 'aarhus@xior.eu' },
  MAL: { lat: 55.5956, lon: 13.0005, phone: '+46 406688100', email: 'malmo@xior.eu' },
  WWEN: { lat: 52.2568, lon: 21.0011, phone: '+48 225884400', email: 'warsawwenedow@xior.eu' },
  WWOL: { lat: 52.2305, lon: 20.9469, phone: '+48 225884410', email: 'warsawwolska@xior.eu' },
  LDZ1: { lat: 51.7734, lon: 19.4718, phone: '+48 426115000', email: 'lodz@xior.eu' },
  LDZ2: { lat: 51.7478, lon: 19.4526, phone: '+48 426115010', email: 'rembielinskiego@xior.eu' },
  KAT: { lat: 50.2584, lon: 19.0275, phone: '+48 327001122', email: 'katowice@xior.eu' },
  KRK: { lat: 50.0686, lon: 19.9542, phone: '+48 123001144', email: 'krakow@xior.eu' },
  WRO: { lat: 51.1168, lon: 17.0436, phone: '+48 717001155', email: 'wroclaw@xior.eu' },
  PROT: { lat: 52.3906, lon: 13.0645, phone: '+49 331982290', email: 'potsdam@xior.eu' },
  LEI: { lat: 51.3189, lon: 12.3976, phone: '+49 341989940', email: 'leipzig@xior.eu' },
  DTM: { lat: 51.5136, lon: 7.4653, phone: '+49 231999880', email: 'dortmund@xior.eu' },
  PC: { lat: 51.7734, lon: 19.4718, phone: '+48 426115000', email: 'stay@xior.eu' },
  BRU: { lat: 52.3906, lon: 13.0645, phone: '+49 331982290', email: 'stay@xior.eu' },
};

export function getPropertyContact(property: Property): { phone: string; email: string } {
  const meta = PROPERTY_COORDS[property.code];
  return {
    phone: meta?.phone || '+45 72109005',
    email: meta?.email || `${property.code.toLowerCase()}@xior.eu`,
  };
}

export function getLocationDetail(property: Property): LocationDetailContent {
  if (property.code === 'CPH3') {
    return COPENHAGEN_SOUTH_DETAIL;
  }

  const coords = PROPERTY_COORDS[property.code] || { lat: 55.6761, lon: 12.5683 };
  const contact = getPropertyContact(property);

  return {
    code: property.code,
    heroTitle: property.isHotel
      ? `Stay at ${property.name}`
      : `Student housing in ${property.name}`,
    subtitlePill: property.distanceToUni,
    urgencyBanner: `ROOMS AVAILABLE AT ${property.name.toUpperCase()} | BOOK NOW`,
    phone: contact.phone,
    email: contact.email,
    officeHours: [
      'Monday – Thursday: 09:00 – 12:00 | 14:00 – 17:00',
      'Friday: 09:00 – 12:00 | 14:00 – 16:00',
      'Closed weekends and public holidays.',
    ],
    mapEmbedQuery: property.address,
    mapLinkUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(property.address)}`,
    mapLat: coords.lat,
    mapLon: coords.lon,
    heroGallery: [
      { url: property.imageUrl, alt: `${property.name} main view` },
      { url: `${IMG_BASE}/2025/04/03-kitchenette.webp`, alt: 'Furnished room kitchenette' },
      { url: `${IMG_BASE}/2025/04/10-social-areas.webp`, alt: 'Shared lounge and social area' },
      { url: `${IMG_BASE}/2025/04/11-study.webp`, alt: 'Co-working and study space' },
      { url: `${IMG_BASE}/2025/04/05-gym.webp`, alt: 'On-site fitness studio' },
    ],
    sharedSpacePreviewUrl: `${IMG_BASE}/2025/04/10-social-areas.webp`,
    sharedSpaceTitle: `Explore the shared spaces at ${property.name}`,
    sharedSpaceCopy: [
      property.tagline,
      'Enjoy high-speed WiFi, bright study zones, 24/7 gym access, cinema lounges, and a friendly international community right on your doorstep.',
    ],
    rooms: property.rooms.map((room, idx) => {
      const lowerName = room.name.toLowerCase();
      const bedLabel =
        lowerName.includes('studio accessible') || lowerName.includes('single')
          ? 'Single bed'
          : lowerName.includes('studio')
          ? 'Double bed'
          : room.maxGuests > 1
          ? 'Private bedroom'
          : 'Single bed';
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
        badges: room.soldOut
          ? [{ text: 'SOLD OUT!', tone: 'red' as const }]
          : !room.available
          ? [{ text: 'Waitlist open', tone: 'red' as const }]
          : room.originalMonthlyPrice
          ? [{ text: `Save ${Math.round(room.originalMonthlyPrice - room.monthlyPrice)} ${property.currency}`, tone: 'green' as const }]
          : idx === 0
          ? [{ text: 'Popular choice', tone: 'green' as const }]
          : undefined,
        description: room.description,
        photos: [
          property.imageUrl,
          `${IMG_BASE}/2025/04/02-bathroom.webp`,
          `${IMG_BASE}/2025/04/03-kitchenette.webp`,
        ],
        amenities: [
          room.sizeRangeLabel || `${room.sizeSqm} m²`,
          'WIFI',
          'Fully furnished',
          'Private bathroom',
          ...(property.isHotel ? [] : ['All inclusive rent']),
          'All amenities included',
        ],
        available: room.available,
      };
    }),
    features: AMENITIES.slice(0, 12).map((a) => ({
      id: a.id,
      title: a.title,
      subtitle: a.subtitle,
      imageUrl: a.imageUrl,
      iconName: a.iconName,
    })),
    impactQuote:
      '“Living at Basecamp has made moving to a new city effortless. Amazing community, friendly managers, and super modern facilities.”',
    impactAuthor: 'Resident',
    impactImageUrl: property.imageUrl,
    impactStats: [
      { value: '88%', label: 'average satisfaction across Basecamp residents', highlight: true, iconName: 'building' },
      { value: '82%', label: 'say the atmosphere makes them feel at home', iconName: 'home' },
      { value: '90%', label: `love the location of ${property.name}`, iconName: 'shield' },
      { value: '82%', label: 'feel safe living at Basecamp by Xior', iconName: 'bed' },
    ],
    dayInLifeTitle: `A day in my life at Basecamp by Xior ${property.name}`,
    dayInLifeImageUrl: `${IMG_BASE}/2024/07/Captura-de-pantalla-2024-07-18-155303.png`,
    dayInLifeQuote: COPENHAGEN_SOUTH_DETAIL.dayInLifeQuote,
    dayInLifeGallery: STUDENT_LIFE_GALLERY,
    faqs: COPENHAGEN_SOUTH_DETAIL.faqs,
    managersTitle: `Meet ${property.name}'s Managers`,
    managersIntro: COPENHAGEN_SOUTH_DETAIL.managersIntro,
    managers: COPENHAGEN_SOUTH_DETAIL.managers,
    funTitle: `How we have fun at ${property.name}`,
    funPhotos: COPENHAGEN_SOUTH_DETAIL.funPhotos,
    funItems: COPENHAGEN_SOUTH_DETAIL.funItems,
    gettingAroundTitle: `Getting around ${property.city} from our residence`,
    distances: [
      { label: 'nearest university campus', time: property.distanceToUni.split(' ')[0] + 'min.', iconName: 'bus' },
      { label: 'walk to the nearest park', time: '06min.', iconName: 'trees' },
      { label: 'walk to local cafés & dining', time: '04min.', iconName: 'utensils' },
      { label: 'walk to nearest transit stop', time: '05min.', iconName: 'train' },
      { label: 'walk to grocery store', time: '06min.', iconName: 'shopping' },
      { label: 'to city centre shopping', time: '14min.', iconName: 'bag' },
    ],
    favouriteThingsTitle: `Highlights in ${property.city}`,
    favouriteThings: COPENHAGEN_SOUTH_DETAIL.favouriteThings,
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

function currencyCodeLabel(currency: string): string {
  if (currency === '€') return 'EUR';
  if (currency === 'zł') return 'PLN';
  return currency;
}

export function getRoomBookingSlots(
  room: RoomDetailSpec,
  property: Property
): RoomBookingSlot[] {
  const unit = property.isHotel ? 'Nightly' : 'Monthly';
  const code = currencyCodeLabel(property.currency);
  const base = room.monthlyPrice;

  if (property.isHotel) {
    const hotelWindows = [
      { startIso: '2027-01-15', endIso: '2027-01-18', startLabel: '15 Jan 2027', endLabel: '18 Jan 2027', mult: 1 },
      { startIso: '2027-02-05', endIso: '2027-02-08', startLabel: '05 Feb 2027', endLabel: '08 Feb 2027', mult: 1.05 },
      { startIso: '2027-03-12', endIso: '2027-03-16', startLabel: '12 Mar 2027', endLabel: '16 Mar 2027', mult: 1.08 },
      { startIso: '2027-04-02', endIso: '2027-04-05', startLabel: '02 Apr 2027', endLabel: '05 Apr 2027', mult: 1.12 },
      { startIso: '2027-05-07', endIso: '2027-05-10', startLabel: '07 May 2027', endLabel: '10 May 2027', mult: 1.15 },
    ];
    return hotelWindows.map((w, i) => {
      const amount = Math.round(base * w.mult);
      return {
        id: `${room.id}-slot-${i}`,
        startIso: w.startIso,
        endIso: w.endIso,
        startLabel: w.startLabel,
        endLabel: w.endLabel,
        priceAmount: amount,
        priceLabel: `${amount}${code} ${unit}`,
      };
    });
  }

  const studentWindows = [
    { startIso: '2027-03-01', endIso: '2027-07-31', startLabel: '01 Mar 2027', endLabel: '31 Jul 2027', mult: 1.12 },
    { startIso: '2027-03-01', endIso: '2027-07-31', startLabel: '01 Mar 2027', endLabel: '31 Jul 2027', mult: 1.06 },
    { startIso: '2027-03-01', endIso: '2027-07-31', startLabel: '01 Mar 2027', endLabel: '31 Jul 2027', mult: 1.0 },
    { startIso: '2027-03-01', endIso: '2027-08-31', startLabel: '01 Mar 2027', endLabel: '31 Aug 2027', mult: 1.06 },
    { startIso: '2027-03-01', endIso: '2027-08-31', startLabel: '01 Mar 2027', endLabel: '31 Aug 2027', mult: 1.12 },
    { startIso: '2027-09-01', endIso: '2028-01-31', startLabel: '01 Sep 2027', endLabel: '31 Jan 2028', mult: 1.04 },
    { startIso: '2027-09-01', endIso: '2028-07-31', startLabel: '01 Sep 2027', endLabel: '31 Jul 2028', mult: 1.0 },
  ];

  return studentWindows.map((w, i) => {
    const amount = Math.round(base * w.mult);
    return {
      id: `${room.id}-slot-${i}`,
      startIso: w.startIso,
      endIso: w.endIso,
      startLabel: w.startLabel,
      endLabel: w.endLabel,
      priceAmount: amount,
      priceLabel: `${amount}${code} ${unit}`,
    };
  });
}

