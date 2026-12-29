import type { Property } from '../types';
import { getLocationHistory } from './locationHistory';

export interface HouseIdeal {
  title: string;
  note: string;
}

export interface ProgrammingExperience {
  tag: 'Ritual' | 'Cohort' | 'Culture' | 'Field';
  title: string;
  schedule: string;
  description: string;
}

export interface LocationCultureProfile {
  houseArchetype: string;
  inspiredBy: string;
  manifestoTitle: string;
  paragraphs: string[];
  whoLivesHere: string[];
  ideals: HouseIdeal[];
  programmingIntro: string;
  experiences: ProgrammingExperience[];
  seasonalMoments: Array<{ season: string; title: string; note: string }>;
}

const BESPOKE_CULTURE: Record<string, LocationCultureProfile> = {
  KLA: {
    houseArchetype: 'Student Build & Research House',
    inspiredBy: 'Inspired by Makerere’s century-old tradition of scholars building institutions',
    manifestoTitle: 'A home where East Africa’s next generation ships together.',
    paragraphs: [
      'Kampala Kikoni is a home for builders, researchers, and student founders — as much a practical engineering lab as it is a welcoming residence. We believe Africa’s next defining companies and civic tools will be built by ambitious young people living, debating, and shipping side by side just five minutes from Makerere’s main gate.',
      'Inspired by the intellectual energy that shaped Makerere Hill over the past century, we pair calm sleep pods, uninterrupted solar power, and fast internet with a house culture of relentless generosity. Our residents are part of the broader Ollur network — a global guild of homes across 43 cities and 10 regions where one card and membership follow you wherever you go.',
    ],
    whoLivesHere: ['CS Students', 'Fintech Engineers', 'Agritech Researchers', 'First-Time Founders'],
    ideals: [
      { title: 'Show your work weekly', note: 'Every Thursday we demo imperfect prototypes over dinner so momentum beats perfectionism.' },
      { title: 'Power the person beside you', note: 'Senior builders mentor juniors through coursework, interviews, and first product launches.' },
      { title: 'Build for real streets', note: 'We test ideas right outside our gate — mobile money, energy, transit, and local trade.' },
    ],
    programmingIntro:
      'Life at Kikoni moves on a steady weekly rhythm designed to turn curious students into confident shippers — without burning out.',
    experiences: [
      {
        tag: 'Ritual',
        title: 'Thursday Ship-It Demo Night',
        schedule: 'Every Thursday · 18:00',
        description: 'Three-minute live demos in the solar work lounge followed by candid feedback from peers, alumni, and visiting founders.',
      },
      {
        tag: 'Cohort',
        title: '90-Day Builder Fellowship',
        schedule: 'Quarterly intake · Jan, Apr, Jul, Oct',
        description: 'Structured peer accountability, weekly office hours, and demo-day intros for residents shipping an MVP or thesis project.',
      },
      {
        tag: 'Culture',
        title: 'Sunday Long-Table Dinner',
        schedule: 'Every Sunday · 19:00',
        description: 'Shared Ugandan and international dishes where new arrivals meet housemates, share life stories, and form study groups.',
      },
      {
        tag: 'Field',
        title: 'Makerere & Solar Lab Walks',
        schedule: 'Alternate Saturdays · 08:00',
        description: 'Guided walks to university labs, local markets, and off-grid energy installations around Kampala.',
      },
    ],
    seasonalMoments: [
      { season: 'January · July', title: 'East Africa Exchange Cohort', note: 'Swap pods with residents traveling from Nairobi, Kigali, Dar es Salaam, and Zanzibar.' },
      { season: 'November', title: 'Kampala Open House & Showcase', note: 'A full-day festival welcoming local universities, bootcamps, and employers into the lounge.' },
    ],
  },
  NBO: {
    houseArchetype: 'Fintech & Climate Builder House',
    inspiredBy: 'Inspired by Nairobi’s M-Pesa era of leapfrog invention',
    manifestoTitle: 'Where bold infrastructure builders meet their future co-founders.',
    paragraphs: [
      'Nairobi Kilimani is a home for fintech engineers, climate-tech operators, and ambitious researchers — equal parts calm focus sanctuary and East Africa’s living room for cross-border founders. We believe leapfrog innovation happens fastest when smart, curious young people share the same dinner table and broadband line.',
      'Rooted in the spirit of the Silicon Savannah, the house brings together builders working on payments, e-mobility, solar access, and AI right beside Karura’s urban canopy. Through the wider Ollur network, residents stay seamlessly connected to sister houses from Lagos and Cape Town to Hamburg, Bengaluru, and New York.',
    ],
    whoLivesHere: ['Fintech Builders', 'Climate Scientists', 'Product Designers', 'Visiting Fellows'],
    ideals: [
      { title: 'Leapfrog by default', note: 'Don’t copy legacy playbooks — design systems suited for mobile-first, high-growth cities.' },
      { title: 'Honest operator talk', note: 'Trade vanity metrics for transparent conversations on unit economics, distribution, and craft.' },
      { title: 'Forest resets matter', note: 'Deep thinking needs fresh air — Saturday trail mornings keep the house grounded and sharp.' },
    ],
    programmingIntro:
      'Programming in Kilimani blends practical operator workshops with morning nature resets and East Africa’s friendliest founder dinners.',
    experiences: [
      {
        tag: 'Ritual',
        title: 'Ngong Road Coffee Briefings',
        schedule: 'Tuesdays · 08:30',
        description: 'Fast 45-minute morning circles sharing open roles, grants, fellowship deadlines, and customer leads.',
      },
      {
        tag: 'Cohort',
        title: 'Fintech & Climate Sprint Labs',
        schedule: 'Bi-weekly Friday · 17:30',
        description: 'Deep-dive workshops tackling M-Pesa rails, carbon MRV, pay-as-you-go solar, and last-mile logistics.',
      },
      {
        tag: 'Culture',
        title: 'Pan-African Founder Salons',
        schedule: 'Monthly Thursday · 19:00',
        description: 'Intimate fireside chats with visiting operators flying between Europe, the Gulf, and the continent.',
      },
      {
        tag: 'Field',
        title: 'Karura Forest Trail Mornings',
        schedule: 'Every Saturday · 07:00',
        description: 'Group trail walks and runs through Nairobi’s lush canopy before the weekend deep-work hours begin.',
      },
    ],
    seasonalMoments: [
      { season: 'March', title: 'East Africa Fintech Week House', note: 'Open lounge seating, pop-up talks, and dinners for visiting founders and product leads.' },
      { season: 'September', title: 'Climate Builders Retreat', note: 'Field visits linking software engineers with real-world solar and e-mobility teams.' },
    ],
  },
  LOS: {
    houseArchetype: 'High-Velocity Tech & Creator House',
    inspiredBy: 'Inspired by Yaba’s unstoppable generation of payments & media pioneers',
    manifestoTitle: 'Unapologetic ambition, relentless shipping, and real brotherhood.',
    paragraphs: [
      'Lagos Yaba is a home for high-velocity engineers, fintech operators, and creative technologists who thrive on energy and execution. We believe West Africa’s defining products are forged when talented young people live close enough to test ideas at midnight and ship them by sunrise.',
      'Anchored inside historic Yabacon Valley beside UNILAG, this house offers rare calm inside Africa’s boldest megacity: guaranteed solar power, fibre backup, good food, and peers who match your pace. And through Ollur’s global network, Lagos stays directly linked to London, Accra, São Paulo, and beyond.',
    ],
    whoLivesHere: ['Backend Engineers', 'Creator Technologists', 'Payments Founders', 'Indie Designers'],
    ideals: [
      { title: 'Velocity with depth', note: 'Move fast on experiments, stay disciplined on reliability and security.' },
      { title: 'Zero excuses on uptime', note: 'Solar power and fibre mean the environment matches the strength of your ambition.' },
      { title: 'Lift as you climb', note: 'Every cohort opens doors for younger students stepping into Yaba for the first time.' },
    ],
    programmingIntro:
      'Every week in Yaba is tuned to channel Lagos’s famous energy into shipped products, sharper taste, and lasting friendships.',
    experiences: [
      {
        tag: 'Ritual',
        title: 'Friday Ship-It Showcases',
        schedule: 'Every Friday · 18:00',
        description: 'High-energy demo night where residents show live code, revenue milestones, or fresh design systems.',
      },
      {
        tag: 'Cohort',
        title: 'Open-Source & AI Build Nights',
        schedule: 'Wednesdays · 19:00',
        description: 'Pair-programming sessions building developer tooling, local-language models, and payment SDKs.',
      },
      {
        tag: 'Culture',
        title: 'Afro-Creative Supper Club',
        schedule: 'Bi-weekly Saturday · 19:30',
        description: 'Dinners pairing tech builders with filmmakers, musicians, and visual artists from across the city.',
      },
      {
        tag: 'Field',
        title: 'Island Gallery & Music Walks',
        schedule: 'Monthly Sunday',
        description: 'Group trips exploring Lekki art spaces, bookshops, and Lagos’s independent live music scene.',
      },
    ],
    seasonalMoments: [
      { season: 'February', title: 'West Africa Payments Jam', note: '48-hour weekend hackathon uniting Yaba, Abuja, Accra, and Dakar builders.' },
      { season: 'December', title: 'Detty December Homecoming Salon', note: 'Returning diaspora founders and local builders share one roof and long table.' },
    ],
  },
  HAM: {
    houseArchetype: 'Modern Hanseatic Guild House',
    inspiredBy: 'Inspired by Hamburg’s 1189 Free Imperial Port & merchant guild halls',
    manifestoTitle: 'Old port-city trust, rebuilt for borderless founders.',
    paragraphs: [
      'Hamburg HafenCity is a home for global founders, maritime technologists, and climate engineers — modeled directly on the medieval Hanseatic League that connected independent port cities through shared trust, open trade, and mutual hospitality.',
      'Inside restored red-brick warehouse surroundings along the Elbe, we believe the future of trade and climate technology belongs to diverse crews collaborating across continents. Residents live steps from historic canals while belonging to the broader Ollur network linking Europe seamlessly with Africa, Asia, and the Americas.',
    ],
    whoLivesHere: ['Maritime Engineers', 'Climate Founders', 'Visiting Fellows', 'Systems Architects'],
    ideals: [
      { title: 'Hospitality builds trade', note: 'Like medieval guild houses, a warm meal and safe roof turn strangers into lifelong allies.' },
      { title: 'Precision & longevity', note: 'Favor durable systems, clean engineering, and calm focus over fleeting hype.' },
      { title: 'Bridge North & South', note: 'Intentionally seat European operators beside founders from Africa, South Asia, and LatAm.' },
    ],
    programmingIntro:
      'Hamburg’s programming revives classic guild traditions: shared meals, candid peer trade craft, and practical cross-border collaborations.',
    experiences: [
      {
        tag: 'Ritual',
        title: 'Hanseatic Guild Evenings',
        schedule: 'Every Thursday · 18:30',
        description: 'Long-table briefings pairing visiting international builders with German operators, engineers, and mentors.',
      },
      {
        tag: 'Cohort',
        title: 'Port & Green Energy Labs',
        schedule: 'Monthly · 17:30',
        description: 'Working sessions exploring decarbonized shipping, wind tech, and global supply-chain software.',
      },
      {
        tag: 'Culture',
        title: 'Sunday Harbor Coffee Club',
        schedule: 'Every Sunday · 10:30',
        description: 'Slow weekend mornings over specialty coffee, newspapers, and quiet architectural sketching.',
      },
      {
        tag: 'Field',
        title: 'Speicherstadt & Dock Walks',
        schedule: 'Alternate Saturdays · 10:00',
        description: 'Trace 800 years of maritime engineering, canal bridges, and warehouse conversion design.',
      },
    ],
    seasonalMoments: [
      { season: 'May', title: 'Hanseatic Spring Gathering', note: 'Delegations from Tallinn, Rotterdam, London, and Lisbon convene along the Elbe.' },
      { season: 'October', title: 'Global Founders Cross-Corridor Week', note: 'Bridge sessions connecting European industry leaders with African and Asian startups.' },
    ],
  },
  TLL: {
    houseArchetype: 'Digital Republic Builder House',
    inspiredBy: 'Inspired by medieval Baltic guilds & Estonia’s borderless e-Residency ethos',
    manifestoTitle: 'Small city, high trust, borderless ambition.',
    paragraphs: [
      'Tallinn Kalamaja is a home for systems engineers, gov-tech thinkers, and indie founders who value quiet focus, radical transparency, and digital freedom. We believe small, tightly bonded houses outperform sprawling corporate campuses every single time.',
      'Inspired by both Tallinn’s 1285 Hanseatic merchant guilds and Estonia’s modern digital-first society, residents gather inside warm timber-framed rooms to build borderless software — then reset in Baltic saunas and icy harbors. One Ollur membership connects this calm northern sanctuary to 42 sister houses worldwide.',
    ],
    whoLivesHere: ['Indie SaaS Founders', 'Security Engineers', 'GovTech Researchers', 'Designers'],
    ideals: [
      { title: 'Default to digital trust', note: 'Keep bureaucracy minimal so small teams can move like global institutions.' },
      { title: 'Calm hours protect craft', note: 'Uninterrupted morning deep-work blocks are sacred inside the lounge.' },
      { title: 'Heat, cold, repeat', note: 'Weekly Baltic sauna and sea plunges keep clarity and camaraderie high through every season.' },
    ],
    programmingIntro:
      'Kalamaja’s calendar balances intense software craftsmanship with Nordic-Baltic recovery rituals.',
    experiences: [
      {
        tag: 'Ritual',
        title: 'Candlelit Deep-Work Mornings',
        schedule: 'Mon – Thu · 09:00–12:30',
        description: 'Phone-free focus blocks in the main lounge with pour-over coffee and crisp daylight.',
      },
      {
        tag: 'Cohort',
        title: 'Borderless Company Clinics',
        schedule: 'Bi-weekly · 18:00',
        description: 'Practical guidance on e-Residency, international billing, compliance, and lean SaaS growth.',
      },
      {
        tag: 'Culture',
        title: 'Friday Harbor Sauna & Plunge',
        schedule: 'Every Friday · 18:00',
        description: 'Traditional Baltic steam sauna and brisk sea dip followed by warm soup back at the house.',
      },
      {
        tag: 'Field',
        title: 'Medieval Guildhall History Walks',
        schedule: 'Monthly Saturday · 11:00',
        description: 'Discover the original stone merchant houses that powered Europe’s early trade routes.',
      },
    ],
    seasonalMoments: [
      { season: 'June', title: 'White Nights Indie Sprint', note: 'Two weeks of long sunlit evenings shipping products and hosting rooftop dinners.' },
      { season: 'January', title: 'Winter Focus Residency', note: 'Cozy distraction-free term built for finishing ambitious books, repos, or launches.' },
    ],
  },
  LIS: {
    houseArchetype: 'Atlantic Creative Technologists House',
    inspiredBy: 'Inspired by Lisbon’s sunlit ocean crossroads of explorers and artists',
    manifestoTitle: 'Where global creators meet between three continents.',
    paragraphs: [
      'Lisbon Ribeira is a home for creative technologists, remote founders, and cultural builders — equal parts human connection hub and sunlit European studio. We believe the best ideas emerge when engineers, writers, and designers slow down enough to think clearly together.',
      'Steps from the Tagus riverfront where Atlantic routes have met for five centuries, our house intentionally mixes Latin American, African, Asian, and European residents under one tiled roof. Part of the global Ollur network, Lisbon is the sunlit hinge linking West Africa, Brazil, and Northern Europe.',
    ],
    whoLivesHere: ['Creative Technologists', 'Remote Engineers', 'Product Storytellers', 'Climate Builders'],
    ideals: [
      { title: 'Cross-cultural by design', note: 'Every dinner table mixes languages, hemispheres, and lived perspectives.' },
      { title: 'Warmth beats hustle theater', note: 'Build seriously without losing joy, music, sunlight, or real friendship.' },
      { title: 'Share the craft', note: 'Host open critiques across code, film, typography, and product strategy.' },
    ],
    programmingIntro:
      'Sunlit mornings on the coast, focused afternoons in the lounge, and golden-hour conversations overlooking the Tagus.',
    experiences: [
      {
        tag: 'Ritual',
        title: 'Miradouro Sunset Check-Ins',
        schedule: 'Every Friday · 18:30',
        description: 'Gather on Lisbon’s hilltop viewpoints to celebrate weekly wins and welcome newly arrived fellows.',
      },
      {
        tag: 'Cohort',
        title: 'Cross-Atlantic Founder Table',
        schedule: 'Thursdays · 19:30',
        description: 'Hosted dinners connecting Brazilian, West African, and European startups exploring new markets.',
      },
      {
        tag: 'Culture',
        title: 'Art, Print & Type Salons',
        schedule: 'Bi-weekly · 18:00',
        description: 'Hands-on creative sessions celebrating visual design, zines, and digital storytelling.',
      },
      {
        tag: 'Field',
        title: 'Caparica Surf & Beach Days',
        schedule: 'Alternate Saturdays · 08:30',
        description: 'Shared morning rides to Atlantic surf breaks followed by late lunch back in Ribeira.',
      },
    ],
    seasonalMoments: [
      { season: 'April', title: 'Three-Continents Gathering', note: 'A week of salons uniting Dakar, São Paulo, Casablanca, Porto, and Lisbon alumni.' },
      { season: 'November', title: 'Autumn Demo & Open House', note: 'Quiet side-events and hearty dinners during Lisbon’s busy global tech week.' },
    ],
  },
  BLR: {
    houseArchetype: 'Deep-Tech & Engineering Craft House',
    inspiredBy: 'Inspired by Bengaluru’s scientific research culture & hacker garages',
    manifestoTitle: 'High craft, sharp debate, and filter-coffee rigor.',
    paragraphs: [
      'Bengaluru Indiranagar is a home for systems engineers, AI researchers, and ambitious young founders — as much an intellectual reading room as it is a modern coliving house. We believe great technical breakthroughs happen when curious minds argue kindly over whiteboards and late-night code.',
      'Rooted in the Garden City’s long scientific heritage, this house keeps distractions low and technical signal remarkably high. Residents plug straight into Bengaluru’s energetic startup scene while belonging to the global Ollur network across 43 cities and 10 regions.',
    ],
    whoLivesHere: ['AI Researchers', 'Systems Engineers', 'DevTools Founders', 'Design Engineers'],
    ideals: [
      { title: 'First-principles curiosity', note: 'Read the papers, run the benchmarks, and understand the stack all the way down.' },
      { title: 'Generous peer review', note: 'Strong opinions delivered with warmth make every builder in the house better.' },
      { title: 'Build for global scale', note: 'Ship developer tools, infrastructure, and products that travel effortlessly worldwide.' },
    ],
    programmingIntro:
      'Sharp technical discourse by night, filter-coffee park loops by morning, and a calm roof built for shipping.',
    experiences: [
      {
        tag: 'Ritual',
        title: 'Peak Bengaluru Demo Nights',
        schedule: 'Every Friday · 19:00',
        description: 'Live demos of AI tools, open-source libraries, and consumer apps — zero slide decks allowed.',
      },
      {
        tag: 'Cohort',
        title: 'Systems & AI Paper Club',
        schedule: 'Wednesdays · 19:30',
        description: 'Small whiteboard sessions dissecting foundational papers and practical inference engineering.',
      },
      {
        tag: 'Culture',
        title: 'Chai & Craft Critiques',
        schedule: 'Bi-weekly · 18:00',
        description: 'Typography, motion polish, and interface reviews bringing engineers and designers together.',
      },
      {
        tag: 'Field',
        title: 'Cubbon Park Runs & Dosas',
        schedule: 'Every Saturday · 06:30',
        description: 'Bengaluru’s beloved morning ritual combining fresh canopy air with crisp breakfast debates.',
      },
    ],
    seasonalMoments: [
      { season: 'February', title: 'South Asia Open-Source Sprint', note: 'Week-long build festival uniting Bengaluru, Mumbai, Colombo, and Singapore hubs.' },
      { season: 'August', title: 'Indiranagar Builders Homecoming', note: 'Annual alumni reunion celebrating shipped startups, papers, and open libraries.' },
    ],
  },
  TYO: {
    houseArchetype: 'Craft, Robotics & Design Residence',
    inspiredBy: 'Inspired by Edo-era artisan guilds & Japanese precision craft',
    manifestoTitle: 'Where quiet mastery meets future technology.',
    paragraphs: [
      'Tokyo Shibuya is a home for creative technologists, robotics engineers, and industrial designers — as much a calm design atelier as it is a global residence. We believe the most memorable products fuse enduring craft with fearless technical curiosity.',
      'Drawing from centuries of Edo artisan workshops tucked right beside Shibuya’s contemporary energy, the house celebrates intentional living, spotless shared spaces, and late-night making. As a flagship member of the Ollur network, Tokyo links East Asian makers with builders across all 10 global regions.',
    ],
    whoLivesHere: ['Robotics Builders', 'Industrial Designers', 'AI Engineers', 'Visual Artists'],
    ideals: [
      { title: 'Details carry soul', note: 'Care deeply about tactile polish, calm lighting, and thoughtful ergonomics in everything you build.' },
      { title: 'Quiet respect unlocks focus', note: 'Clean shared tools and calm mornings help everyone produce their best life’s work.' },
      { title: 'Show prototypes, not promises', note: 'Bring physical mockups, live builds, and honest experiments to the weekly table.' },
    ],
    programmingIntro:
      'Designed around Tokyo’s unmistakable rhythm of morning serenity, exacting craftsmanship, and joyful evening hospitality.',
    experiences: [
      {
        tag: 'Ritual',
        title: 'Craft & Hardware Showcases',
        schedule: 'Thursdays · 18:30',
        description: 'Intimate show-and-tell featuring PCBs, physical prototypes, generative visuals, and AI tools.',
      },
      {
        tag: 'Cohort',
        title: 'Kissa Deep-Focus Sundays',
        schedule: 'Sundays · 09:00–12:00',
        description: 'Analog-inspired reading, sketching, and coding mornings with pour-over coffee and soft vinyl.',
      },
      {
        tag: 'Culture',
        title: 'Izakaya Small-Table Dinners',
        schedule: 'Fridays · 19:30',
        description: 'Intimate 8-person neighborhood dinners linking visiting fellows with local Japanese builders.',
      },
      {
        tag: 'Field',
        title: 'Yoyogi & Studio Walks',
        schedule: 'Tue & Thu · 07:30',
        description: 'Morning walks past Meiji Shrine paired with visits to independent workshops and bookshops.',
      },
    ],
    seasonalMoments: [
      { season: 'April', title: 'Sakura Makers Week', note: 'Cross-city creative residency welcoming designers and engineers from Seoul, Taipei, and Singapore.' },
      { season: 'October', title: 'Tokyo Craft & Tech Salon', note: 'Open exhibition showcasing prototypes built inside the house throughout the year.' },
    ],
  },
  NYC: {
    houseArchetype: 'Creative Technologists & Media House',
    inspiredBy: 'Inspired by historic downtown studios & Brooklyn waterfront workshops',
    manifestoTitle: 'A home for ambitious builders shipping on a global stage.',
    paragraphs: [
      'Brooklyn Dumbo is a home for creative technologists, AI engineers, and ambitious storytellers — as much a high-output studio lab as it is a supportive residence. We believe the future is shaped by young people from every corner of the world working closely under one roof.',
      'Inspired by the fearless experimentation of classic downtown New York workshops and waterfront print lofts, our house brings engineers, researchers, and artists together right across the river from Manhattan. As Ollur’s North American flagship, it welcomes fellows rotating in from Nairobi, Lagos, Lisbon, Bengaluru, Tokyo, and Medellín.',
    ],
    whoLivesHere: ['Engineers', 'Researchers', 'Artists & Filmmakers', 'Global Founders'],
    ideals: [
      { title: 'Raise the ceiling together', note: 'Living beside people aiming high naturally expands what you dare to build.' },
      { title: 'Cross-pollinate disciplines', note: 'Seat researchers beside filmmakers and founders — breakthroughs happen at the edges.' },
      { title: 'World-citizen humility', note: 'New York is loudest when it listens carefully to talent arriving from everywhere.' },
    ],
    programmingIntro:
      'High-signal demos, bridge runs at dawn, and diaspora salons connecting global talent directly into New York’s ecosystem.',
    experiences: [
      {
        tag: 'Ritual',
        title: 'Waterfront Demo Evenings',
        schedule: 'Every Thursday · 18:30',
        description: 'Sharp live demos uniting residents with NYC product leaders, researchers, and visiting founders.',
      },
      {
        tag: 'Cohort',
        title: 'Global Diaspora Salons',
        schedule: 'Bi-weekly · 19:00',
        description: 'Focused dinners connecting African, LatAm, Asian, and European founders building in America.',
      },
      {
        tag: 'Culture',
        title: 'Research & Art Reading Nights',
        schedule: 'Tuesdays · 19:30',
        description: 'Equal parts AI paper club and creative film/design critique in the evening lounge.',
      },
      {
        tag: 'Field',
        title: 'Brooklyn Bridge Dawn Runs',
        schedule: 'Tue & Thu · 06:45',
        description: 'Cross the East River as the skyline wakes before heading back to focused deep-work desks.',
      },
    ],
    seasonalMoments: [
      { season: 'May', title: 'Americas Guild Summit', note: 'Bringing together builders from Austin, Medellín, São Paulo, and Brooklyn for one intensive week.' },
      { season: 'September', title: 'UNGA & Climate Week Salon', note: 'Intimate roundtables welcoming civic leaders, researchers, and climate founders.' },
    ],
  },
  MDE: {
    houseArchetype: 'Urban Design & Remote Builders House',
    inspiredBy: 'Inspired by Medellín’s civic architecture & mountain valley resilience',
    manifestoTitle: 'Springlight focus and bold community optimism.',
    paragraphs: [
      'Medellín El Poblado is a home for remote engineers, urban designers, and Latin American founders — blending sunlit mountain calm with a deeply optimistic culture of reinvention. We believe environments built around beauty, openness, and transit access unlock extraordinary human potential.',
      'Inspired by the city’s celebrated public libraries and civic transformation, the house connects bilingual builders working across US, European, and regional time zones. Residents belong seamlessly to the wider Ollur network — able to hop to Austin, São Paulo, Lisbon, or Cape Town with one card.',
    ],
    whoLivesHere: ['Remote Engineers', 'LatAm Founders', 'Urban Designers', 'Product Marketers'],
    ideals: [
      { title: 'Optimism through action', note: 'Great neighborhoods are shaped by citizens and builders who care enough to show up.' },
      { title: 'Bilingual warmth', note: 'Every table welcomes both Spanish and English speakers equally.' },
      { title: 'Sustainable rhythm', note: 'Deep daytime shipping paired with fresh mountain air and evening connection.' },
    ],
    programmingIntro:
      'Year-round spring weather turns Medellín into an effortless indoor–outdoor campus of coffee, code, and valley hikes.',
    experiences: [
      {
        tag: 'Ritual',
        title: 'Rooftop Coffee & Coding',
        schedule: 'Wednesdays · 09:00',
        description: 'Colombian specialty pour-overs and collaborative focus blocks overlooking the green Aburrá Valley.',
      },
      {
        tag: 'Cohort',
        title: 'ES / EN Founder Exchanges',
        schedule: 'Thursdays · 18:30',
        description: 'Bilingual demos pairing Colombian engineering squads with visiting global operators.',
      },
      {
        tag: 'Culture',
        title: 'Neighborhood Design Salons',
        schedule: 'Bi-weekly · 18:00',
        description: 'Conversations exploring architecture, community mobility, and digital public goods.',
      },
      {
        tag: 'Field',
        title: 'Andes Trail & Cable-Car Tours',
        schedule: 'Alternate Sundays',
        description: 'Explore hillside libraries, scenic metro lines, and misty mountain trails outside the valley.',
      },
    ],
    seasonalMoments: [
      { season: 'March', title: 'Andes Remote Residency', note: 'Month-long spring cohort for designers, writers, and software engineers.' },
      { season: 'August', title: 'Feria & Builders Open Table', note: 'Celebrating Colombian culture alongside visiting founders from across the Americas.' },
    ],
  },
  SIN: {
    houseArchetype: 'APAC Crossroads & Deep-Tech House',
    inspiredBy: 'Inspired by historic Straits shophouses & Singapore’s global maritime trust',
    manifestoTitle: 'Asia’s sunlit switchboard for ambitious builders.',
    paragraphs: [
      'Singapore Kampong Glam is a home for deep-tech founders, biotech researchers, and APAC operators — tucked inside colorful heritage shophouses along the crossroads of the eastern seas. We believe ambitious young people thrive best where cultures mix effortlessly and infrastructure never gets in the way.',
      'Drawing from Singapore’s heritage as an open entrepôt welcoming traders from India, China, Arabia, and Europe, this Tier 3 flagship serves as the calm, zero-friction connector across Southeast Asia, East Asia, South Asia, and Africa inside the Ollur global network.',
    ],
    whoLivesHere: ['Deep-Tech Founders', 'Bio & Climate Researchers', 'APAC Operators', 'Design Engineers'],
    ideals: [
      { title: 'Open crossroads ethos', note: 'Welcome talent from every hemisphere with equal warmth and high standards.' },
      { title: 'Efficiency creates freedom', note: 'Clean systems and swift transit free up energy for work that truly matters.' },
      { title: 'Bridge regional markets', note: 'Translate bold ideas smoothly across ASEAN, India, Japan, and Europe.' },
    ],
    programmingIntro:
      'Focused cross-market operator briefs balanced with hawker food traditions and waterfront skyline runs.',
    experiences: [
      {
        tag: 'Ritual',
        title: 'Deep-Tech & APAC Briefs',
        schedule: 'Thursdays · 18:30',
        description: 'Tactical conversations on scaling hardware, fintech, and AI across diverse Asian markets.',
      },
      {
        tag: 'Cohort',
        title: 'ASEAN Market Entry Labs',
        schedule: 'Monthly weekend',
        description: 'Peer sprints linking founders from Jakarta, Saigon, Bangkok, Bengaluru, and Singapore.',
      },
      {
        tag: 'Culture',
        title: 'Friday Hawker Table',
        schedule: 'Every Friday · 19:00',
        description: 'Shared heritage street-food walks turning strangers from five continents into friends.',
      },
      {
        tag: 'Field',
        title: 'Marina Bay & Shophouse Loops',
        schedule: 'Tue & Sat · 07:30 / 19:00',
        description: 'Scenic waterfront runs and guided architectural walks through historic Kampong Glam.',
      },
    ],
    seasonalMoments: [
      { season: 'June', title: 'APAC Builders Forum', note: 'Annual gathering linking Southeast, South, and East Asian Ollur houses.' },
      { season: 'September', title: 'Night Race Crossroads Salon', note: 'Open dinners welcoming visiting founders and partners passing through the straits.' },
    ],
  },
  CPT: {
    houseArchetype: 'Studio, Climate & Outdoor Builders House',
    inspiredBy: 'Inspired by Woodstock’s restored textile mills & Table Bay’s meeting of oceans',
    manifestoTitle: 'High focus under the mountain, bold craft inside the mills.',
    paragraphs: [
      'Cape Town Woodstock is a home for product designers, climate-tech builders, and ambitious engineers — as much a sunlit creative lab as it is a restored community residence. We believe great products come from healthy humans who climb mountains at dawn and ship crisp software all afternoon.',
      'Anchored inside historic mill spaces where two oceans and European time zones meet, our flagship blends Southern Africa’s finest studio craft with warm hospitality. Residents stay seamlessly plugged into the broader Ollur network across 43 cities and 10 regions.',
    ],
    whoLivesHere: ['Product Designers', 'SaaS Engineers', 'Climate Builders', 'Creative Directors'],
    ideals: [
      { title: 'Strong body, sharp mind', note: 'Outdoor movement isn’t a break from building — it fuels clarity and longevity.' },
      { title: 'Taste is a superpower', note: 'Pair reliable engineering with refined visual, spatial, and editorial craft.' },
      { title: 'Two oceans, one table', note: 'Bridge African market insight with global design and European time zones.' },
    ],
    programmingIntro:
      'Woodstock runs on sunrise hikes, millhouse demos, and late-open art evenings built for deep connection.',
    experiences: [
      {
        tag: 'Ritual',
        title: 'Millhouse Demo Evenings',
        schedule: 'Every Thursday · 18:00',
        description: 'Honest product teardowns and live demos from indie makers and venture-backed teams alike.',
      },
      {
        tag: 'Cohort',
        title: 'Southern Africa Product Sprint',
        schedule: 'Quarterly · 6 weeks',
        description: 'Intensive peer cohort pairing designers, engineers, and growth leads to ship v1 together.',
      },
      {
        tag: 'Culture',
        title: 'First Thursdays Art Walk',
        schedule: '1st Thursday monthly',
        description: 'Group walk across Woodstock and CBD galleries, bookshops, and listening rooms.',
      },
      {
        tag: 'Field',
        title: 'Lion’s Head Sunrise Hikes',
        schedule: 'Wednesdays · 05:45',
        description: 'Start mid-week above the clouds with coffee at the summit before morning standups.',
      },
    ],
    seasonalMoments: [
      { season: 'February', title: 'Summer Design & Surf Retreat', note: 'Peak-season creative sprint welcoming builders escaping northern winters.' },
      { season: 'November', title: 'Cape Town Innovation Week House', note: 'Open courtyard salons, founder breakfasts, and evening showcases.' },
    ],
  },
};

export function getLocationCulture(property: Property): LocationCultureProfile {
  if (BESPOKE_CULTURE[property.code]) {
    return BESPOKE_CULTURE[property.code];
  }

  const history = getLocationHistory(property);
  const tagLine = history.ignitionTags.join(', ');
  const act = history.activities;

  return {
    houseArchetype: `${property.country} Builder Residence`,
    inspiredBy: `Inspired by ${history.eraBadge} — ${property.city}’s legacy of open exchange`,
    manifestoTitle: `A home in ${property.city} for ambitious young builders working closely together.`,
    paragraphs: [
      `${property.name} is a home for creative technologists, students, and young founders — as much a collaborative build lab as it is a calm, welcoming residence. We believe the future of ${property.countryName} and the wider world will be built by curious, ambitious people living, debating, and shipping side by side.`,
      `Inspired by ${property.city}’s living heritage (${history.eraBadge}), the house blends reliable solar power, high-speed internet, and shared meals with an intentional culture centered on ${tagLine.toLowerCase()}. Our residents are part of the broader Ollur network — a global guild of homes across 43 cities and 10 regions where one card and membership travel with you everywhere.`,
    ],
    whoLivesHere: ['Engineers', 'Researchers', 'Students', 'Designers & Founders'],
    ideals: [
      {
        title: 'Human collaboration first',
        note: `Living closely with peers in ${property.city} sparks friendships, insights, and ventures you never find working alone.`,
      },
      {
        title: 'Craft & real momentum',
        note: 'We favor working prototypes, honest peer feedback, and steady weekly progress over empty hype.',
      },
      {
        title: 'Rooted locally, linked globally',
        note: `Learn deeply from ${property.countryName} while staying one tap away from 42 sister houses across 10 regions.`,
      },
    ],
    programmingIntro: `Every week at ${property.name} follows a warm, predictable cadence mixing deep focus, hands-on demos, shared meals, and neighborhood exploration.`,
    experiences: [
      {
        tag: 'Ritual',
        title: act[0]?.title || 'Weekly Demo Night',
        schedule: act[0]?.cadence || 'Every Thursday · 18:00',
        description: act[0]?.description || `Live demos and honest feedback inside the ${property.name} lounge.`,
      },
      {
        tag: 'Cohort',
        title: `${property.city} 90-Day Sprint Track`,
        schedule: 'Quarterly intake · Jan, Apr, Jul, Oct',
        description: `Structured goal-setting, peer accountability, and cross-corridor introductions for residents shipping a project or launching a venture.`,
      },
      {
        tag: 'Culture',
        title: act[2]?.title || 'Sunday Long-Table Dinner',
        schedule: act[2]?.cadence || 'Every Sunday · 19:00',
        description: act[2]?.description || `Shared local and global plates bringing new arrivals together around one table.`,
      },
      {
        tag: 'Field',
        title: act[1]?.title || `${property.city} Heritage & Field Walk`,
        schedule: act[1]?.cadence || 'Alternate Saturdays · 09:00',
        description: act[1]?.description || `Step outside the house to explore the markets, landmarks, and builders shaping ${property.city}.`,
      },
    ],
    seasonalMoments: [
      {
        season: 'Quarterly',
        title: `${property.country} Corridor Exchange`,
        note: `Rotate stays smoothly between ${property.name} and sister houses across ${property.country}.`,
      },
      {
        season: 'Annual',
        title: `${property.city} Open House & Showcase`,
        note: 'Celebrate shipped projects, welcome local universities, and host visiting fellows from around the network.',
      },
    ],
  };
}
