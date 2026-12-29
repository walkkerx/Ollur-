import type { Property } from '../types';

export interface LocationActivityItem {
  title: string;
  cadence: string;
  description: string;
}

export interface LocationHistoryProfile {
  eraBadge: string;
  headline: string;
  heritageParagraph: string;
  tradeConnection: string;
  keyStats: Array<{ label: string; value: string }>;
  activities: LocationActivityItem[];
  ignitionTags: string[];
}

type PartialHistory = {
  eraBadge: string;
  headline: string;
  heritageParagraph: string;
  tradeConnection: string;
  keyStats: Array<{ label: string; value: string }>;
  activities: LocationActivityItem[];
  ignitionTags: string[];
};

const CITY_HISTORY: Record<string, PartialHistory> = {
  // East Africa
  KLA: {
    eraBadge: 'Est. 1922 · Makerere Hill',
    headline: 'From East Africa’s founding university hill to a software launchpad.',
    heritageParagraph:
      'Kikoni sits on the lively western flank of Makerere University — founded in 1922 as one of Africa’s oldest higher-education institutions. For a century, students, writers, and engineers arrived here from across the Great Lakes region to study, trade ideas, and launch civic institutions.',
    tradeConnection:
      'Today Kampala links landlocked inland commerce with Mombasa and Dar es Salaam ports, anchoring Ollur’s East Africa learning and fintech corridor.',
    keyStats: [
      { label: 'University Anchor', value: 'Makerere (1922)' },
      { label: 'Corridor Role', value: 'Launch Outpost' },
      { label: 'Active Sectors', value: 'EdTech · AgTech · Fintech' },
    ],
    activities: [
      { title: 'Makerere Capstone Nights', cadence: 'Every Thursday · 18:00', description: 'Live code reviews, prototype demos, and peer critique with final-year CS and engineering students.' },
      { title: 'Mobile Money API Sprints', cadence: 'Monthly weekend', description: 'Build payment, credit, and merchant tools tailored to Ugandan and cross-border East African rails.' },
      { title: 'Hillside Walking Loops', cadence: 'Saturday · 07:30', description: 'Guided morning walks across Makerere’s historic main hall, bookshops, and Kikoni street markets.' },
      { title: 'Solar & Hardware Lab', cadence: 'Bi-weekly · 16:00', description: 'Hands-on workshops covering off-grid inverter systems, IoT sensors, and repairable electronics.' },
    ],
    ignitionTags: ['University Corridor', 'Mobile Money Labs', 'Student Founders'],
  },
  KLA2: {
    eraBadge: 'Ntinda Stretch · Commercial Core',
    headline: 'Kampala’s independent office and startup avenue.',
    heritageParagraph:
      'Ntinda grew from quiet suburban hills north-east of central Kampala into one of Uganda’s busiest hubs for software agencies, design studios, co-working villas, and mid-stage startups.',
    tradeConnection:
      'Acting as the commercial counterpart to Kikoni, Ntinda connects junior campus talent directly with paying product teams and remote employers.',
    keyStats: [
      { label: 'District Character', value: 'Tech & Agency Row' },
      { label: 'Campus Format', value: 'Tier 2 Campus' },
      { label: 'Active Sectors', value: 'SaaS · Design · Remote Ops' },
    ],
    activities: [
      { title: 'Agency & Founder Mixers', cadence: 'Every Wednesday · 18:30', description: 'Cross-team networking linking local product studios with visiting Ollur founders.' },
      { title: 'Design Systems Critiques', cadence: 'Bi-weekly · 17:00', description: 'Portfolio and UI review circles led by senior product designers working across global time zones.' },
      { title: 'Kampala Street Food Walks', cadence: 'Friday · 19:00', description: 'Explore Ntinda’s rolex stands, roasteries, and evening courtyards with new arrivals.' },
      { title: 'Career & Interview Prep', cadence: 'Weekly · 10:00', description: 'Mock technical interviews and CV clinics for developers transitioning into remote global roles.' },
    ],
    ignitionTags: ['Commercial Hub', 'Design Guild', 'Remote Careers'],
  },
  NBO: {
    eraBadge: 'Silicon Savannah · Kilimani',
    headline: 'East Africa’s railway crossroads turned continental fintech capital.',
    heritageParagraph:
      'Born as a depot along the 1899 Uganda Railway, Nairobi quickly evolved into a commercial meeting point between the Indian Ocean coast and the Rift Valley. Kilimani now anchors the city’s highest density of venture funds, developer communities, and M-Pesa-era startups.',
    tradeConnection:
      'Nairobi serves as a central switching node between East Africa, the Gulf, Europe, and South Asia for both capital and engineering talent.',
    keyStats: [
      { label: 'City Origin', value: '1899 Rail Hub' },
      { label: 'Ecosystem Name', value: 'Silicon Savannah' },
      { label: 'Active Sectors', value: 'Fintech · Climate · AI' },
    ],
    activities: [
      { title: 'Fintech & M-Pesa Demo Days', cadence: 'Every 2nd Friday · 17:30', description: 'Open pitch and product-teardown evenings featuring early-stage founders and local operators.' },
      { title: 'Ngong Road Coffee Briefings', cadence: 'Tuesdays · 08:30', description: 'Informal morning standups sharing open engineering roles, grants, and accelerator deadlines.' },
      { title: 'Karura Forest Trail Runs', cadence: 'Saturdays · 07:00', description: 'Group outdoor runs and breathwork breaks inside one of the world’s largest urban forests.' },
      { title: 'Climate Tech Roundtables', cadence: 'Monthly · 18:00', description: 'Sessions with solar pay-as-you-go, e-mobility, and agri-logistics builders.' },
    ],
    ignitionTags: ['Fintech Capital', 'VC & Grants', 'E-Mobility'],
  },
  MBA: {
    eraBadge: '10th c. · Indian Ocean Port',
    headline: 'A thousand-year maritime gateway linking Swahili merchants and ocean trade.',
    heritageParagraph:
      'Mombasa Island has linked East Africa with Arabia, India, and Southeast Asia via monsoon dhow routes for over a millennium. Old Town coral-stone alleys, Fort Jesus, and bustling spice markets reflect centuries of cosmopolitan trade.',
    tradeConnection:
      'As East Africa’s primary deep-water seaport, Mombasa naturally connects maritime logistics, blue-economy startups, and coastal remote teams.',
    keyStats: [
      { label: 'Trade Heritage', value: '1,000+ yrs Port' },
      { label: 'Ocean Route', value: 'Monsoon Network' },
      { label: 'Active Sectors', value: 'Logistics · Blue Economy' },
    ],
    activities: [
      { title: 'Old Town Sketch & History Walks', cadence: 'Saturdays · 09:00', description: 'Explore carved Swahili doors, Fort Jesus bastions, and century-old merchant warehouses.' },
      { title: 'Supply-Chain Hack Sessions', cadence: 'Bi-weekly · 18:00', description: 'Tackle real port, customs, and cross-border freight bottlenecks with local logistics pros.' },
      { title: 'Oceanfront Sunrise Runs', cadence: 'Tue & Thu · 06:15', description: 'Start the workday early along the coastal breeze before the lounge fills.' },
      { title: 'Dhow Sunset Sail', cadence: 'Monthly Sunday', description: 'Community wind-down celebrating cohort demos on a traditional coastal dhow.' },
    ],
    ignitionTags: ['Maritime Port', 'Blue Economy', 'Heritage Quarter'],
  },
  KGL: {
    eraBadge: 'Land of a Thousand Hills',
    headline: 'Africa’s clean, walkable testbed for civic tech and green mobility.',
    heritageParagraph:
      'Perched across steep green ridges at the geographic heart of Africa, Kigali transformed rapidly over the past two decades into a regional benchmark for urban cleanliness, digital public infrastructure, and fast-moving startup pilots.',
    tradeConnection:
      'With visa-friendly access and Pan-African summit traffic, Kigali hosts founders from West, Central, and East Africa testing cross-border products.',
    keyStats: [
      { label: 'Hub Identity', value: 'Civic Testbed' },
      { label: 'Summit Traffic', value: 'Pan-African' },
      { label: 'Active Sectors', value: 'Mobility · Health · GovTech' },
    ],
    activities: [
      { title: 'Car-Free Sunday Bike & Walk', cadence: '1st & 3rd Sunday', description: 'Join thousands of Kigali residents exercising on traffic-free boulevards across the city.' },
      { title: 'Pan-African Founder Dinners', cadence: 'Fridays · 19:00', description: 'Long-table Rwandan meals bringing visiting fellows and Kigali operators together.' },
      { title: 'Kacyiru Policy & Tech Salons', cadence: 'Monthly · 18:00', description: 'Conversations on drone delivery, digital IDs, and continental free-trade execution.' },
      { title: 'Inema & Art Quarter Tours', cadence: 'Bi-weekly Saturday', description: 'Visit local galleries and craft studios shaping Kigali’s contemporary design voice.' },
    ],
    ignitionTags: ['Civic Tech', 'Drone & EV Pilots', 'Pan-African'],
  },
  DAR: {
    eraBadge: '19th c. · Haven of Peace Port',
    headline: 'A warm Indian Ocean harbor powering Tanzania’s rising builder scene.',
    heritageParagraph:
      'Meaning “Haven of Peace,” Dar es Salaam grew around its sheltered natural harbor along the Indian Ocean. Today Mikocheni, Msasani, and Kariakoo blend deep trading culture with a fast-growing community of young mobile engineers and creatives.',
    tradeConnection:
      'Dar anchors trade corridors into Zambia, DRC, Malawi, and Rwanda, making it a strategic hub for cross-border payments and commerce.',
    keyStats: [
      { label: 'Harbor Origin', value: '1862 Natural Bay' },
      { label: 'Regional Link', value: 'Central Corridor' },
      { label: 'Active Sectors', value: 'Commerce · Media · Energy' },
    ],
    activities: [
      { title: 'Bongo Tech & Design Nights', cadence: 'Thursdays · 18:00', description: 'Lightning talks from local mobile devs, illustrators, and Swahili digital storytellers.' },
      { title: 'Kariakoo Market Field Visits', cadence: 'Monthly Saturday', description: 'First-hand commerce research walking East Africa’s busiest wholesale market grid.' },
      { title: 'Msasani Bay Coffee Mornings', cadence: 'Wednesdays · 07:30', description: 'Early ocean-breeze meetups for remote workers and arriving cohort members.' },
      { title: 'Swahili Language Exchange', cadence: 'Tuesdays · 19:00', description: 'Casual practice pairing international builders with local housemates.' },
    ],
    ignitionTags: ['Port Commerce', 'Swahili Creative', 'Mobile Apps'],
  },
  ZNZ: {
    eraBadge: '15th c. · UNESCO Stone Town',
    headline: 'Historic spice-island crossroads reborn as a coastal sprint sanctuary.',
    heritageParagraph:
      'Stone Town’s winding coral-rag streets once sat at the center of Indian Ocean spice, textile, and cultural exchange between Africa, Oman, and India. Its layered architecture and walkable pace now draw creative teams seeking deep focus.',
    tradeConnection:
      'Directly across the channel from Dar es Salaam, Zanzibar hosts Ollur’s seasonal quarterly sprint retreats and cross-region founder gatherings.',
    keyStats: [
      { label: 'Heritage Status', value: 'UNESCO Old Town' },
      { label: 'Ollur Role', value: 'Sprint Retreat Hub' },
      { label: 'Active Sectors', value: 'Remote · Climate · Culture' },
    ],
    activities: [
      { title: 'Quarterly Builder Sprints', cadence: 'Every season · 1–2 wks', description: 'Intensive shipping weeks bringing together founders flying in from all 10 global regions.' },
      { title: 'Forodhani Evening Walks', cadence: 'Fridays · 18:30', description: 'Shared seafood, Zanzibar pizza, and community conversations beside the old harbor.' },
      { title: 'Sunrise Courtyard Yoga', cadence: 'Mon · Wed · Fri · 06:45', description: 'Restorative morning movement before deep-work blocks in the shaded lounge.' },
      { title: 'Spice Farm & Heritage Loops', cadence: 'Alternate Saturdays', description: 'Guided island excursions exploring agriculture, cloves, and centuries-old trade stories.' },
    ],
    ignitionTags: ['Coastal Sprint', 'UNESCO Heritage', 'Deep Work'],
  },

  // West & Central Africa
  LOS: {
    eraBadge: 'Yaba · “Yabacon Valley”',
    headline: 'West Africa’s high-velocity engineering and fintech powerhouse.',
    heritageParagraph:
      'Yaba sits at the heart of Lagos mainland beside the University of Lagos and historic railway workshops. Over the last decade it earned the nickname “Yabacon Valley” as the launchpad for Africa’s defining payments, banking, and creator startups.',
    tradeConnection:
      'Lagos channels talent and trade from across the Gulf of Guinea toward London, New York, and São Paulo.',
    keyStats: [
      { label: 'Tech District', value: 'Yabacon Valley' },
      { label: 'Uni Anchor', value: 'UNILAG Nearby' },
      { label: 'Active Sectors', value: 'Payments · Music · AI' },
    ],
    activities: [
      { title: 'Friday Ship-It Showcases', cadence: 'Every Friday · 18:00', description: 'High-energy demos where Yaba engineers and designers present live weekly builds.' },
      { title: 'Fintech Compliance Clinics', cadence: 'Bi-weekly · 17:00', description: 'Practical sessions covering licensing, cross-border FX, and merchant onboarding.' },
      { title: 'Island Art & Music Excursions', cadence: 'Monthly Sunday', description: 'Explore Lekki galleries, live Afrobeats venues, and Lagos culinary landmarks.' },
      { title: 'Open-Source Night', cadence: 'Wednesdays · 19:00', description: 'Collaborative coding sprints contributing to African developer tools and datasets.' },
    ],
    ignitionTags: ['Payments Hub', 'High Velocity', 'Creator Tech'],
  },
  ABV: {
    eraBadge: 'Est. 1991 · Planned Capital',
    headline: 'Nigeria’s spacious policy, civic, and enterprise software node.',
    heritageParagraph:
      'Inaugurated as Nigeria’s federal capital in 1991, Abuja was designed around broad boulevards, Aso Rock, and public institutions. Wuse II and Maitama now nurture a fast-growing wave of civic-tech, public-health, and enterprise builders.',
    tradeConnection:
      'Bridging northern commercial cities with Lagos and coastal ports, Abuja anchors institutional partnerships and regulatory fellowships.',
    keyStats: [
      { label: 'Capital Founded', value: '1991 (Wuse II)' },
      { label: 'Hub Strength', value: 'Policy & B2G Tech' },
      { label: 'Active Sectors', value: 'GovTech · Health · Cloud' },
    ],
    activities: [
      { title: 'Policy & Startup Roundtables', cadence: 'Bi-weekly · 18:00', description: 'Dialogue between founders, public-sector fellows, and development economists.' },
      { title: 'Jabi Lake Morning Walks', cadence: 'Saturdays · 07:00', description: 'Refresh beside the water with founders, designers, and visiting researchers.' },
      { title: 'Enterprise Product Demos', cadence: 'Monthly Thursday', description: 'Pitch B2B software addressing banking, logistics, and healthcare infrastructure.' },
      { title: 'Quiet Focus Sundays', cadence: 'Sundays · 10:00–16:00', description: 'Uninterrupted deep-work blocks in the air-conditioned solar work lounge.' },
    ],
    ignitionTags: ['GovTech', 'Enterprise B2B', 'Capital Hub'],
  },
  ACC: {
    eraBadge: 'East Legon · Atlantic Gateway',
    headline: 'A welcoming West African hub prized for stability, music, and global diaspora ties.',
    heritageParagraph:
      'Accra grew from historic Ga fishing and coastal trading settlements into a vibrant Atlantic capital. East Legon sits near the University of Ghana, attracting returning diaspora founders, creative technologists, and regional pan-African fellowships.',
    tradeConnection:
      'Accra connects English-speaking West Africa with Europe and North America through year-round diaspora and accelerator programs.',
    keyStats: [
      { label: 'Coastal Origin', value: '16th c. Ga Trade' },
      { label: 'Campus Tie', value: 'Univ. of Ghana' },
      { label: 'Active Sectors', value: 'Diaspora · Health · Art' },
    ],
    activities: [
      { title: 'Diaspora & Local Founder Table', cadence: 'Thursdays · 19:00', description: 'Community dinners pairing returning diaspora builders with Accra-based engineers.' },
      { title: 'Osu Creative Nights', cadence: 'Bi-weekly Friday', description: 'Explore live highlife music, photography exhibits, and independent design pop-ups.' },
      { title: 'Labadi Beach Reset', cadence: 'Monthly Sunday', description: 'Morning group excursion to unwind along the Atlantic shoreline.' },
      { title: 'No-Code & AI Workshops', cadence: 'Tuesdays · 18:00', description: 'Accessible builder workshops welcoming students from all majors.' },
    ],
    ignitionTags: ['Diaspora Bridge', 'Creative Scene', 'University Hub'],
  },
  ABJ: {
    eraBadge: 'Cocody · Francophone Bridge',
    headline: 'Francophone West Africa’s lagoon metropolis of commerce and engineering.',
    heritageParagraph:
      'Built around the sweeping Ébrié Lagoon, Abidjan rose in the 20th century as the economic engine of Francophone West Africa. Cocody hosts top universities, research institutes, and a burgeoning ecosystem of agri-fintech and logistics teams.',
    tradeConnection:
      'Abidjan links Senegal, Mali, Burkina Faso, and Ghana along one of Africa’s strongest regional trade and XOF currency corridors.',
    keyStats: [
      { label: 'Currency Zone', value: 'XOF Commercial Hub' },
      { label: 'Language Bridge', value: 'FR / EN Bilingual' },
      { label: 'Active Sectors', value: 'Agri · Fintech · Media' },
    ],
    activities: [
      { title: 'Soirées Startup Francophones', cadence: 'Thursdays · 18:30', description: 'Bilingual demo evenings bridging Francophone and Anglophone founders.' },
      { title: 'Lagoon Design Walks', cadence: 'Saturdays · 08:30', description: 'Explore Cocody’s modernist architecture, galleries, and coffee spots.' },
      { title: 'Agri-Supply Hackdays', cadence: 'Monthly', description: 'Tackle cocoa, cashew, and last-mile farm logistics with local operators.' },
      { title: 'EN/FR Conversation Table', cadence: 'Wednesdays · 19:00', description: 'Swap languages over dinner so every member moves freely across the network.' },
    ],
    ignitionTags: ['Francophone Core', 'XOF Trade Hub', 'Agri-Fintech'],
  },
  DKR: {
    eraBadge: 'Westernmost Cape · Atlantic Port',
    headline: 'Africa’s Atlantic doorway connecting West Africa, Iberia, and the Americas.',
    heritageParagraph:
      'Positioned on the Cap-Vert peninsula, Dakar has long been a cultural, maritime, and intellectual crossroads celebrated for literature, Teranga hospitality, and contemporary art. Almadies blends Atlantic surf breaks with modern digital studios.',
    tradeConnection:
      'As the closest African hub to Lisbon, Casablanca, and São Paulo, Dakar anchors transatlantic builder exchanges.',
    keyStats: [
      { label: 'Geography', value: 'Cap-Vert Atlantic' },
      { label: 'Cultural Ethos', value: 'Teranga Hospitality' },
      { label: 'Active Sectors', value: 'Civic · Surf · Telecom' },
    ],
    activities: [
      { title: 'Atlantic Dawn Surf & Run', cadence: 'Tue & Thu · 06:30', description: 'Ocean morning sessions along Almadies before the lounge opens full steam.' },
      { title: 'Teranga Sunday Feast', cadence: 'Sundays · 13:30', description: 'Shared thieboudienne lunch celebrating newly arrived fellows and locals.' },
      { title: 'Biennale & Gallery Walks', cadence: 'Monthly Saturday', description: 'Discover Dakar’s famed sculpture, textile, and photography spaces.' },
      { title: 'Transatlantic SaaS Clinics', cadence: 'Bi-weekly · 18:00', description: 'Product strategy sessions serving French-, Portuguese-, and English-speaking markets.' },
    ],
    ignitionTags: ['Atlantic Gateway', 'Art & Culture', 'Bilingual Hub'],
  },
  FIH: {
    eraBadge: 'Congo River · Megacity Hub',
    headline: 'Central Africa’s creative giant on the banks of the mighty Congo.',
    heritageParagraph:
      'Sitting opposite Brazzaville along the Pool Malebo, Kinshasa grew from historic river trading villages into Africa’s cultural powerhouse of rumba music, visual art, and resilient entrepreneurship.',
    tradeConnection:
      'Anchored in Gombe near river ferries and embassies, the Kinshasa outpost links Central African talent to East and Southern Africa.',
    keyStats: [
      { label: 'River Link', value: 'Congo Basin' },
      { label: 'Cultural Icon', value: 'Rumba & Art' },
      { label: 'Active Sectors', value: 'Music · Mobile · Trade' },
    ],
    activities: [
      { title: 'Gombe Builder Standups', cadence: 'Wednesdays · 18:00', description: 'Share MVPs, local payment workarounds, and logistics tools built for scale.' },
      { title: 'Kinshasa Sound & Art Nights', cadence: 'Fridays · 19:30', description: 'Experience independent music collectives, spoken word, and contemporary painting.' },
      { title: 'Youth Coding Circles', cadence: 'Saturdays · 10:00', description: 'Mentor local university students through free weekend programming labs.' },
      { title: 'Riverfront Sunset Walks', cadence: 'Sundays · 17:00', description: 'Relaxed group walk taking in the dramatic breadth of the Congo River.' },
    ],
    ignitionTags: ['Central Africa', 'Creative Energy', 'Youth Coding'],
  },

  // Southern Africa & Sahel
  CPT: {
    eraBadge: '1652 · Woodstock & Table Bay',
    headline: 'Historic oceanic waypoint uniting mountain trails with global product studios.',
    heritageParagraph:
      'Framed by Table Mountain and two oceans, Cape Town served for centuries as a provisioning port between Europe and Asia. Woodstock’s former textile mills now house independent roasters, design houses, and Africa’s leading climate and SaaS startups.',
    tradeConnection:
      'Connecting Southern Africa with Northern Europe on matching time zones, Cape Town anchors Ollur’s Tier 3 flagship presence.',
    keyStats: [
      { label: 'Neighborhood', value: 'Woodstock Mills' },
      { label: 'Time Zone Fit', value: 'UTC+2 (EU Sync)' },
      { label: 'Active Sectors', value: 'SaaS · Climate · Design' },
    ],
    activities: [
      { title: 'Lion’s Head Sunrise Hikes', cadence: 'Wednesdays · 05:45', description: 'Classic Cape Town summit hike overlooking the Atlantic before morning standups.' },
      { title: 'Millhouse Demo Evenings', cadence: 'Every Thursday · 18:00', description: 'Venture-backed founders and indie makers share hard-won growth and product lessons.' },
      { title: 'First Thursdays Gallery Hop', cadence: '1st Thursday monthly', description: 'Walk downtown galleries, bookshops, and design studios staying open late.' },
      { title: 'Coastal Work & Surf Days', cadence: 'Alternate Saturdays', description: 'Carpool out to Muizenberg or Noordhoek with housemates and visiting builders.' },
    ],
    ignitionTags: ['Tier 3 Flagship', 'Outdoor Life', 'EU Time Zone'],
  },
  JNB: {
    eraBadge: '1886 · Braamfontein Precinct',
    headline: 'Southern Africa’s industrial powerhouse reinvented as an urban tech campus.',
    heritageParagraph:
      'Founded during the 1886 Witwatersrand gold rush, Johannesburg became the financial heart of Southern Africa. Braamfontein bridges Wits University with digital innovation hubs, theaters, and vibrant weekend street markets.',
    tradeConnection:
      'Johannesburg drives enterprise B2B, banking, and logistics integrations connecting the entire Southern African region.',
    keyStats: [
      { label: 'City Origin', value: '1886 Gold Rush' },
      { label: 'Uni Anchor', value: 'Wits University' },
      { label: 'Active Sectors', value: 'Fintech · Enterprise · AI' },
    ],
    activities: [
      { title: 'Tshimologong Tech Sessions', cadence: 'Thursdays · 17:30', description: 'Joint meetups, game-dev jams, and AI workshops inside Braamfontein’s precinct.' },
      { title: 'Neighbourgoods Saturday Walk', cadence: 'Saturdays · 10:00', description: 'Meet local designers, chefs, and founders over brunch and rooftop DJ sets.' },
      { title: 'Enterprise Pitch Clinics', cadence: 'Bi-weekly · 18:00', description: 'Sharpen B2B sales decks and technical architecture for corporate pilots.' },
      { title: 'Urban Heritage Cycling', cadence: 'Monthly Sunday', description: 'Guided bike ride through Maboneng, Constitution Hill, and historic murals.' },
    ],
    ignitionTags: ['Wits Precinct', 'B2B Fintech', 'Urban Culture'],
  },
  LUN: {
    eraBadge: 'Garden City · Central Junction',
    headline: 'Zambia’s welcoming crossroads for agri-fintech and solar builders.',
    heritageParagraph:
      'Built along a limestone plateau and nicknamed the Garden City for its jacaranda-lined streets, Lusaka grew into a central transit junction linking Southern Africa, East Africa, and the Copperbelt.',
    tradeConnection:
      'Rhodes Park pairs calm courtyard living with growing startup momentum in renewable energy, micro-lending, and regional logistics.',
    keyStats: [
      { label: 'District', value: 'Rhodes Park' },
      { label: 'Corridor Role', value: 'North–South Link' },
      { label: 'Active Sectors', value: 'Solar · Agri · Lending' },
    ],
    activities: [
      { title: 'Copperbelt & Agri Talks', cadence: 'Bi-weekly · 18:00', description: 'Field insights on mineral supply chains, smallholder credit, and clean irrigation.' },
      { title: 'Courtyard Braai & Demos', cadence: 'Fridays · 18:30', description: 'Casual house barbecue paired with 5-minute product updates.' },
      { title: 'Off-Grid Energy Workshop', cadence: 'Monthly Saturday', description: 'Practical sessions on battery sizing and solar uptime for community spaces.' },
      { title: 'Local Craft Market Visit', cadence: 'Alternate Sundays', description: 'Explore Lusaka’s vibrant weekend arts, textiles, and coffee stalls.' },
    ],
    ignitionTags: ['Solar Tech', 'Regional Link', 'Agri-Lending'],
  },
  BKO: {
    eraBadge: 'Niger River · Sahel Trade Route',
    headline: 'Heir to the historic trans-Saharan knowledge and merchant routes.',
    heritageParagraph:
      'Straddling the mighty Niger River near ancient Mali Empire trade pathways, Bamako carries centuries of scholarly, musical, and mercantile heritage. Today solar-backed community hubs empower resilient civic and agricultural builders.',
    tradeConnection:
      'Linked by river, highway, and XOF rails to Dakar and Abidjan, Bamako brings Sahelian ingenuity directly into Ollur’s global network.',
    keyStats: [
      { label: 'Historic Root', value: 'Niger River Trade' },
      { label: 'Infrastructure', value: 'Off-Grid Solar' },
      { label: 'Active Sectors', value: 'Climate · Civic · Audio' },
    ],
    activities: [
      { title: 'Climate Resilience Sprints', cadence: 'Monthly weekend', description: 'Build water-saving, heat-adaptive, and solar micro-utility tools with local engineers.' },
      { title: 'Acoustic Music Evenings', cadence: 'Fridays · 19:30', description: 'Celebrate Bamako’s globally renowned kora, guitar, and storytelling tradition.' },
      { title: 'Niger Bank Morning Walks', cadence: 'Saturdays · 07:00', description: 'Quiet riverside resets before starting collaborative weekend work.' },
      { title: 'French–English Tech Club', cadence: 'Tuesdays · 18:00', description: 'Peer study circles sharing open-source documentation and global scholarships.' },
    ],
    ignitionTags: ['Solar Campus', 'Sahel Trade', 'Music Heritage'],
  },
  OUA: {
    eraBadge: 'Cinema Capital · Ouaga 2000',
    headline: 'West Africa’s festival capital of cinema, crafts, and solidarity tech.',
    heritageParagraph:
      'Capital of the historic Mossi kingdoms and proud home of FESPACO — Africa’s premier film festival — Ouagadougou blends deep communal solidarity with resourceful software, health, and education initiatives.',
    tradeConnection:
      'Powered by 100% solar-backed connectivity and solidarity Micro-Pass pricing, Ouagadougou opens global opportunity to local students.',
    keyStats: [
      { label: 'Cultural Icon', value: 'FESPACO Cinema' },
      { label: 'Pass Model', value: 'Solidarity Tier' },
      { label: 'Active Sectors', value: 'EdTech · Film · Solar' },
    ],
    activities: [
      { title: 'Open-Air Film & Tech Nights', cadence: 'Every Friday · 19:30', description: 'Screen African indie cinema followed by talks on media tools and storytelling.' },
      { title: 'Student Study Cohorts', cadence: 'Daily · 17:00', description: 'Guided exam prep and coding labs with uninterrupted solar light and Wi-Fi.' },
      { title: 'Artisan & Craft Exchanges', cadence: 'Monthly Saturday', description: 'Connect digital designers with bronze casters, weavers, and local makers.' },
      { title: 'Community Garden Morning', cadence: 'Sundays · 07:30', description: 'Hands-on courtyard upkeep earning Build-to-Belong stay credits.' },
    ],
    ignitionTags: ['Cinema Heritage', 'Solidarity Hub', 'Student Labs'],
  },

  // North Africa & Middle East
  CAI: {
    eraBadge: 'Nile Delta · Maadi Degla',
    headline: 'Millennia of Nile civilization meeting a booming engineering workforce.',
    heritageParagraph:
      'Anchored by Cairo’s leafy Maadi district along the Nile, this flagship connects centuries of scholarly and architectural heritage with one of the largest pools of computer-science graduates in the Middle East and North Africa.',
    tradeConnection:
      'Bridging Africa, the Mediterranean, and the Gulf, Cairo feeds engineering talent and bilingual operators across four regions.',
    keyStats: [
      { label: 'District', value: 'Leafy Maadi Degla' },
      { label: 'Talent Pool', value: 'Top MENA CS Base' },
      { label: 'Active Sectors', value: 'DeepTech · E-Com · Fin' },
    ],
    activities: [
      { title: 'Maadi Engineering Salons', cadence: 'Thursdays · 19:00', description: 'Technical deep-dives on distributed systems, Arabic NLP, and mobile scaling.' },
      { title: 'Felucca Nile Sunset Sails', cadence: 'Monthly Friday', description: 'Unwind aboard a traditional wooden sailboat with newly arrived builders.' },
      { title: 'Historic Cairo Walks', cadence: 'Alternate Saturdays', description: 'Guided explorations through Islamic Cairo, Khan el-Khalili, and Coptic alleys.' },
      { title: 'Arabic / English Builder Tea', cadence: 'Tuesdays · 17:00', description: 'Warm mint-tea networking connecting local founders and visiting nomads.' },
    ],
    ignitionTags: ['Nile Heritage', 'Engineering Pool', 'MENA Bridge'],
  },
  CMN: {
    eraBadge: 'Atlantic Port · Maarif',
    headline: 'Morocco’s Art Deco port metropolis bridging Africa and Iberia.',
    heritageParagraph:
      'Known locally as Casa, this dynamic Atlantic harbor merges early-20th-century Mauresque and Art Deco architecture with Morocco’s financial core, high-speed rail links, and fast-growing bilingual startup community.',
    tradeConnection:
      'Sitting just across the strait from Lisbon and Barcelona while linked south to Dakar, Casablanca is a classic Hanseatic-style hinge city.',
    keyStats: [
      { label: 'Architecture', value: 'Art Deco & Port' },
      { label: 'Rail Link', value: 'Al Boraq HSR' },
      { label: 'Active Sectors', value: 'Fintech · Trade · SaaS' },
    ],
    activities: [
      { title: 'Atlantic Corniche Runs', cadence: 'Tue & Thu · 07:00', description: 'Energizing morning jogs along the oceanfront promenade.' },
      { title: 'Cross-Strait Founder Mixers', cadence: 'Bi-weekly · 18:30', description: 'Connecting North African teams with European and West African partners.' },
      { title: 'Art Deco Sketch Tours', cadence: 'Monthly Saturday', description: 'Walk historic downtown facades and contemporary design studios.' },
      { title: 'Mint Tea Code Reviews', cadence: 'Wednesdays · 17:30', description: 'Pair programming and SaaS UX feedback inside the sunlit courtyard.' },
    ],
    ignitionTags: ['Atlantic Hinge', 'Trilingual Hub', 'Port Finance'],
  },
  DXB: {
    eraBadge: 'Global Crossroads · DIC',
    headline: 'A desert pearling creek evolved into the world’s aviation and startup junction.',
    heritageParagraph:
      'From a historic 19th-century pearling and dhow trading port along Dubai Creek, Dubai rose into a global crossroads linking East Africa, South Asia, Europe, and East Asia within a single flight hub.',
    tradeConnection:
      'Dubai Internet City anchors Ollur’s zero-FX sprint suites, executive retreats, and cross-corridor investor and partner meetings.',
    keyStats: [
      { label: 'Origin', value: 'Dubai Creek Trade' },
      { label: 'Global Role', value: 'Crossroads Hub' },
      { label: 'Active Sectors', value: 'AI · Logistics · Fintech' },
    ],
    activities: [
      { title: 'Cross-Corridor Founder Briefs', cadence: 'Wednesdays · 18:00', description: 'Meet founders passing through between Nairobi, Bengaluru, London, and Singapore.' },
      { title: 'Creek Heritage & Abra Walks', cadence: 'Monthly Saturday', description: 'Step back into Old Dubai’s wind towers, spice souks, and wooden boat crossings.' },
      { title: 'AI & Global Commerce Nights', cadence: 'Bi-weekly · 19:00', description: 'Focused panels on enterprise AI, trade finance, and global distribution.' },
      { title: 'Desert Stargazing Reset', cadence: 'Seasonal weekend', description: 'Evening group excursion away from city skylines for deep conversations.' },
    ],
    ignitionTags: ['Global Junction', 'Sprint Suites', 'Zero FX Spend'],
  },
  AMM: {
    eraBadge: 'Seven Hills · Jabal Amman',
    headline: 'Ancient limestone terraces energizing the Levant’s top engineering talent.',
    heritageParagraph:
      'Built over ancient Rabbat-Ammon and Roman Philadelphia across seven dramatic limestone hills, Amman today balances warm cafe culture with one of the Middle East’s most respected pools of software engineers and designers.',
    tradeConnection:
      'Jabal Amman links historic Levantine trade paths with Gulf capital and European remote engineering teams.',
    keyStats: [
      { label: 'Historic Layer', value: '7 Hills / Citadel' },
      { label: 'District', value: 'Jabal Amman' },
      { label: 'Active Sectors', value: 'SaaS · Gaming · MedTech' },
    ],
    activities: [
      { title: 'Rainbow Street Evening Walks', cadence: 'Thursdays · 18:30', description: 'Discover independent bookshops, rooftop views, and artisan cafes.' },
      { title: 'Levant Game & Dev Nights', cadence: 'Bi-weekly · 18:00', description: 'Showcases with Amman’s fast-rising mobile gaming and SaaS engineers.' },
      { title: 'Citadel History Mornings', cadence: 'Monthly Saturday', description: 'Explore millennia of hilltop history overlooking downtown Amman.' },
      { title: 'Housemansaf Community Lunch', cadence: 'Sundays · 14:00', description: 'Shared traditional meal celebrating incoming fellows and researchers.' },
    ],
    ignitionTags: ['Levant Talent', 'Limestone Hills', 'Gaming & SaaS'],
  },

  // Hanseatic & Northern Europe
  HAM: {
    eraBadge: '1189 · Free Hanseatic Port',
    headline: 'The beating historic heart of the original Hanseatic League.',
    heritageParagraph:
      'Granted port privileges in 1189, Hamburg grew into a cornerstone of the medieval Hanseatic League — a decentralized guild of free trading cities built on shared rules, mutual trust, and maritime commerce. Speicherstadt’s red-brick warehouses still embody that spirit.',
    tradeConnection:
      'Hamburg serves as the direct inspiration and European anchor for Ollur’s modern global guild of builder-cities.',
    keyStats: [
      { label: 'League Charter', value: 'Free Port · 1189' },
      { label: 'Landmark', value: 'Speicherstadt' },
      { label: 'Active Sectors', value: 'Maritime · Green · SaaS' },
    ],
    activities: [
      { title: 'Hanseatic Guild Meetups', cadence: 'Every Thursday · 18:30', description: 'Exchange nights linking visiting founders from Africa, Asia, and the Americas with German operators.' },
      { title: 'Warehouse & Canal Walks', cadence: 'Saturdays · 10:00', description: 'Guided history walks across Speicherstadt bridges, Elbphilharmonie, and harbor docks.' },
      { title: 'Green Energy & Port Sprints', cadence: 'Monthly · 17:30', description: 'Collaborate on decarbonized shipping, wind tech, and logistics software.' },
      { title: 'Sunday Harbor Coffee Club', cadence: 'Sundays · 10:30', description: 'Slow weekend mornings over specialty coffee and open project pairing.' },
    ],
    ignitionTags: ['Hanseatic Core', 'Green Maritime', 'UNESCO Docks'],
  },
  TLL: {
    eraBadge: '1285 · Hanseatic Digital Capital',
    headline: 'Medieval Baltic guild city transformed into Europe’s digital-first startup nation.',
    heritageParagraph:
      'A proud Hanseatic League member since 1285, Tallinn preserved its intact medieval towers and merchant guild halls while pioneering e-Residency, digital governance, and Europe’s highest density of unicorns per capita.',
    tradeConnection:
      'Kalamaja’s timber warehouses unite classic Baltic guild hospitality with borderless company-building for visiting Ollur members.',
    keyStats: [
      { label: 'Guild History', value: 'Hansa Since 1285' },
      { label: 'Modern Title', value: 'Digital Republic' },
      { label: 'Active Sectors', value: 'GovTech · Cyber · SaaS' },
    ],
    activities: [
      { title: 'Digital Governance Workshops', cadence: 'Bi-weekly · 18:00', description: 'Explore e-Residency, cross-border billing, and building borderless software businesses.' },
      { title: 'Baltic Sauna & Sea Plunges', cadence: 'Fridays · 18:00', description: 'Traditional Nordic/Baltic wellness tradition with fellow residents on the harbor.' },
      { title: 'Old Town Guild Walks', cadence: 'Monthly Saturday', description: 'Visit medieval merchant houses that once ran Europe’s earliest trade networks.' },
      { title: 'Deep-Focus Winter Sprints', cadence: 'Weekly · 09:00–13:00', description: 'Cozy candlelit deep-work blocks during crisp Baltic mornings.' },
    ],
    ignitionTags: ['Digital First', 'Hanseatic Guild', 'Sauna Culture'],
  },
  RTM: {
    eraBadge: 'Europe’s Mega-Port · Delfshaven',
    headline: 'A bold port rebuilt around radical architecture, maritime logistics, and climate.',
    heritageParagraph:
      'Reborn through fearless postwar architecture, Rotterdam runs Europe’s largest seaport and one of its most experimental urban design labs. Historic Delfshaven bridges old Dutch canals with modern industrial coworking lofts.',
    tradeConnection:
      'Rotterdam links North Sea freight routes directly with global clean-tech, circular-economy, and supply-chain ventures.',
    keyStats: [
      { label: 'Port Rank', value: 'Europe #1 Port' },
      { label: 'District', value: 'Delfshaven Canals' },
      { label: 'Active Sectors', value: 'Circular · Port · Design' },
    ],
    activities: [
      { title: 'Circular Design Labs', cadence: 'Thursdays · 18:00', description: 'Prototype sustainable packaging, urban reuse, and green logistics concepts.' },
      { title: 'Architecture Cycling Loops', cadence: 'Saturdays · 10:00', description: 'Pedal past Cube Houses, Markthal, Erasmus Bridge, and historic Delfshaven.' },
      { title: 'Port Tech Hackathons', cadence: 'Quarterly', description: 'Hands-on problem-solving around maritime routing, customs, and hydrogen hubs.' },
      { title: 'Loft Community Dinners', cadence: 'Wednesdays · 19:30', description: 'Shared vegetarian and global dishes cooked by rotating house crews.' },
    ],
    ignitionTags: ['Circular Economy', 'Architecture', 'North Sea Port'],
  },
  LON: {
    eraBadge: 'Roman Port · Shoreditch',
    headline: 'Two thousand years of global exchange right at Europe’s startup doorstep.',
    heritageParagraph:
      'Founded along the Thames as Roman Londinium, London spent two millennia evolving into the world’s premier financial, publishing, and cultural hub. East London’s Shoreditch turned old Victorian printworks into Europe’s most international startup district.',
    tradeConnection:
      'London connects every Ollur region through direct flights, global venture networks, and historic Commonwealth and African diaspora ties.',
    keyStats: [
      { label: 'Historic Hub', value: 'Old Printworks' },
      { label: 'Global Link', value: 'Global Capital' },
      { label: 'Active Sectors', value: 'Fintech · AI · Media' },
    ],
    activities: [
      { title: 'Shoreditch Founder Salons', cadence: 'Thursdays · 18:30', description: 'Intimate Q&As with operators bridging Europe, Africa, India, and the US.' },
      { title: 'East End Market Mornings', cadence: 'Sundays · 09:30', description: 'Walk Columbia Road flower market, Brick Lane, and Spitalfields with housemates.' },
      { title: 'AI Paper Reading Club', cadence: 'Tuesdays · 19:00', description: 'Friendly breakdowns of new research papers and open-weights tooling.' },
      { title: 'Thames Towpath Runs', cadence: 'Wednesdays · 07:00', description: 'Classic riverside runs connecting historic docks and modern bridges.' },
    ],
    ignitionTags: ['Global Capital', 'AI Research', 'Diaspora Hub'],
  },

  // Mediterranean & Atlantic
  LIS: {
    eraBadge: '15th c. · Ribeira Maritime Era',
    headline: 'Sunlit Atlantic harbor connecting three continents of builders.',
    heritageParagraph:
      'From the Tagus estuary where Renaissance navigators mapped new ocean corridors, Lisbon retains its tiled hillsides, tram lines, and unhurried cafe culture while emerging as Europe’s favorite Atlantic launchpad for remote founders and global gatherings.',
    tradeConnection:
      'Lisbon ties West Africa, Brazil, and Northern Europe together into a single sunlit coastal community.',
    keyStats: [
      { label: 'Riverfront', value: 'Tagus / Ribeira' },
      { label: 'Global Role', value: 'Atlantic Connector' },
      { label: 'Active Sectors', value: 'Remote · Climate · SaaS' },
    ],
    activities: [
      { title: 'Miradouro Sunset Gatherings', cadence: 'Fridays · 18:30', description: 'Watch golden light drop over the Tagus with newly arrived founders and designers.' },
      { title: 'Atlantic Founder Dinners', cadence: 'Thursdays · 19:30', description: 'Portuguese family-style meals linking Latin American, African, and European builders.' },
      { title: 'Morning Surf Shuttles', cadence: 'Alternate Saturdays', description: 'Ride out to Caparica beaches before grabbing coffee back at the lounge.' },
      { title: 'Product Strategy Clinics', cadence: 'Wednesdays · 17:00', description: 'Focused feedback sessions on pricing, positioning, and international expansion.' },
    ],
    ignitionTags: ['Atlantic Hub', 'Coastal Living', 'Global Bridge'],
  },
  OPO: {
    eraBadge: 'Douro Valley · Ribeira',
    headline: 'Granite riverfront warehouses welcoming makers and deep-work fellows.',
    heritageParagraph:
      'Perched above the dramatic Douro River where historic trade vessels carried wine and cork to Britain and Northern Europe, Porto balances UNESCO charm with calm, affordable living for engineers, writers, and indie founders.',
    tradeConnection:
      'Porto offers a quieter, lower-cost Portuguese alternative to Lisbon while remaining linked on the same Iberian rail corridor.',
    keyStats: [
      { label: 'Heritage', value: 'UNESCO Riverfront' },
      { label: 'Pace', value: 'Deep-Work Sanctuary' },
      { label: 'Active Sectors', value: 'Indie SaaS · Craft · AI' },
    ],
    activities: [
      { title: 'Douro Bridge Sunset Walks', cadence: 'Thursdays · 18:30', description: 'Stroll across Dom Luís I Bridge linking Ribeira and Vila Nova de Gaia.' },
      { title: 'Bookshop & Writing Hours', cadence: 'Sundays · 10:00', description: 'Silent morning writing and reading blocks with specialty Portuguese espresso.' },
      { title: 'Indie Maker Demos', cadence: 'Bi-weekly · 18:00', description: 'Bootstrapped founders share transparent revenue, growth, and design stories.' },
      { title: 'Coastal Tram Trips', cadence: 'Monthly Saturday', description: 'Head out to Foz do Douro for sea air, markets, and casual seafood lunch.' },
    ],
    ignitionTags: ['UNESCO Charm', 'Indie Makers', 'Affordable EU'],
  },
  BCN: {
    eraBadge: 'Mediterranean · Eixample',
    headline: 'Modernist boulevards fusing urban design, hardware, and coastal energy.',
    heritageParagraph:
      'Rooted in Roman Barcino and medieval Catalan maritime trade, Barcelona pioneered modern urban planning with Eixample’s sunlit chamfered blocks and Gaudí’s bold architecture. Today 22@ and Poblenou drive Europe’s creative tech and design scene.',
    tradeConnection:
      'Barcelona links Mediterranean Europe with North Africa and Latin America through shared language, ports, and design talent.',
    keyStats: [
      { label: 'Grid Landmark', value: 'Cerdà Eixample' },
      { label: 'District Link', value: '22@ / Gràcia' },
      { label: 'Active Sectors', value: 'Design · Bio · Mobile' },
    ],
    activities: [
      { title: 'Design & Mobility Salons', cadence: 'Thursdays · 18:30', description: 'Explore urban innovation, civic bike grids, and human-centered hardware.' },
      { title: 'Beach Volley & Morning Swims', cadence: 'Tue & Fri · 07:30', description: 'Start the day in the Mediterranean before heading back to focused work.' },
      { title: 'Architecture Photo Walks', cadence: 'Bi-weekly Saturday', description: 'Discover Modernisme courtyards, hidden plazas, and contemporary fabrication labs.' },
      { title: 'ES / EN Founder Vermouth', cadence: 'Sundays · 12:30', description: 'Classic Barcelona afternoon socializing pairing LatAm and European builders.' },
    ],
    ignitionTags: ['Mediterranean Hub', 'Urban Design', 'LatAm Bridge'],
  },

  // South Asia
  BLR: {
    eraBadge: 'Indiranagar · Garden City',
    headline: 'India’s scientific and software capital fueled by filter coffee and scale.',
    heritageParagraph:
      'Originally built around tanks, gardens, and premier research institutions like IISc, Bengaluru earned its place as South Asia’s engine of engineering, SaaS, and deep-tech creation. Tree-lined Indiranagar pulses with roasteries, meetups, and late-night builds.',
    tradeConnection:
      'Bengaluru anchors Ollur’s South Asia corridor, bridging Indian engineers with Singapore, Dubai, London, and East Africa.',
    keyStats: [
      { label: 'Neighborhood', value: 'Indiranagar' },
      { label: 'Heritage Base', value: 'Science & Research' },
      { label: 'Active Sectors', value: 'AI · SaaS · DevTools' },
    ],
    activities: [
      { title: 'Peak Bengaluru Demo Nights', cadence: 'Fridays · 19:00', description: 'Open-mic demos showcasing AI agents, developer tools, and consumer products.' },
      { title: 'Filter Coffee Morning Runs', cadence: 'Saturdays · 06:30', description: 'Cubbon Park loops followed by crisp dosas and lively product debate.' },
      { title: 'Systems & AI Study Circle', cadence: 'Wednesdays · 19:30', description: 'Hands-on reading and benchmarking led by senior engineers in the house.' },
      { title: 'Design & Craft Evenings', cadence: 'Bi-weekly · 18:00', description: 'Typography, interface polish, and packaging critiques over chai.' },
    ],
    ignitionTags: ['DevTools Capital', 'AI Engineering', 'Filter Coffee'],
  },
  BOM: {
    eraBadge: 'Bandra · Seven Islands Port',
    headline: 'Historic Arabian Sea port blending finance, cinema, and relentless ambition.',
    heritageParagraph:
      'Formed by reclaiming seven historic fishing islands into a grand colonial and cosmopolitan port, Mumbai stands as India’s financial, maritime, and film powerhouse. Bandra’s leafy lanes blend old coastal cottages with creative agencies and fintech labs.',
    tradeConnection:
      'Mumbai connects India directly across the Arabian Sea to Dubai, Mombasa, Dar es Salaam, and East African trade networks.',
    keyStats: [
      { label: 'District', value: 'Bandra West' },
      { label: 'Heritage', value: '7 Islands Harbor' },
      { label: 'Active Sectors', value: 'Fintech · Media · D2C' },
    ],
    activities: [
      { title: 'Carter Road Sunset Walks', cadence: 'Thursdays · 18:00', description: 'Walk the Arabian Sea promenade with local founders and visiting creatives.' },
      { title: 'Fintech & D2C Teardowns', cadence: 'Bi-weekly · 18:30', description: 'Break down unit economics, UPI growth loops, and Indian brand playbooks.' },
      { title: 'Heritage & Art Deco Walks', cadence: 'Monthly Sunday', description: 'Explore South Mumbai’s Kala Ghoda galleries and seaside Art Deco facades.' },
      { title: 'Indie Film & Story Night', cadence: 'Fridays · 20:00', description: 'Casual screenings connecting tech builders with Mumbai writers and filmmakers.' },
    ],
    ignitionTags: ['Arabian Sea Port', 'UPI Fintech', 'Film & D2C'],
  },
  CMB: {
    eraBadge: 'Indian Ocean · Tea & Spice Port',
    headline: 'A lush island stopover sitting right at the center of global sea lanes.',
    heritageParagraph:
      'Long prized by Arab, Portuguese, Dutch, and British traders along the east–west spice and tea routes, Colombo blends coastal calm with rising software outsourcing, design, and ocean-conservation talent.',
    tradeConnection:
      'Positioned between Mumbai and Singapore, Colombo acts as a serene, affordable South Asian sprint stop.',
    keyStats: [
      { label: 'Route Position', value: 'Sea-Lane Midpoint' },
      { label: 'Island Pace', value: 'Calm & Coastal' },
      { label: 'Active Sectors', value: 'SaaS · Ocean · Design' },
    ],
    activities: [
      { title: 'Galle Face Sunset Walks', cadence: 'Fridays · 17:45', description: 'Ocean breeze walks paired with local street snacks and founder catch-ups.' },
      { title: 'Ceylon Tea Build Hours', cadence: 'Wednesdays · 15:00', description: 'Afternoon focus sessions fueled by single-estate highland teas.' },
      { title: 'Coastal Weekend Train Trips', cadence: 'Monthly Saturday', description: 'Ride the scenic oceanfront train south to historic Galle Fort.' },
      { title: 'Remote Ops Roundtables', cadence: 'Bi-weekly · 18:00', description: 'Share playbooks for serving European and Australian clients from South Asia.' },
    ],
    ignitionTags: ['Spice Route Port', 'Coastal Focus', 'Midpoint Hub'],
  },

  // Southeast Asia
  SIN: {
    eraBadge: '1819 · Straits Entrepôt',
    headline: 'Asia’s ultra-connected port city-state fusing heritage shophouses with deep tech.',
    heritageParagraph:
      'Anchored along the historic Straits of Malacca trade bottleneck, Singapore blossomed from a free-trading entrepôt into Asia’s premier global hub for finance, biotech, and urban sustainability. Kampong Glam’s colorful shophouses preserve its lively Malay and maritime roots.',
    tradeConnection:
      'Singapore ties together Southeast Asia, India, East Asia, and the global corridor with seamless zero-friction connectivity.',
    keyStats: [
      { label: 'District', value: 'Kampong Glam' },
      { label: 'Port Role', value: 'Straits Entrepôt' },
      { label: 'Active Sectors', value: 'FinTech · Bio · Robotics' },
    ],
    activities: [
      { title: 'Hawker Centre Food Tours', cadence: 'Fridays · 19:00', description: 'Taste Michelin-grade street plates while swapping startup stories across cultures.' },
      { title: 'Deep-Tech & APAC Briefs', cadence: 'Thursdays · 18:30', description: 'Practical sessions on regional expansion across ASEAN, Japan, and India.' },
      { title: 'Marina Bay Evening Runs', cadence: 'Tuesdays · 19:00', description: 'Scenic skyline runs finishing with cool drinks beside the waterfront.' },
      { title: 'Shophouse Heritage Walks', cadence: 'Monthly Saturday', description: 'Trace centuries of textile, spice, and maritime trade across historic quarters.' },
    ],
    ignitionTags: ['ASEAN Gateway', 'Tier 3 Flagship', 'Shophouse Hub'],
  },
  CGK: {
    eraBadge: 'Archipelago Core · Kemang',
    headline: 'Southeast Asia’s largest digital market buzzing with energy and craft.',
    heritageParagraph:
      'Growing from the historic spice port of Sunda Kelapa into a vast metropolitan gateway for 17,000 islands, Jakarta drives Indonesia’s remarkable commerce, logistics, and payments innovation. Kemang stands out for leafy cafes, art spaces, and creative studios.',
    tradeConnection:
      'Jakarta connects archipelago supply chains with Singapore, East Asia, and global venture teams.',
    keyStats: [
      { label: 'Historic Port', value: 'Sunda Kelapa' },
      { label: 'Market Scale', value: 'ASEAN #1 Market' },
      { label: 'Active Sectors', value: 'E-Com · Logistics · AI' },
    ],
    activities: [
      { title: 'Kemang Coffee & Demos', cadence: 'Thursdays · 18:00', description: 'Explore consumer apps and super-app workflows built for archipelago scale.' },
      { title: 'Kota Tua Heritage Tours', cadence: 'Monthly Saturday', description: 'Walk colonial Dutch squares and wooden Bugis schooners at Sunda Kelapa.' },
      { title: 'Creator Economy Nights', cadence: 'Bi-weekly · 19:00', description: 'Panels with live-commerce founders, illustrators, and indie video studios.' },
      { title: 'Sunday Morning Car-Free', cadence: 'Sundays · 06:30', description: 'Bike or walk along Sudirman boulevard with housemates.' },
    ],
    ignitionTags: ['Archipelago Hub', 'Consumer Tech', 'Art District'],
  },
  SGN: {
    eraBadge: 'Mekong Gateway · District 3',
    headline: 'Energetic riverside city fueled by iced coffee and young engineering drive.',
    heritageParagraph:
      'Blending tree-lined boulevards, historic canals, and nimble family entrepreneurship, Ho Chi Minh City (Saigon) has emerged as one of Asia’s fastest-rising hubs for mobile apps, software engineering, and agile hardware.',
    tradeConnection:
      'District 3 pairs authentic neighborhood alleys with rapid builder output linked tightly into Singapore, Tokyo, and Seoul.',
    keyStats: [
      { label: 'District', value: 'Leafy District 3' },
      { label: 'Work Culture', value: 'Fast & Scrappy' },
      { label: 'Active Sectors', value: 'Mobile · SaaS · Hardware' },
    ],
    activities: [
      { title: 'Cà Phê Sữa Đá Standups', cadence: 'Wednesdays · 08:30', description: 'Morning espresso briefings swapping dev tips, tools, and regional leads.' },
      { title: 'Saigon Alley Food Walks', cadence: 'Fridays · 19:00', description: 'Discover hidden noodle shops, night stalls, and courtyard craft cafes.' },
      { title: 'Mobile & Indie Game Nights', cadence: 'Bi-weekly · 18:30', description: 'Playtest prototypes and share growth metrics with local studio teams.' },
      { title: 'Mekong Weekend Trips', cadence: 'Monthly Sunday', description: 'Escape the city pace for river markets and green orchards.' },
    ],
    ignitionTags: ['High Energy', 'Indie Engineering', 'Coffee Culture'],
  },
  BKK: {
    eraBadge: 'Chao Phraya · Ari Quarter',
    headline: 'Thailand’s beloved creative neighborhood hub connecting Asia’s remote tribes.',
    heritageParagraph:
      'Built along the winding Chao Phraya River as Siam’s royal and merchant capital, Bangkok fuses centuries-old gilded temples with world-class hospitality, nightlife, and ultra-walkable creative enclaves like Ari.',
    tradeConnection:
      'Bangkok serves as Southeast Asia’s natural social and remote-work bridge linking India, Vietnam, Singapore, and East Asia.',
    keyStats: [
      { label: 'District', value: 'Ari Creative Zone' },
      { label: 'Mobility', value: 'BTS Skytrain Link' },
      { label: 'Active Sectors', value: 'Remote · Design · Media' },
    ],
    activities: [
      { title: 'Ari Roastery Hopping', cadence: 'Wednesdays · 09:00', description: 'Work mornings across indie neighborhood coffee shops with visiting builders.' },
      { title: 'Canal & Temple Walks', cadence: 'Monthly Saturday', description: 'Explore historic waterfront communities and quiet teakwood architecture.' },
      { title: 'Creator & Nomad Mixers', cadence: 'Thursdays · 18:30', description: 'Open gatherings with software engineers, filmmakers, and newsletter writers.' },
      { title: 'Muay Thai & Park Reset', cadence: 'Tue & Thu · 17:30', description: 'Group fitness and evening wind-downs in nearby neighborhood parks.' },
    ],
    ignitionTags: ['Creative Ari', 'Remote Hub', 'Culinary Capital'],
  },

  // East Asia
  TYO: {
    eraBadge: 'Edo Craft · Shibuya',
    headline: 'Centuries of precision craft powering the frontier of robotics and design.',
    heritageParagraph:
      'From the artisan guilds and publishing quarters of historic Edo to the dazzling transit corridors of modern Shibuya, Tokyo pairs deep respect for craftsmanship with relentless innovation in hardware, robotics, and global visual culture.',
    tradeConnection:
      'Tokyo anchors Ollur’s East Asia flagship link connecting Pacific builders with Europe, Southeast Asia, and the Americas.',
    keyStats: [
      { label: 'Historic Root', value: 'Edo Craft Guilds' },
      { label: 'District', value: 'Shibuya / Tomigaya' },
      { label: 'Active Sectors', value: 'Robotics · AI · Craft' },
    ],
    activities: [
      { title: 'Craft & Hardware Showcases', cadence: 'Thursdays · 18:30', description: 'Hardware prototypes, industrial design, and AI demos in an intimate salon setting.' },
      { title: 'Yoyogi Park Morning Walks', cadence: 'Tue & Thu · 07:30', description: 'Quiet forest walks beside Meiji Shrine before diving into Tokyo’s rhythm.' },
      { title: 'Izakaya Founder Dinners', cadence: 'Fridays · 19:30', description: 'Small-table dinners linking Japanese founders with visiting Ollur fellows.' },
      { title: 'Kissa Deep-Focus Mornings', cadence: 'Sundays · 09:00', description: 'Calm analog-inspired study sessions with pour-over coffee and vinyl.' },
    ],
    ignitionTags: ['Precision Craft', 'Robotics & AI', 'Tier 3 Flagship'],
  },
  SEL: {
    eraBadge: 'Seongsu-dong · “Brooklyn of Seoul”',
    headline: 'Former shoemaking factories reborn as Korea’s hottest design and tech district.',
    heritageParagraph:
      'Seongsu-dong spent decades as Seoul’s bustling hub of brick shoe factories and metal workshops. Today those exact industrial lofts host flagship fashion concepts, indie roasters, K-beauty labs, and ambitious AI software teams.',
    tradeConnection:
      'Seoul pairs world-leading broadband infrastructure with rapid product polish linking East Asia to global youth culture.',
    keyStats: [
      { label: 'District Story', value: 'Brick Factory Lofts' },
      { label: 'Connectivity', value: 'Gigabit Standard' },
      { label: 'Active Sectors', value: 'Consumer · AI · Design' },
    ],
    activities: [
      { title: 'Seongsu Loft Demo Nights', cadence: 'Thursdays · 19:00', description: 'Pitch nights blending product engineering, brand design, and global creator reach.' },
      { title: 'Han River Evening Rides', cadence: 'Wednesdays · 18:30', description: 'Scenic cycling along Seoul Forest and the glowing Han River bridges.' },
      { title: 'Pop-Up & Design Safaris', cadence: 'Alternate Saturdays', description: 'Tour Korea’s cutting-edge retail concepts, stationery labs, and ceramic studios.' },
      { title: 'Late-Night Ramen & Code', cadence: 'Fridays · 21:00', description: 'Post-demo informal build sessions with fellow engineers.' },
    ],
    ignitionTags: ['Design Capital', 'Brick Lofts', 'Consumer Tech'],
  },
  TPE: {
    eraBadge: 'Dadaocheng · Historic Tea Port',
    headline: 'Warm mountain-ringed island fueling the world’s hardware supply chain.',
    heritageParagraph:
      'Built around Dadaocheng’s historic river docks where tea, silk, and camphor launched global trade, Taipei unites welcoming night-market community life with the semiconductor and hardware ecosystem driving modern computing.',
    tradeConnection:
      'Taipei connects software founders with prototyping factories, open-source civic tech communities, and East Asian trade routes.',
    keyStats: [
      { label: 'Historic Dock', value: 'Dadaocheng River' },
      { label: 'Global Role', value: 'Hardware Backbone' },
      { label: 'Active Sectors', value: 'Chips · Civic · Hardware' },
    ],
    activities: [
      { title: 'Civic Tech & Open Data', cadence: 'Bi-weekly · 18:30', description: 'Meet Taiwan’s famed g0v-inspired open-source and public-digital innovators.' },
      { title: 'Night Market Community Walks', cadence: 'Fridays · 19:00', description: 'Explore Ningxia and Raohe night markets together after shipping milestones.' },
      { title: 'Elephant Mountain Sunsets', cadence: 'Saturdays · 16:30', description: 'Quick stone-stair hike for sweeping skyline views across Taipei Basin.' },
      { title: 'Hardware Prototyping Labs', cadence: 'Monthly Sunday', description: 'Hands-on PCB, 3D printing, and supply-chain Q&A with local makers.' },
    ],
    ignitionTags: ['Hardware Hub', 'Civic Open Data', 'Night Markets'],
  },

  // Americas
  NYC: {
    eraBadge: '1624 · Brooklyn Navy & Dumbo',
    headline: 'Immigrant port metropolis reborn as the global crossroads for ambitious builders.',
    heritageParagraph:
      'Starting as a 17th-century Dutch maritime trading post at New Amsterdam, New York grew into history’s great engine of publishing, finance, art, and cultural exchange. Brooklyn’s waterfront warehouses now anchor dense clusters of AI, media, and climate teams.',
    tradeConnection:
      'Dumbo and Brooklyn sit directly opposite Lower Manhattan, connecting Ollur’s Americas leg with Europe, Africa, and Latin America.',
    keyStats: [
      { label: 'Historic Root', value: '1624 Trade Post' },
      { label: 'District', value: 'Dumbo Waterfront' },
      { label: 'Active Sectors', value: 'AI · Media · Climate' },
    ],
    activities: [
      { title: 'Waterfront Demo Evenings', cadence: 'Thursdays · 18:30', description: 'High-signal founder demos connecting global visitors with NYC operators and angels.' },
      { title: 'Bridge Sunrise Runs', cadence: 'Tue & Thu · 06:45', description: 'Cross the Brooklyn and Manhattan bridges as the skyline wakes.' },
      { title: 'Global Diaspora Salons', cadence: 'Bi-weekly · 19:00', description: 'Themed nights bringing together African, LatAm, Asian, and European founders in NYC.' },
      { title: 'Museum & Gallery Sundays', cadence: 'Monthly Sunday', description: 'Discounted group excursions to independent art spaces across Brooklyn.' },
    ],
    ignitionTags: ['Global Capital', 'Media & AI', 'Tier 3 Flagship'],
  },
  AUS: {
    eraBadge: 'Eastside · Live Music & Tech',
    headline: 'Sunlit creative hub where indie music culture meets fast-scaling startups.',
    heritageParagraph:
      'Settled along the Colorado River as a frontier capital, Austin earned its independent spirit through live blues, barbecue, and university research at UT Austin. East Austin’s sunlit bungalows now host climate, robotics, and software teams.',
    tradeConnection:
      'Austin bridges North American venture networks directly southward toward Medellín, Mexico City, and São Paulo.',
    keyStats: [
      { label: 'District', value: 'East Austin' },
      { label: 'Uni Anchor', value: 'UT Austin Corridor' },
      { label: 'Active Sectors', value: 'Robotics · SaaS · Audio' },
    ],
    activities: [
      { title: 'Barton Springs Morning Dips', cadence: 'Wed & Sat · 07:30', description: 'Austin’s beloved year-round spring-fed swim before heading to the desks.' },
      { title: 'Backyard Taco & Demo Nights', cadence: 'Fridays · 18:30', description: 'Unpretentious outdoor demos and live acoustic sets under string lights.' },
      { title: 'Lady Bird Lake Trail Loops', cadence: 'Tuesdays · 07:00', description: 'Scenic waterfront runs and walking meetings with fellow residents.' },
      { title: 'North–South Founder Links', cadence: 'Monthly · 18:00', description: 'Connect Austin teams with LatAm engineers and visiting Ollur cohorts.' },
    ],
    ignitionTags: ['Live Music', 'Sunlit Campus', 'LatAm Bridge'],
  },
  MDE: {
    eraBadge: 'Valley of Eternal Spring',
    headline: 'One of Latin America’s inspiring stories of urban reinvention and design.',
    heritageParagraph:
      'Nestled inside the lush Aburrá Valley, Medellín turned around its history through bold public libraries, cable-car transit, and community architecture. El Poblado now buzzes with remote engineers, designers, and Latin American startups.',
    tradeConnection:
      'Matched to US Eastern time zones with springlike weather year-round, Medellín anchors Ollur’s Andes-to-Atlantic bridge.',
    keyStats: [
      { label: 'Climate', value: 'Eternal Spring' },
      { label: 'Civic Pride', value: 'Urban Reinvention' },
      { label: 'Active Sectors', value: 'Remote · Crypto-Free Fin · AI' },
    ],
    activities: [
      { title: 'Metro & Cable-Car Tours', cadence: 'Monthly Saturday', description: 'Experience the innovative public transit and libraries connecting hillside barrios.' },
      { title: 'Rooftop Coffee & Coding', cadence: 'Wednesdays · 09:00', description: 'Colombian specialty pour-overs overlooking green mountain peaks.' },
      { title: 'ES / EN Founder Exchanges', cadence: 'Thursdays · 18:30', description: 'Bilingual demos pairing Colombian engineering squads with global operators.' },
      { title: 'Andes Trail Hikes', cadence: 'Alternate Sundays', description: 'Guided morning hikes outside the valley to reset and build friendships.' },
    ],
    ignitionTags: ['Urban Design', 'Spring Climate', 'Bilingual Hub'],
  },
  GRU: {
    eraBadge: 'Vila Madalena · South America Core',
    headline: 'Latin America’s boldest metropolis of fintech, street art, and scale.',
    heritageParagraph:
      'Founded in 1554 atop a coastal plateau, São Paulo swelled through waves of global migration into South America’s unrivaled engine of industry, design, and Pix-powered fintech. Vila Madalena pairs bohemian murals with cozy courtyards and cafés.',
    tradeConnection:
      'São Paulo links Ollur’s Americas route directly across the Atlantic to Lisbon, Porto, Casablanca, and West Africa.',
    keyStats: [
      { label: 'District', value: 'Vila Madalena' },
      { label: 'Payment Rail', value: 'Pix Fintech Leader' },
      { label: 'Active Sectors', value: 'Fintech · Art · Scale' },
    ],
    activities: [
      { title: 'Pix & LatAm Fintech Nights', cadence: 'Thursdays · 18:30', description: 'Explore instant-payment ecosystems and Latin American distribution at scale.' },
      { title: 'Beco do Batman Mural Walks', cadence: 'Saturdays · 10:00', description: 'Step outside into South America’s iconic open-air street art gallery.' },
      { title: 'PT / EN Samba & Dinner', cadence: 'Fridays · 19:30', description: 'Shared Brazilian plates and live music welcoming global travelers.' },
      { title: 'Ibirapuera Park Runs', cadence: 'Wednesdays · 07:00', description: 'Morning group loops inside Oscar Niemeyer’s modernist urban park.' },
    ],
    ignitionTags: ['Pix Fintech', 'Street Art', 'Lusophone Bridge'],
  },
};

export function getLocationHistory(property: Property): LocationHistoryProfile {
  if (CITY_HISTORY[property.code]) {
    return CITY_HISTORY[property.code];
  }

  return {
    eraBadge: `${property.corridorLeg} · ${property.countryName}`,
    headline: `${property.city}’s meeting point for modern trade, learning, and builder community.`,
    heritageParagraph: `${property.name} sits inside the ${property.country} corridor — chosen for its university energy, historic trade advantage, and accessible transit links. Like the medieval Hanseatic League connecting independent port cities, this outpost gives local students and traveling builders one trusted roof and card.`,
    tradeConnection: `Part of ${property.hubsInLeg} connected hubs across ${property.country}, linking local talent seamlessly to all 10 global regions.`,
    keyStats: [
      { label: 'Global Region', value: property.country },
      { label: 'Outpost Format', value: property.tier },
      { label: 'Local Settlement', value: property.localCurrencyNote.split(' ')[0] },
    ],
    activities: [
      {
        title: 'Weekly Demo Nights',
        cadence: 'Every Thursday · 18:00',
        description: `Share work-in-progress builds with engineers, founders, and mentors based in ${property.city}.`,
      },
      {
        title: 'Neighborhood Heritage Walks',
        cadence: 'Saturdays · 09:00',
        description: `Explore the markets, historic quarters, and cultural landmarks surrounding ${property.name}.`,
      },
      {
        title: 'Build-to-Belong Sessions',
        cadence: 'Sundays · 10:00',
        description: 'Contribute skills in ops, mentoring, or upkeep to earn rent credits and Freestay nights.',
      },
      {
        title: 'Global Cohort Mixers',
        cadence: 'Monthly',
        description: 'Meet arriving builders rotating across Ollur’s 10 connected regions.',
      },
    ],
    ignitionTags: [property.country, 'Global Guild', '24/7 Builder Hub'],
  };
}
