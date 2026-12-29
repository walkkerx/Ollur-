import type { LocationManager } from './locationDetails';

export interface LaunchCityProfile {
  managersTitle: string;
  managersIntro: string;
  managers: LocationManager[];
  sharedSpaceTitle: string;
  sharedSpaceCopy: string[];
  dayInLifeQuote: string;
  impactQuote: string;
  impactAuthor: string;
}

/**
 * Custom House Leads, local stories, and practical Q&As for the top launch houses.
 * Every team member uses a calm dotted portrait avatar until real headshots are uploaded.
 */
export const LAUNCH_CITY_TEAMS: Record<string, LaunchCityProfile> = {
  KLA: {
    managersTitle: 'Meet the Kikoni team',
    managersIntro:
      'Minutes from Makerere’s main gate, our Kikoni leads keep the solar inverters humming, run Monday welcome dinners, and help new students settle into Kampala fast.',
    sharedSpaceTitle: 'A quiet study house right by Makerere',
    sharedSpaceCopy: [
      'Built for students, young engineers, and visiting fellows who are tired of losing study hours to power cuts or unreliable mobile data.',
      'One monthly fee covers your bed or desk, solar backup power, fast fibre Wi-Fi, shared kitchen access, and dinner nights with people building real things across Kampala.',
    ],
    dayInLifeQuote:
      '06:30 Fresh Ugandan coffee in the courtyard before morning lectures.\n08:30 Work room fills with coders, medical students, and fellowship applicants.\n13:00 Hot lunch downstairs — matooke, beans, and rice paid with one card tap.\n18:30 Makerere demo night or mock interview circle.\n22:00 Quiet sleeping wing — the study lounge stays open late.',
    impactQuote:
      '“You don’t need four different bills just to stay online and sleep well during semester exams.”',
    impactAuthor: 'Kikoni House Team · Kampala',
    managers: [
      {
        name: 'Grace Nabirye',
        role: 'House Lead · Kikoni (On-site 24/7)',
        avatarTone: 'mint',
        qa: [
          {
            question: 'How close is the house to Makerere University?',
            answer: 'It’s an easy 7-minute walk to the Kikoni gate. On your first day we’ll walk you past the shortest shortcut, safest boda stage, and best local market stalls.',
          },
          {
            question: 'Can I pay monthly via MTN MoMo or Airtel Money?',
            answer: 'Yes. We accept MTN MoMo, Airtel Money, bank transfer, or card — and there are no six-month upfront semester lock-ins.',
          },
        ],
      },
      {
        name: 'Samuel Kato',
        role: 'Power, Wi-Fi & Community Fellow',
        avatarTone: 'teal',
        qa: [
          {
            question: 'What actually happens when grid power goes out?',
            answer: 'Our inverter and solar battery bank switches over automatically in under a second. Desks, routers, and lights stay on through load-shedding.',
          },
          {
            question: 'What evenings should I not miss?',
            answer: 'Thursday is our open builder demo night, and Sunday evening we cook a big shared pot so newcomers always meet the house.',
          },
        ],
      },
    ],
  },
  KLA2: {
    managersTitle: 'Meet the Ntinda team',
    managersIntro:
      'Ntinda is our calmer house for remote workers, researchers, and startup teams who want a fast commute across northern Kampala and zero generator noise.',
    sharedSpaceTitle: 'A focused home base in Ntinda',
    sharedSpaceCopy: [
      'A short ride from Kampala’s tech offices and cafés, Ntinda trades campus bustle for deep-work mornings, private en-suite rooms, and rooftop evenings.',
      'Your single bill covers housing, 24/7 desk access, solar backup, fast fibre, and access to every shared meal and workshop at both Kampala houses.',
    ],
    dayInLifeQuote:
      '07:00 Morning run toward Bukoto before the heat kicks in.\n09:00 Dual-screen focus tables open with zero generator hum.\n13:00 Quick walk to Ntinda’s local food spots or shared house lunch.\n17:30 Rooftop founder tea and product feedback.\n22:00 Calm evening hours so everyone wakes up rested.',
    impactQuote:
      '“Two Kampala houses, one card — study in Kikoni in the afternoon and sleep quietly in Ntinda at night.”',
    impactAuthor: 'Ntinda House Team · Kampala',
    managers: [
      {
        name: 'Prossy Namukasa',
        role: 'House Lead · Ntinda',
        avatarTone: 'sand',
        qa: [
          {
            question: 'Is Ntinda suited for remote calls and deep work?',
            answer: 'Yes. We have two sound-treated call booths on the ground floor and dedicated fibre lines so video calls stay clear all day.',
          },
          {
            question: 'Can I also drop into the Kikoni house?',
            answer: 'Any Ntinda member can tap in to work or attend events at Kikoni at no extra charge.',
          },
        ],
      },
      {
        name: 'David Okello',
        role: 'Operations & Shift Coordinator',
        avatarTone: 'stone',
        qa: [
          {
            question: 'How do help-out shifts work for rent savings?',
            answer: 'Sign up for 2–4 hour shifts like welcoming guests, tending the garden, or mentoring newcomers inside My Ollur to earn credits toward your next stay.',
          },
          {
            question: 'Can our small team book rooms together?',
            answer: 'Yes — use Group Bookings in My Ollur and we’ll block adjacent rooms and a meeting table for your dates.',
          },
        ],
      },
    ],
  },
  NBO: {
    managersTitle: 'Meet the Kilimani team',
    managersIntro:
      'Right along Nairobi’s Kilimani tech strip, our hosts connect local engineers, visiting founders, and university fellows between Yaya Centre and Ngong Road.',
    sharedSpaceTitle: 'A builder’s home in the heart of Kilimani',
    sharedSpaceCopy: [
      'Whether you’re landing in Nairobi for a three-month sprint or relocating for good, Kilimani removes the lease deposits, furniture hunts, and broker fees.',
      'Pay in Kenyan Shillings via M-Pesa or USD by card, work from the sunlit lounge 24/7, and join weekly dinners with product teams across East Africa.',
    ],
    dayInLifeQuote:
      '07:00 Coffee on the terrace before Ngong Road wakes up.\n09:00 Calls, design reviews, and code sprints in the quiet study wing.\n13:00 Shared Kenyan lunch bowls or a 5-minute walk to Yaya.\n18:00 Guest talk from a Nairobi fintech or climate founder.\n22:00 Quiet pods upstairs while late-night builders stay on the main floor.',
    impactQuote:
      '“Land at JKIA in the morning, tap into your desk by afternoon, and meet ten collaborators before dinner.”',
    impactAuthor: 'Kilimani House Team · Nairobi',
    managers: [
      {
        name: 'Wanjiku Mwangi',
        role: 'House Lead · Kilimani (On-site 24/7)',
        avatarTone: 'mint',
        qa: [
          {
            question: 'Can I settle my stay using M-Pesa?',
            answer: 'Yes — M-Pesa is accepted for monthly stays, day passes, and canteen meals with instant digital receipts in My Ollur.',
          },
          {
            question: 'Is airport pickup available from JKIA?',
            answer: 'Yes. Send your flight time inside Messages & Tours at least 24 hours ahead and we’ll arrange a trusted driver.',
          },
        ],
      },
      {
        name: 'Brian Ochieng',
        role: 'Events & Startup Community Host',
        avatarTone: 'teal',
        qa: [
          {
            question: 'What kind of people live here?',
            answer: 'A grounded mix of software engineers, UX designers, climate researchers, and post-grad students from Kenya, Uganda, Europe, and North America.',
          },
          {
            question: 'How do tours work?',
            answer: 'Drop in Monday to Saturday at 10am or 4pm with a national ID or passport — no booking fee required.',
          },
        ],
      },
    ],
  },
  KGL: {
    managersTitle: 'Meet the Kigali team',
    managersIntro:
      'Based in Kiyovu/Kimihurura with clean hillside views, our Kigali team welcomes university fellows, climate researchers, and remote founders who value calm, tidy living.',
    sharedSpaceTitle: 'Calm hillside living built for deep work',
    sharedSpaceCopy: [
      'Kigali is one of Africa’s cleanest, safest places to think clearly and build long-term projects. Our house leans into that rhythm with spotless rooms, strong fibre, and quiet mornings.',
      'Your single monthly plan handles housing, utilities, work desks, and weekly community meals — no broker surprises.',
    ],
    dayInLifeQuote:
      '06:45 Crisp morning air on the balcony overlooking Kigali’s hills.\n09:00 Focused work blocks in the glass study room.\n12:30 Fresh brochettes, beans, and salads downstairs.\n17:30 Group walk or cycling meetup toward the convention centre.\n21:30 Early wind-down — quiet nights guaranteed.',
    impactQuote:
      '“Quiet hills, reliable power, and a dining table full of people building across East and Central Africa.”',
    impactAuthor: 'Kigali House Team',
    managers: [
      {
        name: 'Aline Uwimana',
        role: 'House Lead · Kigali',
        avatarTone: 'teal',
        qa: [
          {
            question: 'Can I book a university or fellowship group stay?',
            answer: 'Yes — Kigali frequently hosts 8–30 person study groups and retreats. Submit dates through Group Bookings in My Ollur.',
          },
          {
            question: 'What languages does the team speak?',
            answer: 'English, French, Kinyarwanda, and Swahili — so settling in is smooth wherever you’re arriving from.',
          },
        ],
      },
      {
        name: 'Eric Habimana',
        role: 'Guest Experience & Maintenance Lead',
        avatarTone: 'stone',
        qa: [
          {
            question: 'How fast is the internet here?',
            answer: 'Dual fibre connections keep uploads and video calls smooth even during heavy rainstorms.',
          },
          {
            question: 'Can I move my stay to Nairobi or Kampala later?',
            answer: 'Yes. Submit a City-Hop request in My Ollur and your savings credits move with you.',
          },
        ],
      },
    ],
  },
  ZNZ: {
    managersTitle: 'Meet the Zanzibar team',
    managersIntro:
      'Our coastal campus pairs ocean breeze mornings with serious solar-backed work rooms — built for seasonal sprints, remote teams, and students taking a focused term by the sea.',
    sharedSpaceTitle: 'A coastal retreat where work still gets done',
    sharedSpaceCopy: [
      'Most beach stays sacrifice Wi-Fi and backup power. We built Zanzibar the other way around: Starlink + fibre, full solar backup, quiet air-cooled study desks, and the Indian Ocean minutes away.',
      'Join for a week-long team sprint or spend a full quarter with founders, writers, and engineers escaping winter.',
    ],
    dayInLifeQuote:
      '07:00 Sunrise swim or walk along the shore before opening your laptop.\n09:00 Cool, quiet work hall with backup power and fresh mango juice.\n13:00 Swahili rice & seafood lunch under the courtyard shade.\n17:30 Sunset rooftop feedback session.\n21:00 Starlit courtyard hangout and acoustic nights.',
    impactQuote:
      '“Slow ocean rhythm outside, rock-solid internet and backup power inside.”',
    impactAuthor: 'Zanzibar House Team',
    managers: [
      {
        name: 'Amina Hassan',
        role: 'House Lead · Zanzibar',
        avatarTone: 'sand',
        qa: [
          {
            question: 'Is the Wi-Fi really strong enough for full-time remote work?',
            answer: 'Yes. We run Starlink backed by local fibre and full battery storage, so you stay connected on Zoom and Figma all day.',
          },
          {
            question: 'Can teams host retreats here?',
            answer: 'Definitely — our courtyard and dining room comfortably host groups of 10 to 35 for week-long work sprints.',
          },
        ],
      },
      {
        name: 'Juma Mwinyi',
        role: 'Kitchen & Island Guide',
        avatarTone: 'mint',
        qa: [
          {
            question: 'Are meals included or pay-as-you-go?',
            answer: 'Fresh local lunches and Swahili dinners are available daily — tap your card or settle weekly with zero surprise fees.',
          },
          {
            question: 'How do we get from the ferry or airport?',
            answer: 'Message us inside My Ollur and we’ll send a trusted local driver directly to the terminal.',
          },
        ],
      },
    ],
  },
  LOS: {
    managersTitle: 'Meet the Yaba team',
    managersIntro:
      'Located right inside Yaba — Lagos’s university and tech neighbourhood — our team keeps backup power steady 24/7 so builders never lose momentum.',
    sharedSpaceTitle: 'A reliable home in the centre of Yaba',
    sharedSpaceCopy: [
      'Living and working in Lagos shouldn’t mean managing diesel schedules, two landlords, and unpredictable Wi-Fi every morning.',
      'Our Yaba house wraps safe sleeping rooms, silent inverter + solar power, strong internet, and weekly founder dinners into one honest fee.',
    ],
    dayInLifeQuote:
      '07:00 Morning breeze and breakfast before Yaba traffic peaks.\n09:00 Engineers and designers lock into the air-cooled work hall.\n13:30 Jollof, stew, and plantain plates downstairs.\n18:30 Demo day or design critique with local Lagos startups.\n22:00 Quiet sleeping wing with full backup power through the night.',
    impactQuote:
      '“Steady light, fast fibre, and neighbours who are shipping software right down the hall.”',
    impactAuthor: 'Yaba House Team · Lagos',
    managers: [
      {
        name: 'Tunde Adeyemi',
        role: 'House Lead · Yaba (On-site 24/7)',
        avatarTone: 'stone',
        qa: [
          {
            question: 'How reliable is the electricity and cooling?',
            answer: 'Our hybrid solar-inverter system runs silently 24/7 with grid and backup failover — no loud generators next to your window.',
          },
          {
            question: 'Can I walk to UNILAG or nearby tech hubs?',
            answer: 'Yes — UNILAG’s main gate and key Yaba coworking spots are just minutes away.',
          },
        ],
      },
      {
        name: 'Chidinma Okafor',
        role: 'Member Support & Community Lead',
        avatarTone: 'mint',
        qa: [
          {
            question: 'Can I start with a day pass before booking a bed?',
            answer: 'Yes! Book a Day Pass to test the Wi-Fi, meet residents, and tour the rooms before committing to a monthly stay.',
          },
          {
            question: 'How do I pay in Naira?',
            answer: 'Bank transfer and card options are both available at checkout, with printable receipts saved automatically in My Ollur.',
          },
        ],
      },
    ],
  },
  ACC: {
    managersTitle: 'Meet the Accra team',
    managersIntro:
      'Warm, social, and close to East Legon and Osu, our Accra house leads host visiting diaspora builders, University of Ghana students, and West African founders.',
    sharedSpaceTitle: 'A warm West African home base in Accra',
    sharedSpaceCopy: [
      'Accra blends laid-back warmth with ambitious tech and creative energy. Our house gives you a clean room, reliable power, fast Wi-Fi, and instant friends the day you unpack.',
      'One monthly fee keeps budgeting simple for both local students and travellers spending a few months in Ghana.',
    ],
    dayInLifeQuote:
      '07:30 Warm morning coffee and fruit on the shaded patio.\n09:30 Deep-work hours in the quiet AC studio.\n13:30 Fresh waakye or jollof bowls with housemates.\n18:00 Open mic, design jam, or diaspora founder roundtable.\n22:00 Calm rooms upstairs while night owls wind down outside.',
    impactQuote:
      '“The easiest way to land in Accra and feel like you’ve had a circle here for years.”',
    impactAuthor: 'Accra House Team',
    managers: [
      {
        name: 'Kwame Mensah',
        role: 'House Lead · Accra',
        avatarTone: 'teal',
        qa: [
          {
            question: 'Is Mobile Money accepted?',
            answer: 'Yes — MTN MoMo, bank transfer, and international cards are all accepted with instant confirmation references.',
          },
          {
            question: 'How close are we to the airport?',
            answer: 'Around 15–20 minutes from Kotoka International Airport outside peak traffic.',
          },
        ],
      },
      {
        name: 'Abena Boateng',
        role: 'Events & Welcome Host',
        avatarTone: 'sand',
        qa: [
          {
            question: 'What happens during December and peak months?',
            answer: 'We save spots early for returning members and run extra welcome dinners — join the Waitlist in My Ollur if your preferred dates fill up.',
          },
          {
            question: 'Are private en-suite rooms available?',
            answer: 'Yes, alongside our more affordable shared pods and flexible day passes.',
          },
        ],
      },
    ],
  },
  CPT: {
    managersTitle: 'Meet the Cape Town team',
    managersIntro:
      'Set beneath Table Mountain with mountain-trail access and a sunny courtyard, our Cape Town team runs a tight-knit house for remote engineers, creatives, and visiting students.',
    sharedSpaceTitle: 'Mountain views, backup power, and focused mornings',
    sharedSpaceCopy: [
      'Cape Town is built for active mornings and ambitious afternoons. Our house pairs uninterrupted inverter backup with warm timber desks, fast fibre, and an easy ride to UCT and the city bowl.',
      'No 12-month lease traps or surprise utility top-ups — stay for a month, a quarter, or hop to another Ollur city anytime.',
    ],
    dayInLifeQuote:
      '06:30 Lion’s Head hike or sea-point jog before work.\n09:00 Sunny desks, espresso, and reliable backup power.\n13:00 Courtyard lunch and quick break outdoors.\n18:00 Sunset braai or founder critique night.\n22:00 Quiet rest hours.',
    impactQuote:
      '“Outdoor energy every morning, zero power anxiety during the workday.”',
    impactAuthor: 'Cape Town House Team',
    managers: [
      {
        name: 'Thabo Ndlovu',
        role: 'House Lead · Cape Town',
        avatarTone: 'mint',
        qa: [
          {
            question: 'How does the house handle load-shedding?',
            answer: 'Full solar and battery backup powers Wi-Fi, lighting, desk outlets, and key kitchen appliances smoothly whenever power drops.',
          },
          {
            question: 'Is there safe storage for surfboards or bikes?',
            answer: 'Yes — we have a locked courtyard rack for bicycles, boards, and travel gear.',
          },
        ],
      },
      {
        name: 'Claire van der Merwe',
        role: 'Community & Retreats Coordinator',
        avatarTone: 'sand',
        qa: [
          {
            question: 'Can visiting university groups stay here?',
            answer: 'Yes. Send your dates and headcount via Group Bookings in My Ollur and we’ll tailor a block of rooms and workspace.',
          },
          {
            question: 'Are receipts available for employer stipends?',
            answer: 'Yes — open Stays & Receipts in My Ollur to print or save a clean PDF receipt anytime.',
          },
        ],
      },
    ],
  },
  LIS: {
    managersTitle: 'Meet the Lisbon team',
    managersIntro:
      'Tucked in a sunlit Lisbon street connecting our Atlantic and African houses, our Lisbon team welcomes exchange students, designers, and remote teams crossing Europe.',
    sharedSpaceTitle: 'A sunlit Atlantic bridge house in Lisbon',
    sharedSpaceCopy: [
      'Lisbon is where students and builders from Africa, Europe, and the Americas cross paths every week. Our house keeps the classic tiled charm while upgrading every room with crisp desks and fast fibre.',
      'Your single membership and Rent-to-Earn credits work here just like they do in Kampala, Nairobi, Lagos, or Cape Town.',
    ],
    dayInLifeQuote:
      '08:00 Pastel de nata and espresso around the corner.\n09:30 Bright tiled work room opens for morning stand-ups.\n13:00 Shared courtyard lunch or walk toward the river.\n18:30 Community dinner connecting European and African founders.\n22:00 Quiet upstairs bedrooms.',
    impactQuote:
      '“One membership that feels just as natural on a Lisbon street as it does in Kikoni or Yaba.”',
    impactAuthor: 'Lisbon House Team',
    managers: [
      {
        name: 'Inês Ferreira',
        role: 'House Lead · Lisbon',
        avatarTone: 'teal',
        qa: [
          {
            question: 'Can I use my credits earned in Africa or Asia here?',
            answer: 'Yes — your Stay Credits and Rent-to-Earn balance travel with your account across every Ollur city.',
          },
          {
            question: 'Do you provide proof of stay for visa or university letters?',
            answer: 'Yes. Every confirmed stay includes a printable booking receipt and full stay history inside My Ollur.',
          },
        ],
      },
      {
        name: 'Tiago Santos',
        role: 'Programming & Partnerships Host',
        avatarTone: 'stone',
        qa: [
          {
            question: 'When are house dinners held?',
            answer: 'Every Wednesday and Sunday evening — sign up inside the Events Calendar so we set enough plates.',
          },
          {
            question: 'How flexible are check-in dates?',
            answer: 'Choose monthly, 90-day, or short flexible stays right on the room card — no rigid annual leases.',
          },
        ],
      },
    ],
  },
};
