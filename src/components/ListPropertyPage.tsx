import { useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  BedDouble,
  Building2,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ClipboardList,
  Globe,
  Hammer,
  Headphones,
  KeyRound,
  Layers,
  Loader2,
  Lock,
  MessageSquare,
  Minus,
  Receipt,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Store,
  TrendingUp,
  Users,
  Wallet,
  Wifi,
  Zap,
} from 'lucide-react';
import { OLLUR_MEDIA } from '../data/ollurMedia';
import { CORRIDOR_META } from '../data/properties';
import type { Country } from '../types';
import {
  db,
  generateDocId,
  handleFirestoreError,
  OperationType,
  signInWithGoogle,
} from '../firebase';
import { ResilientImage } from './ResilientImage';
import { Reveal } from './Reveal';

interface ListPropertyPageProps {
  user: User | null;
  onBackHome: () => void;
}

const BENEFITS = [
  {
    icon: TrendingUp,
    title: 'Steady Year-Round Income',
    copy: 'Fill every bed across shared pods, private rooms, day passes, and short stays instead of relying only on seasonal tourists.',
  },
  {
    icon: Zap,
    title: 'Simpler Operations',
    copy: 'OllurOS handles calendars, payouts, guest messages, and maintenance tasks so you earn steady income without running a daily front desk.',
  },
  {
    icon: Hammer,
    title: 'Resident Help-Out Program',
    copy: 'Trusted residents earn rent credits, free nights, and future-home savings by helping with upkeep and welcoming newcomers.',
  },
  {
    icon: Users,
    title: 'Welcoming House Members',
    copy: 'Host university students, bootcamp fellows, founders, and visiting teams through partner groups rather than unvetted drop-in traffic.',
  },
  {
    icon: Globe,
    title: 'Global Network Reach',
    copy: 'Featured across 10 regions with roaming members carrying one Ollur Passport Card.',
  },
  {
    icon: Layers,
    title: 'All-in-One Software Included',
    copy: 'Replace spreadsheets, separate booking tools, and scattered chat threads — included free with every partnership.',
  },
];

const CMS_FEATURES = [
  { icon: Globe, title: 'Channel Manager', copy: 'Sync open short-stay nights across Airbnb, Booking.com, VRBO, and direct Ollur bookings.' },
  { icon: Calendar, title: 'Shared Calendar', copy: 'Prevent double bookings across monthly rooms, day passes, and short stays.' },
  { icon: MessageSquare, title: 'One Shared Inbox', copy: 'Email, SMS, WhatsApp, and partner messages organized in one clean place.' },
  { icon: Headphones, title: 'Hands-On Setup', copy: 'Local onboarding leads set up floor plans, pricing, and smart door readers for you.' },
  { icon: TrendingUp, title: 'Smart Pricing', copy: 'Adjust room and night prices around university terms and local event weeks.' },
  { icon: Receipt, title: 'Monthly Payout Statements', copy: 'Clear daily and monthly 65/35 revenue-share statements with no manual spreadsheets.' },
  { icon: Wallet, title: 'Local & Global Payments', copy: 'Collect rent via MoMo, M-Pesa, bank transfer, UPI, Pix, or Visa/Mastercard automatically.' },
  { icon: BarChart3, title: 'Simple Reports', copy: 'Track occupancy, average stay length, pass usage, and net owner payouts.' },
  { icon: ClipboardList, title: 'Task Checklists', copy: 'Assign cleaning, repair, and upgrade checklists to house leads and helpers.' },
  { icon: Smartphone, title: 'Mobile Control', copy: 'Approve check-ins, monitor smart locks, and message residents from any phone.' },
  { icon: Users, title: 'Group & Member Bookings', copy: 'Manage waitlists, university renewals, and incoming resident groups in one place.' },
  { icon: Sparkles, title: 'Occupancy Forecasts', copy: 'Spot open dates 60 days ahead and fill gaps automatically with day passes.' },
];

const ADD_ONS = [
  { icon: Store, title: 'Local Service Partners', copy: 'Trusted laundry, kitchen suppliers, and solar repair teams nearby.' },
  { icon: TrendingUp, title: 'Upgrade Support', copy: 'Fast 14–60 day room refreshes coordinated with local contractors.' },
  { icon: Lock, title: 'Smart Door Locks', copy: 'Sync every Passport Card directly with gates, rooms, and lounges.' },
  { icon: MessageSquare, title: 'Host Assistant', copy: 'Automatic check-in guides, quiet-hour reminders, and repair routing.' },
];

const COMPARABLE_ROWS: Array<{
  label: string;
  sub: string;
  ollur: string | boolean;
  ota: string | boolean | 'partial';
  direct: string | boolean | 'partial';
}> = [
  { label: 'Aligned revenue model', sub: 'No monthly software fee — we only earn when beds fill.', ollur: '65 / 35 split', ota: '15–28%', direct: '0% + ops' },
  { label: 'Verified student & founder groups', sub: 'Year-round demand from partner schools and programs.', ollur: true, ota: false, direct: false },
  { label: 'Resident Help-Out shifts', sub: 'Verified hosting and upkeep hours lower running costs.', ollur: true, ota: false, direct: false },
  { label: 'OllurOS Management Tools', sub: 'Calendars, inbox, payouts, and repairs in one place.', ollur: true, ota: false, direct: false },
  { label: 'Ollur Cover damage protection', sub: 'Built-in protection reduces big upfront deposits.', ollur: true, ota: 'partial', direct: false },
  { label: 'Multi-platform night sync', sub: 'Share open nights on Airbnb, Booking.com, and direct.', ollur: true, ota: false, direct: false },
  { label: 'Monthly rent & local payments', sub: 'MoMo, M-Pesa, Pix, UPI, bank transfer, and cards.', ollur: true, ota: 'partial', direct: 'partial' },
];

const ONBOARDING_STEPS = [
  { step: '01', title: 'Submit your property', copy: 'Share your city, room count, and notes. We schedule a quick video walkthrough within 48 hours.' },
  { step: '02', title: 'Upgrade & list on OllurOS', copy: 'We set up room layouts, Wi-Fi and backup-power standards, smart locks, and calendars.' },
  { step: '03', title: 'Welcome members & get paid', copy: 'Residents check in with their Ollur Passport Card and payouts run automatically.' },
];

const NINE_POINT_STANDARD = [
  { icon: Users, title: 'Warm Community Culture', copy: 'A welcoming house grounded in respect, focus, and looking out for each other.' },
  { icon: MessageSquare, title: 'Shared Living Spaces', copy: 'Lounge, dining table, or courtyard where shared meals and events happen.' },
  { icon: BedDouble, title: 'Private Rooms & Lockable Pods', copy: 'Dedicated sleeping privacy with good mattresses, shelves, power, and curtains.' },
  { icon: Building2, title: 'Minimum 6+ Beds', copy: 'Villas, guesthouses, or apartments hosting at least 6 residents comfortably.' },
  { icon: Sparkles, title: 'Work-Ready Desks', copy: 'Bright workspace with comfortable seating and protected power outlets.' },
  { icon: Layers, title: 'Fully Furnished', copy: 'Move-in-ready bedrooms, storage, linens, kitchen gear, and lounge seating.' },
  { icon: Calendar, title: 'Flexible Stays', copy: 'Support day passes, short nights, weekly pods, and year-long stays.' },
  { icon: Wifi, title: 'Reliable Internet & Backup Power', copy: 'Fibre or Starlink Wi-Fi backed by solar or inverter power.' },
  { icon: Zap, title: 'Bills & Safety Included', copy: 'One simple price covering water, power, Wi-Fi, smart entry, and house-lead care.' },
];

const HOST_FAQS = [
  {
    q: 'What is the benefit of adding my building to Ollur?',
    a: 'Steady year-round bookings from students, fellows, and remote workers — plus free OllurOS software, Passport Card payments, and built-in Ollur Cover protection.',
  },
  {
    q: 'What does OllurOS include?',
    a: 'Shared calendars, Airbnb/Booking.com sync, automatic rent collection via MoMo, M-Pesa, bank, or card, monthly payout statements, smart-lock control, repair checklists, and group bookings.',
  },
  {
    q: 'How long are partnership agreements?',
    a: 'Standard operating partnerships run 24–36 months for converted houses with clear exit terms. Host-listed properties can start with a flexible 6-month trial.',
  },
  {
    q: 'Can I still list open rooms on Airbnb or Booking.com?',
    a: 'Yes. OllurOS syncs open short-stay nights with external booking sites automatically without risking double bookings.',
  },
  {
    q: 'How are residents and guests vetted?',
    a: 'Every resident verifies their ID, accepts house rules, and joins via their Ollur Passport profile — alongside trusted groups from partner schools and programs.',
  },
  {
    q: 'How many regions does Ollur cover?',
    a: '43 houses across 10 global regions — from East, West, Southern, and North Africa to Northern Europe, Iberia, South/Southeast/East Asia, and the Americas.',
  },
  {
    q: 'Can Ollur run the property for me?',
    a: 'Yes. Our default 65/35 model provides an on-site house lead, resident helpers, cleaning, and security. Hands-on owners can also choose a direct 15% software-enabled option.',
  },
  {
    q: 'How does the Help-Out shift program help owners?',
    a: 'Residents put in verified hours on upkeep, gardening, mentoring, and welcoming guests in exchange for rent discounts, free nights, and future-home savings.',
  },
  {
    q: 'Is there any crypto token involved?',
    a: 'Never. All rent, payouts, deposits, and savings are tracked in real money through regulated banks and mobile-money providers.',
  },
];

function MatrixMark({ value, highlight = false }: { value: string | boolean | 'partial'; highlight?: boolean }) {
  if (typeof value === 'string') {
    if (value === 'partial') return <span className="text-xs font-semibold text-[#57534E]">Partial</span>;
    return (
      <span className={`text-xs font-bold tabular-nums ${highlight ? 'text-[#077b80]' : 'text-[#57534E]'}`}>
        {value}
      </span>
    );
  }
  if (value) {
    return (
      <span
        className={`inline-flex w-6 h-6 rounded-full items-center justify-center ${
          highlight ? 'bg-[#0aa3a9] text-white' : 'bg-[#111111]/10 text-[#111111]'
        }`}
        aria-label="Included"
      >
        <Check className="w-3.5 h-3.5 stroke-[2.5]" />
      </span>
    );
  }
  return (
    <span className="inline-flex text-[#B8B4AE]" aria-label="Not included">
      <Minus className="w-4 h-4" />
    </span>
  );
}

export function ListPropertyPage({ user, onBackHome }: ListPropertyPageProps) {
  const [name, setName] = useState(user?.displayName || '');
  const [email, setEmail] = useState(user?.email || '');
  const [city, setCity] = useState('');
  const [region, setRegion] = useState<string>(CORRIDOR_META[0].id);
  const [format, setFormat] = useState('5–10 bedroom villa / house');
  const [beds, setBeds] = useState('12');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    if (user) {
      setName((prev) => prev || user.displayName || '');
      setEmail((prev) => prev || user.email || '');
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    const trimmedCity = city.trim();

    if (trimmedName.length < 2) {
      setErrorMsg('Please enter your name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (trimmedCity.length < 2) {
      setErrorMsg('Please enter your property city.');
      return;
    }

    let activeUser = user;
    if (!activeUser) {
      try {
        activeUser = await signInWithGoogle();
      } catch {
        setErrorMsg('Please sign in with Google to submit your property and track updates.');
        return;
      }
    }

    const parsedBeds = Math.min(500, Math.max(1, Math.round(Number(beds) || 1)));
    const trimmedNotes = notes.trim().slice(0, 1000);
    const id = generateDocId('prop');

    setSubmitting(true);
    try {
      await setDoc(doc(db, 'propertyListings', id), {
        userId: activeUser.uid,
        ownerName: trimmedName.slice(0, 120),
        ownerEmail: trimmedEmail.slice(0, 160),
        city: trimmedCity.slice(0, 80),
        region: region as Country,
        propertyType: format.slice(0, 80),
        estimatedBeds: parsedBeds,
        ...(trimmedNotes ? { notes: trimmedNotes } : {}),
        status: 'submitted',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setSent(true);
      setNotes('');
    } catch (error) {
      setErrorMsg('Could not submit right now. Please try again.');
      handleFirestoreError(error, OperationType.CREATE, `propertyListings/${id}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white text-[#111111]">
      {/* 1. Calm Editorial Hero (matches main site grammar) */}
      <section className="bg-white pt-8 pb-14 sm:pb-20">
        <div className="max-w-[1720px] mx-auto px-5 sm:px-8 xl:px-12">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.1em] text-[#57534E] hover:text-[#111111] mb-8 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Ollur
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-5">
              <p className="inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.14em] text-[#bb1e07]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#bb1e07]" aria-hidden="true" />
                For Landlords &amp; Property Hosts
              </p>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-bold tracking-[-0.03em] leading-[1.06] text-[#111111]">
                Turn your building into an Ollur house.
              </h1>
              <p className="text-base text-[#57534E] leading-relaxed max-w-xl">
                Steady occupancy from students, fellows, and remote workers — with free OllurOS management tools, fast 14–60 day setup, and built-in Ollur Cover protection.
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <a
                  href="#submit-property"
                  className="px-6 py-3 rounded-full bg-[#bb1e07] hover:bg-[#941705] text-white text-xs font-bold uppercase tracking-[0.08em] inline-flex items-center gap-2 transition-colors"
                >
                  Submit your property
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
                <a
                  href="#comparable-services"
                  className="px-6 py-3 rounded-full border border-[#111111]/20 hover:border-[#111111] text-[#111111] text-xs font-bold uppercase tracking-[0.08em] transition-colors"
                >
                  How we compare
                </a>
              </div>
              <div className="pt-3 flex flex-wrap gap-x-8 gap-y-2 text-xs text-[#57534E] border-t border-[#EFEEEA]">
                <span><strong className="text-[#111111]">14–60 day</strong> setup</span>
                <span><strong className="text-[#111111]">$0 / mo</strong> OllurOS software</span>
                <span><strong className="text-[#111111]">65 / 35</strong> revenue split</span>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-3xl overflow-hidden aspect-[4/3] bg-[#EFEEEA] shadow-md">
                <ResilientImage
                  src={OLLUR_MEDIA.heroCourtyard}
                  alt="Converted Ollur house villa courtyard"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Benefits (Light Mint-Wash matching homepage Locations band) */}
      <section className="bg-[#B7FFBF]/55 py-16 sm:py-20">
        <div className="max-w-[1720px] mx-auto px-5 sm:px-8 xl:px-12">
          <Reveal>
            <div className="border-t border-[#111111]/30 pt-4 mb-10 flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.12em] text-[#201F1F]">
              <span className="inline-flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#111111]" aria-hidden="true" />
                Benefits
              </span>
              <span>Why partner with Ollur</span>
            </div>
            <h2 className="font-display text-3xl sm:text-[2.5rem] font-bold tracking-[-0.03em] text-[#111111] mb-10 max-w-2xl">
              More yield, less day-to-day hassle.
            </h2>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {BENEFITS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-2xl bg-white p-6 border border-[#111111]/8 space-y-2.5"
                >
                  <span className="w-9 h-9 rounded-full bg-[#0aa3a9] text-white flex items-center justify-center">
                    <Icon className="w-4 h-4" />
                  </span>
                  <h3 className="font-display text-lg font-bold text-[#111111]">{item.title}</h3>
                  <p className="text-xs sm:text-[13px] text-[#57534E] leading-relaxed">{item.copy}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. OllurOS Alternating Highlights (Clean White) */}
      <section className="bg-white py-16 sm:py-24">
        <div className="max-w-[1720px] mx-auto px-5 sm:px-8 xl:px-12 space-y-16">
          <div className="border-t border-[#111111]/35 pt-4 flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.12em] text-[#201F1F]">
            <span className="inline-flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#111111]" aria-hidden="true" />
              OllurOS Platform
            </span>
            <span>Included at $0/month</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 rounded-2xl bg-[#F6F5F1] border border-[#D9D6D2] p-6 space-y-3">
              <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#57534E]">
                Channel Manager · Live Sync
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {['Ollur Direct', 'Airbnb', 'Booking.com', 'VRBO'].map((ch, idx) => (
                  <div
                    key={ch}
                    className={`rounded-xl px-3 py-3 text-center text-xs font-bold border ${
                      idx === 0 ? 'bg-[#111111] text-white border-[#111111]' : 'bg-white text-[#111111] border-[#D9D6D2]'
                    }`}
                  >
                    {ch}
                    <span className="block text-[10px] font-medium mt-0.5 text-[#0aa3a9]">Synced</span>
                  </div>
                ))}
              </div>
              <p className="text-xs text-[#57534E]">
                Fill monthly pods through cohorts and automatically list empty Flex Nights everywhere else — zero double bookings.
              </p>
            </div>
            <div className="lg:col-span-6 space-y-3">
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#077b80]">All listings, one calendar</p>
              <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#111111]">
                One central workspace for pods, passes, and short stays.
              </h3>
              <p className="text-sm text-[#57534E] leading-relaxed">
                OllurOS replaces scattered spreadsheets and OTA dashboards with one clean view of occupancy, cohort intakes, recurring rent, and payout statements.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 lg:order-2 rounded-2xl overflow-hidden aspect-[16/10] bg-[#EFEEEA]">
              <ResilientImage
                src={OLLUR_MEDIA.campusExterior}
                alt="Fast onboarding walkthrough at an Ollur house"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="lg:col-span-6 lg:order-1 space-y-3">
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#bb1e07]">Hands-On Setup</p>
              <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#111111]">
                We handle the setup, pricing, and smart-lock rollout.
              </h3>
              <p className="text-sm text-[#57534E] leading-relaxed">
                Share your floor plan and photos — our local setup team prepares room layouts, internet/power checklists, smart card readers, and listings in as little as 14 days for smaller houses.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 rounded-2xl bg-[#E9FFED] border border-[#111111]/10 p-6 space-y-2.5">
              {[
                { role: 'Check-in & Resident Welcome', reward: 'Rent credits + Home savings' },
                { role: 'Lounge & Solar Upkeep Checks', reward: 'Free stay nights' },
                { role: 'Study Groups & House Hosting', reward: 'Paid House Host track' },
              ].map((item) => (
                <div
                  key={item.role}
                  className="rounded-xl bg-white p-3.5 flex items-center justify-between gap-3 border border-[#111111]/8 text-xs"
                >
                  <span className="font-semibold text-[#111111]">{item.role}</span>
                  <span className="text-[#077b80] font-bold shrink-0">{item.reward}</span>
                </div>
              ))}
            </div>
            <div className="lg:col-span-6 space-y-3">
              <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#077b80]">Resident Help-Out Shifts</p>
              <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#111111]">
                Our residents help keep your building thriving.
              </h3>
              <p className="text-sm text-[#57534E] leading-relaxed">
                Instead of relying solely on costly outside contractors, verified members earn rent credits, free nights, and Rent-to-Earn™ future-home savings helping with everyday house care.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 4. 12-Feature OllurOS Grid (Light Stone #F6F5F1) */}
      <section className="bg-[#F6F5F1] py-16 sm:py-20">
        <div className="max-w-[1720px] mx-auto px-5 sm:px-8 xl:px-12">
          <div className="border-t border-[#111111]/35 pt-4 mb-10 flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.12em] text-[#201F1F]">
            <span className="inline-flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#111111]" aria-hidden="true" />
              Command Central
            </span>
            <span>12 core tools included</span>
          </div>
          <h2 className="font-display text-3xl sm:text-[2.4rem] font-bold tracking-[-0.03em] text-[#111111] mb-10">
            Everything built into OllurOS
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {CMS_FEATURES.map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className="rounded-xl bg-white border border-[#D9D6D2]/70 p-5 flex items-start gap-3.5"
                >
                  <span className="w-8 h-8 rounded-full bg-[#0aa3a9]/12 text-[#077b80] flex items-center justify-center shrink-0 mt-0.5">
                    <Icon className="w-4 h-4" />
                  </span>
                  <div>
                    <h3 className="font-display text-sm font-bold text-[#111111]">{f.title}</h3>
                    <p className="text-xs text-[#57534E] leading-relaxed mt-1">{f.copy}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 5. Ollur Cover + Add-Ons + Transparent Pricing (White) */}
      <section className="bg-white py-16 sm:py-24">
        <div className="max-w-[1720px] mx-auto px-5 sm:px-8 xl:px-12 space-y-16">
          {/* Ollur Cover & Ecosystem Add-Ons */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <div className="lg:col-span-6 rounded-2xl bg-[#F6F5F1] border border-[#D9D6D2] overflow-hidden grid grid-cols-1 sm:grid-cols-2">
              <div className="aspect-[4/3] sm:aspect-auto bg-[#EFEEEA]">
                <ResilientImage
                  src={OLLUR_MEDIA.privateEnsuite}
                  alt="Protected private room at Ollur"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-6 flex flex-col justify-center space-y-2.5">
                <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#077b80]">
                  <ShieldCheck className="w-4 h-4" />
                  Ollur Cover
                </span>
                <h3 className="font-display text-xl font-bold text-[#111111]">
                  Guest-free damage protection.
                </h3>
                <p className="text-xs text-[#57534E] leading-relaxed">
                  Replace lump-sum security deposits with partner-backed protection — smoother move-ins and faster claims if something breaks.
                </p>
              </div>
            </div>

            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {ADD_ONS.map((addon) => {
                const Icon = addon.icon;
                return (
                  <div
                    key={addon.title}
                    className="rounded-2xl border border-[#EFEEEA] bg-[#FAF9F6] p-5 space-y-1.5"
                  >
                    <Icon className="w-4 h-4 text-[#0aa3a9]" />
                    <h4 className="font-display text-sm font-bold text-[#111111]">{addon.title}</h4>
                    <p className="text-xs text-[#57534E] leading-relaxed">{addon.copy}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Transparent Pricing Pair */}
          <div className="space-y-6">
            <div className="border-t border-[#111111]/35 pt-4 flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.12em] text-[#201F1F]">
              <span className="inline-flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#111111]" aria-hidden="true" />
                Transparent Pricing
              </span>
              <span>No monthly software lock-in</span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-5 rounded-2xl bg-[#F6F5F1] border border-[#D9D6D2] p-7 space-y-3">
                <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#bb1e07]">
                  Full-Service Partnership
                </p>
                <p className="font-display text-5xl font-extrabold text-[#111111] tabular-nums">
                  65 <span className="text-[#8A8580]">/</span> 35
                </p>
                <p className="text-xs sm:text-sm text-[#57534E] leading-relaxed">
                  65% Ollur (covers ops, house lead, power/Wi-Fi, cohorts &amp; sales) · 35% Landlord room-revenue share.
                </p>
                <div className="pt-3 border-t border-[#D9D6D2] text-xs text-[#3F3C39] space-y-1">
                  <p><strong>Host-managed option:</strong> 15% direct booking fee</p>
                  <p><strong>Integrated OTA sync:</strong> 5% pass-through</p>
                  <p><strong>Onboarding fee:</strong> $0 during launch cohorts</p>
                </div>
              </div>

              <div className="lg:col-span-7 rounded-2xl bg-[#E9FFED] border border-[#111111]/10 p-7 space-y-4">
                <div className="flex items-baseline justify-between gap-4 border-b border-[#111111]/10 pb-3">
                  <p className="font-display text-4xl sm:text-5xl font-extrabold text-[#111111] tabular-nums">
                    $0 <span className="text-base font-semibold text-[#3F3C39]">/ month</span>
                  </p>
                  <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#077b80]">
                    OllurOS Included
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm text-[#201F1F]">
                  {[
                    'Recurring rent (daily/weekly/monthly)',
                    'Multi-channel OTA sync',
                    'Unified resident messaging',
                    'NFC smart-lock access sync',
                    'House-lead task checklists',
                    'Automated payout analytics',
                  ].map((perk) => (
                    <p key={perk} className="flex items-start gap-2">
                      <Check className="w-4 h-4 text-[#0aa3a9] shrink-0 mt-0.5 stroke-[2.5]" />
                      <span>{perk}</span>
                    </p>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* 6. Comparable Services Table */}
          <div id="comparable-services" className="space-y-6">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#111111]">
              Ollur vs. Standard OTAs &amp; Direct Management
            </h2>
            <p className="md:hidden text-[11px] font-semibold text-[#57534E]">
              Swipe table sideways to compare all options →
            </p>
            <div className="overflow-x-auto rounded-2xl border border-[#D9D6D2]">
              <table className="w-full min-w-[660px] text-left text-sm border-collapse">
                <thead>
                  <tr className="bg-[#F6F5F1] border-b border-[#D9D6D2] text-[11px] font-bold uppercase tracking-[0.1em] text-[#57534E]">
                    <th className="py-4 px-5 w-[46%]">What hosts actually get</th>
                    <th className="py-4 px-4 text-center bg-[#E9FFED] text-[#111111]">Ollur</th>
                    <th className="py-4 px-4 text-center">OTAs</th>
                    <th className="py-4 px-4 text-center">Direct</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EFEEEA] bg-white">
                  {COMPARABLE_ROWS.map((row) => (
                    <tr key={row.label} className="hover:bg-[#FAF9F6]">
                      <td className="py-3.5 px-5">
                        <p className="font-semibold text-[#111111]">{row.label}</p>
                        <p className="text-xs text-[#57534E] mt-0.5">{row.sub}</p>
                      </td>
                      <td className="py-3.5 px-4 text-center bg-[#E9FFED]/50">
                        <MatrixMark value={row.ollur} highlight />
                      </td>
                      <td className="py-3.5 px-4 text-center"><MatrixMark value={row.ota} /></td>
                      <td className="py-3.5 px-4 text-center"><MatrixMark value={row.direct} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* 7. 3-Step Onboarding Process */}
          <div className="space-y-6">
            <div className="border-t border-[#111111]/35 pt-4 flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.12em] text-[#201F1F]">
              <span className="inline-flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-[#111111]" aria-hidden="true" />
                Onboarding Process
              </span>
              <span>3 simple steps</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {ONBOARDING_STEPS.map((s) => (
                <div key={s.step} className="rounded-2xl bg-[#F6F5F1] border border-[#EFEEEA] p-6 space-y-2">
                  <span className="w-7 h-7 rounded-full bg-[#0aa3a9] text-white text-[11px] font-bold inline-flex items-center justify-center tabular-nums">
                    {s.step}
                  </span>
                  <h3 className="font-display text-lg font-bold text-[#111111]">{s.title}</h3>
                  <p className="text-xs sm:text-[13px] text-[#57534E] leading-relaxed">{s.copy}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 8. 9-Point Ollur Standard (Calm #F6F5F1 stone band with teal numbered icons) */}
      <section className="bg-[#F6F5F1] py-16 sm:py-20 border-t border-[#EFEEEA]">
        <div className="max-w-[1720px] mx-auto px-5 sm:px-8 xl:px-12">
          <div className="border-t border-[#111111]/35 pt-4 mb-10 flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.12em] text-[#201F1F]">
            <span className="inline-flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#111111]" aria-hidden="true" />
              9-Point Ollur Standard
            </span>
            <span>What makes a building qualify</span>
          </div>
          <h2 className="font-display text-3xl sm:text-[2.4rem] font-bold tracking-[-0.03em] text-[#111111] mb-10">
            You create the culture, we curate the conditions.
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {NINE_POINT_STANDARD.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="rounded-2xl bg-white border border-[#D9D6D2]/70 p-5 space-y-2">
                  <span className="w-8 h-8 rounded-full bg-[#111111] text-white flex items-center justify-center">
                    <Icon className="w-4 h-4" />
                  </span>
                  <h3 className="font-display text-base font-bold text-[#111111]">{item.title}</h3>
                  <p className="text-xs text-[#57534E] leading-relaxed">{item.copy}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 9. Host FAQs Accordion (Clean White) */}
      <section className="bg-white py-16 sm:py-20">
        <div className="max-w-[1720px] mx-auto px-5 sm:px-8 xl:px-12 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-4 space-y-2.5">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#bb1e07]">Host FAQs</p>
            <h2 className="font-display text-3xl font-bold tracking-[-0.025em] text-[#111111]">
              Questions? We’ve got answers.
            </h2>
            <p className="text-sm text-[#57534E] leading-relaxed">
              Everything you need to know about revenue splits, onboarding speed, cohorts, and OllurOS.
            </p>
          </div>
          <div className="lg:col-span-8 divide-y divide-[#EFEEEA] border-y border-[#EFEEEA]">
            {HOST_FAQS.map((faq, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={faq.q}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full py-4 flex items-center justify-between gap-4 text-left cursor-pointer"
                  >
                    <span className="font-display text-base font-bold text-[#111111]">{faq.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#57534E] shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <p className="pb-4 text-sm text-[#57534E] leading-relaxed max-w-2xl">{faq.a}</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 10. Submission Form (Matches original first-try clean card) */}
      <section id="submit-property" className="bg-[#F6F5F1] py-16 sm:py-20">
        <div className="max-w-[760px] mx-auto px-5 sm:px-8">
          <div className="rounded-3xl bg-white border border-[#D9D6D2] p-6 sm:p-10 shadow-sm">
            {sent ? (
              <div className="py-8 text-center space-y-4">
                <div className="w-14 h-14 rounded-2xl bg-[#E9FFED] text-[#077b80] flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="font-display text-2xl font-bold text-[#111111]">Property received</h3>
                <p className="text-sm text-[#57534E] max-w-md mx-auto">
                  Your property has been saved to our owner review queue. Our local team will email you within 48 hours, and you can also check status in <strong>My Ollur</strong>.
                </p>
                <button
                  type="button"
                  onClick={onBackHome}
                  className="px-6 py-2.5 rounded-full bg-[#111111] text-white text-xs font-bold uppercase tracking-wider hover:bg-[#bb1e07] transition-colors cursor-pointer"
                >
                  Back to homepage
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#bb1e07]">Start onboarding</p>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#111111] mt-1">
                    Submit your property
                  </h2>
                  <p className="text-sm text-[#57534E] mt-1">
                    Tell us about your villa, guesthouse, or apartment block. We respond within 48 hours.
                  </p>
                </div>

                {errorMsg && (
                  <p className="text-sm text-[#941705] bg-[#bb1e07]/10 px-3.5 py-2.5 rounded-xl">{errorMsg}</p>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="space-y-1">
                    <span className="text-xs font-semibold text-[#3F3C39]">Your name</span>
                    <input
                      type="text"
                      required
                      maxLength={120}
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Full name"
                      className="w-full h-11 px-3.5 rounded-xl border border-[#D9D6D2] bg-[#FAF9F6] text-sm focus:outline-none focus:border-[#0aa3a9]"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-xs font-semibold text-[#3F3C39]">Email</span>
                    <input
                      type="email"
                      required
                      maxLength={160}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="owner@property.com"
                      className="w-full h-11 px-3.5 rounded-xl border border-[#D9D6D2] bg-[#FAF9F6] text-sm focus:outline-none focus:border-[#0aa3a9]"
                    />
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="space-y-1">
                    <span className="text-xs font-semibold text-[#3F3C39]">City</span>
                    <input
                      type="text"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="e.g. Kampala, Lisbon, Nairobi"
                      className="w-full h-11 px-3.5 rounded-xl border border-[#D9D6D2] bg-[#FAF9F6] text-sm focus:outline-none focus:border-[#0aa3a9]"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-xs font-semibold text-[#3F3C39]">Region</span>
                    <select
                      value={region}
                      onChange={(e) => setRegion(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-xl border border-[#D9D6D2] bg-[#FAF9F6] text-sm focus:outline-none focus:border-[#0aa3a9]"
                    >
                      {CORRIDOR_META.map((c) => (
                        <option key={c.id} value={c.id}>{c.label}</option>
                      ))}
                    </select>
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="space-y-1">
                    <span className="text-xs font-semibold text-[#3F3C39]">Property format</span>
                    <select
                      value={format}
                      onChange={(e) => setFormat(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-xl border border-[#D9D6D2] bg-[#FAF9F6] text-sm focus:outline-none focus:border-[#0aa3a9]"
                    >
                      <option value="5–10 bedroom villa / house">5–10 bedroom villa / house</option>
                      <option value="14–24 room boutique hotel / guesthouse">14–24 room boutique hotel / guesthouse</option>
                      <option value="30+ room apartment block">30+ room apartment block</option>
                    </select>
                  </label>
                  <label className="space-y-1">
                    <span className="text-xs font-semibold text-[#3F3C39]">Approx. rooms / beds</span>
                    <input
                      type="number"
                      min={4}
                      max={300}
                      value={beds}
                      onChange={(e) => setBeds(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-xl border border-[#D9D6D2] bg-[#FAF9F6] text-sm tabular-nums focus:outline-none focus:border-[#0aa3a9]"
                    />
                  </label>
                </div>

                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-[#3F3C39]">
                    Details (distance to university/hub, current occupancy, photos link)
                  </span>
                  <textarea
                    rows={4}
                    maxLength={800}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Share anything helpful about location, backup power, internet, or timeline..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-[#D9D6D2] bg-[#FAF9F6] text-sm resize-y focus:outline-none focus:border-[#0aa3a9]"
                  />
                </label>

                {!user && (
                  <p className="text-xs text-[#57534E]">
                    You’ll be prompted to sign in with Google when submitting so you can track onboarding replies inside My Ollur.
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 rounded-full bg-[#bb1e07] hover:bg-[#941705] text-white text-xs font-bold uppercase tracking-[0.08em] inline-flex items-center justify-center gap-2 disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                  Submit property for review
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
