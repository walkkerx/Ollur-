import type { CommunityEvent, EventCategory, Property } from '../types';
import { STUDENT_PROPERTIES } from './properties';
import { getLocationCulture } from './locationCulture';

export interface EventCategoryMeta {
  id: EventCategory;
  label: string;
  shortLabel: string;
  dotClass: string;
  badgeClass: string;
  chipClass: string;
}

export const EVENT_CATEGORIES: EventCategoryMeta[] = [
  {
    id: 'workshop',
    label: 'Workshops',
    shortLabel: 'Workshop',
    dotClass: 'bg-[#0aa3a9]',
    badgeClass: 'bg-[#0aa3a9]/12 text-[#077b80] border-[#0aa3a9]/25',
    chipClass: 'bg-[#0aa3a9]/12 text-[#077b80] hover:bg-[#0aa3a9]/20',
  },
  {
    id: 'hackathon',
    label: 'Hackathons',
    shortLabel: 'Hackathon',
    dotClass: 'bg-[#bb1e07]',
    badgeClass: 'bg-[#bb1e07]/10 text-[#941705] border-[#bb1e07]/20',
    chipClass: 'bg-[#bb1e07]/10 text-[#941705] hover:bg-[#bb1e07]/20',
  },
  {
    id: 'dinner',
    label: 'Social Dinners',
    shortLabel: 'Dinner',
    dotClass: 'bg-[#111111]',
    badgeClass: 'bg-[#B7FFBF]/70 text-[#111111] border-[#0aa3a9]/20',
    chipClass: 'bg-[#B7FFBF]/65 text-[#111111] hover:bg-[#B7FFBF]',
  },
  {
    id: 'field',
    label: 'Field & Culture',
    shortLabel: 'Field',
    dotClass: 'bg-[#655A2B]',
    badgeClass: 'bg-[#F6F5F1] text-[#3F3C39] border-[#D9D6D2]',
    chipClass: 'bg-[#EFEEEA] text-[#201F1F] hover:bg-[#E4E1DB]',
  },
];

export function getEventCategoryMeta(category: EventCategory): EventCategoryMeta {
  return EVENT_CATEGORIES.find((c) => c.id === category) || EVENT_CATEGORIES[0];
}

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function toIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function addDays(base: Date, days: number): Date {
  const copy = new Date(base.getFullYear(), base.getMonth(), base.getDate());
  copy.setDate(copy.getDate() + days);
  return copy;
}

function startOfToday(): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

const HOST_POOL = [
  { name: 'Amara Okafor', role: 'Community Steward' },
  { name: 'Kato Ssemwogerere', role: 'Lead Builder in Residence' },
  { name: 'Nadia Benali', role: 'Product Mentor' },
  { name: 'Tomasz Nowak', role: 'Systems Engineer' },
  { name: 'Meera Patel', role: 'House Host' },
  { name: 'Diego Morales', role: 'Cohort Coordinator' },
  { name: 'Wanjiku Mwangi', role: 'Energy & Lab Fellow' },
  { name: 'Hana Takahashi', role: 'Design Lead' },
];

interface EventTemplate {
  key: string;
  category: EventCategory;
  title: (city: string) => string;
  startTime: string;
  endTime: string;
  locationSpace: string;
  capacity: number;
  description: (city: string) => string;
  highlights: string[];
  preferredDayOffset: number;
}

const TEMPLATES: EventTemplate[] = [
  {
    key: 'ws-payments',
    category: 'workshop',
    title: (city) => `Payment APIs & Local Rails Lab — ${city}`,
    startTime: '17:30',
    endTime: '19:30',
    locationSpace: 'Solar Work Lounge',
    capacity: 28,
    description: (city) =>
      `Hands-on technical session comparing instant transfer rails, webhooks, and multi-currency settlement patterns for apps launching in ${city} and across borders.`,
    highlights: ['Live sandbox walkthrough', 'Peer code review', 'Starter repo shared'],
    preferredDayOffset: 2,
  },
  {
    key: 'dn-sunday-table',
    category: 'dinner',
    title: () => 'Sunday Long-Table Community Dinner',
    startTime: '19:00',
    endTime: '21:30',
    locationSpace: 'Main Canteen & Courtyard',
    capacity: 36,
    description: (city) =>
      `Family-style home-cooked dinner bringing together long-term residents, new arrivals, and visiting builders in ${city}. Bring a dish or simply pull up a chair.`,
    highlights: ['Vegetarian & halal options', 'New resident welcome', 'Zero agenda'],
    preferredDayOffset: 5,
  },
  {
    key: 'hk-civic-sprint',
    category: 'hackathon',
    title: (city) => `Weekend Ship-It Buildathon: ${city} Edition`,
    startTime: '09:30',
    endTime: '18:00',
    locationSpace: 'Maker Room & Rooftop Terrace',
    capacity: 42,
    description: (city) =>
      `Form a team of two to four and ship a working prototype tackling urban transit, clean power, or student productivity in ${city}. Demo prizes include canteen credits.`,
    highlights: ['Solar backup & fibre all day', 'Meals & coffee included', 'Live Sunday demos'],
    preferredDayOffset: 9,
  },
  {
    key: 'ws-solar-sizing',
    category: 'workshop',
    title: () => 'Solar Micro-Grid & Hardware Basics',
    startTime: '16:00',
    endTime: '18:00',
    locationSpace: 'Courtyard Inverter Shed',
    capacity: 20,
    description: () =>
      'Walk through real rooftop inverter loads, battery sizing math, and monitoring dashboards that keep the house running through grid outages.',
    highlights: ['Live roof tour', 'Sizing spreadsheet', 'Q&A with facilities lead'],
    preferredDayOffset: 12,
  },
  {
    key: 'dn-demo-supper',
    category: 'dinner',
    title: () => 'Thursday Demo & Supper Club',
    startTime: '18:30',
    endTime: '21:00',
    locationSpace: 'Living Lounge',
    capacity: 30,
    description: () =>
      'Three-minute lightning demos of unfinished side projects, research theses, and creative prototypes followed by warm supper and open feedback.',
    highlights: ['6 open demo slots', 'Candid peer critique', 'Supper served at 19:30'],
    preferredDayOffset: 15,
  },
  {
    key: 'fc-city-walk',
    category: 'field',
    title: (city) => `Morning Markets & Architecture Walk: ${city}`,
    startTime: '08:00',
    endTime: '11:00',
    locationSpace: 'Meet at Front Gate',
    capacity: 18,
    description: (city) =>
      `A relaxed Saturday walk led by long-time housemates exploring historic quarters, independent coffee roasters, and neighborhood workshops around ${city}.`,
    highlights: ['Coffee stop included', 'Local history notes', 'Good walking shoes'],
    preferredDayOffset: 19,
  },
  {
    key: 'ws-pitch-clinic',
    category: 'workshop',
    title: () => 'Founder Storytelling & Product Clinic',
    startTime: '18:00',
    endTime: '19:45',
    locationSpace: 'Quiet Study Room B',
    capacity: 18,
    description: () =>
      'Small-group workshop sharpening early customer interviews, crisp one-page memos, and practical go-to-market experiments with fellow residents.',
    highlights: ['Bring a draft deck', '1-on-1 feedback rounds', 'Alumni operator tips'],
    preferredDayOffset: 24,
  },
  {
    key: 'hk-ai-jam',
    category: 'hackathon',
    title: () => '24-Hour Applied AI & Open-Source Jam',
    startTime: '10:00',
    endTime: '17:30',
    locationSpace: 'Solar Work Lounge',
    capacity: 40,
    description: () =>
      'Build practical voice, translation, or study tools for everyday local needs using open-source models and clean web APIs.',
    highlights: ['Beginner-friendly teams', 'Mentor desk open all day', 'Community showcase'],
    preferredDayOffset: 28,
  },
  {
    key: 'dn-welcome-potluck',
    category: 'dinner',
    title: () => 'New Cohort Welcome Potluck & Rooftop Acoustic',
    startTime: '18:30',
    endTime: '22:00',
    locationSpace: 'Rooftop Terrace',
    capacity: 45,
    description: () =>
      'Celebrate incoming residents and visiting travelers switching over from sister cities. Live acoustic set, shared plates, and introductions.',
    highlights: ['Open mic sign-up', 'City-swap intros', 'Mocktails & chai'],
    preferredDayOffset: 33,
  },
  {
    key: 'ws-design-systems',
    category: 'workshop',
    title: () => 'Rapid Prototyping & Mobile-First UI Workshop',
    startTime: '17:00',
    endTime: '19:00',
    locationSpace: 'Maker Room',
    capacity: 24,
    description: () =>
      'Design resilient interfaces that stay crisp on low-bandwidth networks and mid-range phones without sacrificing warmth or clarity.',
    highlights: ['Figma-to-code sprint', 'Performance audit tips', 'Accessibility checklist'],
    preferredDayOffset: 38,
  },
  {
    key: 'fc-founders-circle',
    category: 'field',
    title: (city) => `${city} University & Lab Open Visit`,
    startTime: '14:00',
    endTime: '16:30',
    locationSpace: 'Meet at Front Gate',
    capacity: 22,
    description: (city) =>
      `Visit partner research labs, student clubs, and hardware makerspaces across ${city} to meet collaborators outside the house.`,
    highlights: ['Partner introductions', 'Transit coordinated', 'Optional dinner after'],
    preferredDayOffset: 43,
  },
  {
    key: 'hk-climate-sprint',
    category: 'hackathon',
    title: () => 'Clean Mobility & Waste-to-Value Mini-Hack',
    startTime: '09:30',
    endTime: '17:00',
    locationSpace: 'Main Courtyard & Lounge',
    capacity: 32,
    description: () =>
      'One-day sprint turning neighborhood energy, water, and recycling challenges into testable micro-pilots ready for community partners.',
    highlights: ['Local problem briefs', 'Rapid prototyping kits', 'Partner feedback panel'],
    preferredDayOffset: 49,
  },
];

const propertyEventsCache = new Map<string, { anchor: string; events: CommunityEvent[] }>();

export function getEventsForProperty(property: Property): CommunityEvent[] {
  const today = startOfToday();
  const anchor = toIsoDate(today);
  const cached = propertyEventsCache.get(property.code);
  if (cached && cached.anchor === anchor) {
    return cached.events;
  }

  const seed = hashSeed(property.code);
  const culture = getLocationCulture(property);
  const events: CommunityEvent[] = TEMPLATES.map((tpl, idx) => {
    const jitter = ((seed >> (idx % 16)) + idx * 3) % 4;
    const dayOffset = Math.max(1, tpl.preferredDayOffset + (idx === 0 ? seed % 2 : jitter - 1));
    const date = toIsoDate(addDays(today, dayOffset));
    const host = HOST_POOL[(seed + idx * 3) % HOST_POOL.length];
    const registeredRatio = 0.35 + (((seed + idx * 17) % 45) / 100);
    const baseRegistered = Math.min(
      tpl.capacity - 2,
      Math.max(4, Math.round(tpl.capacity * registeredRatio))
    );

    // Blend one bespoke house culture experience into the first dinner/field slots for authenticity
    let title = tpl.title(property.city);
    let description = tpl.description(property.city);
    if (idx === 4 && culture.experiences[0]) {
      title = culture.experiences[0].title;
      description = culture.experiences[0].description;
    } else if (idx === 5 && culture.experiences[3]) {
      title = culture.experiences[3].title;
      description = culture.experiences[3].description;
    }

    return {
      id: `${property.code.toLowerCase()}-${tpl.key}-${date.replace(/-/g, '')}`,
      propertyCode: property.code,
      propertyName: property.name,
      city: property.city,
      countryName: property.countryName,
      country: property.country,
      title,
      category: tpl.category,
      date,
      startTime: tpl.startTime,
      endTime: tpl.endTime,
      locationSpace: tpl.locationSpace,
      hostName: host.name,
      hostRole: host.role,
      capacity: tpl.capacity,
      baseRegistered,
      description,
      highlights: tpl.highlights,
    };
  });

  // Sort chronologically by date and startTime
  events.sort((a, b) =>
    a.date === b.date ? a.startTime.localeCompare(b.startTime) : a.date.localeCompare(b.date)
  );

  propertyEventsCache.set(property.code, { anchor, events });
  return events;
}

export function getUpcomingNetworkEvents(): CommunityEvent[] {
  // Include curated events from a diverse global cross-section of hubs so the portal calendar stays fast & rich
  const featuredCodes = [
    'KLA',
    'NBO',
    'KGL',
    'ZNZ',
    'LOS',
    'ACC',
    'CPT',
    'CAI',
    'DXB',
    'HAM',
    'LIS',
    'BLR',
    'SIN',
    'TYO',
    'NYC',
    'MDE',
  ];
  const pool = STUDENT_PROPERTIES.filter((p) => featuredCodes.includes(p.code));
  const combined: CommunityEvent[] = [];

  for (const property of pool) {
    const propEvents = getEventsForProperty(property);
    // Take 5 varied events per hub so network calendar has dense coverage without overwhelming lists
    const pickedIndices = [0, 1, 2, 4, 5, 7];
    for (const i of pickedIndices) {
      if (propEvents[i]) {
        combined.push(propEvents[i]);
      }
    }
  }

  combined.sort((a, b) =>
    a.date === b.date ? a.startTime.localeCompare(b.startTime) : a.date.localeCompare(b.date)
  );
  return combined;
}

export function formatEventDate(isoDate: string, options?: Intl.DateTimeFormatOptions): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString(
    'en-US',
    options || { weekday: 'short', month: 'short', day: 'numeric' }
  );
}

function escapeIcsText(value: string): string {
  return value
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');
}

function formatIcsDateTime(isoDate: string, timeHHMM: string): string {
  const compactDate = isoDate.replace(/-/g, '');
  const compactTime = timeHHMM.replace(/:/g, '').padEnd(4, '0');
  return `${compactDate}T${compactTime}00`;
}

export function downloadEventIcs(event: CommunityEvent): void {
  const dtStart = formatIcsDateTime(event.date, event.startTime);
  const dtEnd = formatIcsDateTime(event.date, event.endTime);
  const dtStamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+Z$/, 'Z');
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Ollur Network//Events Calendar//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${event.id}@ollur.network`,
    `DTSTAMP:${dtStamp}`,
    `DTSTART:${dtStart}`,
    `DTEND:${dtEnd}`,
    `SUMMARY:${escapeIcsText(event.title)}`,
    `LOCATION:${escapeIcsText(`${event.locationSpace}, ${event.propertyName}, ${event.city}`)}`,
    `DESCRIPTION:${escapeIcsText(`${event.description} Hosted by ${event.hostName} (${event.hostRole}).`)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${event.id}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
