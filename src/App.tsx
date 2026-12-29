import { useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { auth, ensureUserProfile, testConnection } from './firebase';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LocaleProvider } from './contexts/LocaleContext';
import { Navbar } from './components/Navbar';
import { HeroSection, type SearchBookingParams } from './components/HeroSection';
import { LocationsSection } from './components/LocationsSection';
import { FeaturesSection } from './components/FeaturesSection';
import { StatsSection } from './components/StatsSection';
import { StudentLifeSection } from './components/StudentLifeSection';
import { ReviewsSection } from './components/ReviewsSection';
import { LiveBestLifeSection } from './components/LiveBestLifeSection';
import { LiveWorkOwnSection } from './components/LiveWorkOwnSection';
import { OwnershipPathSection } from './components/OwnershipPathSection';
import { ListPropertyPage } from './components/ListPropertyPage';
import { FindCommunityPage } from './components/FindCommunityPage';
import { BecomeMemberPage } from './components/BecomeMemberPage';
import { SocialSection } from './components/SocialSection';
import { StayTypesSection } from './components/StayTypesSection';
import { FaqSection } from './components/FaqSection';
import { Footer } from './components/Footer';
import type { BookingModalInit } from './components/BookingModal';
import { BookingResultsPage } from './components/BookingResultsPage';
import { PortalModal, type PortalTab } from './components/PortalModal';
import { ContactModal } from './components/ContactModal';
import { PolicyModal } from './components/PolicyModal';
import { AboutPage } from './components/AboutPage';
import { LocationDetailPage } from './components/LocationDetailPage';
import { getPropertyContact } from './data/locationDetails';
import { ALL_PROPERTIES } from './data/properties';
import type { Property, PropertyCode, RoomOption, StayType } from './types';

type ActivePage =
  | 'home'
  | 'about'
  | 'location'
  | 'booking'
  | 'list-property'
  | 'communities'
  | 'become-member'
  | 'portal';

const VALID_PORTAL_TABS: PortalTab[] = [
  'overview',
  'passport',
  'coop',
  'events',
  'community',
  'bookings',
  'waitlist',
  'inquiries',
  'properties',
  'cohorts',
  'profile',
  'guides',
  'admin',
];

function buildBookingHash(init: BookingModalInit | null): string {
  if (!init) return '#booking/results';
  const params = new URLSearchParams();
  if (init.propertyCode) params.set('property', init.propertyCode);
  if (init.stayType) params.set('stay', init.stayType);
  if (init.roomId) params.set('room', init.roomId);
  if (init.checkIn) params.set('from', init.checkIn);
  if (init.checkOut) params.set('to', init.checkOut);
  if (init.guests && init.guests > 0) params.set('people', String(init.guests));
  if (init.promoCode) params.set('promo', init.promoCode);
  if (init.waitlistMode) params.set('waitlist', '1');
  const qs = params.toString();
  return qs ? `#booking/results?${qs}` : '#booking/results';
}

function parseBookingHash(hash: string): BookingModalInit | null {
  const qIndex = hash.indexOf('?');
  const params = new URLSearchParams(qIndex >= 0 ? hash.slice(qIndex + 1) : '');
  const rawProp = params.get('property')?.toUpperCase() || '';
  const matchedProp = ALL_PROPERTIES.find((p) => p.code.toUpperCase() === rawProp);
  const rawStay = params.get('stay');
  const stayType: StayType =
    rawStay === 'hotel' || rawStay === 'short-stay' || rawStay === 'student'
      ? rawStay
      : matchedProp?.isHotel
      ? 'hotel'
      : 'student';
  const propertyCode: PropertyCode =
    matchedProp?.code || (stayType === 'hotel' ? 'DXB' : 'KLA');
  const guestsRaw = Number(params.get('people'));
  return {
    stayType,
    propertyCode,
    roomId: params.get('room') || undefined,
    checkIn: params.get('from') || undefined,
    checkOut: params.get('to') || undefined,
    guests:
      Number.isFinite(guestsRaw) && guestsRaw >= 1 && guestsRaw <= 4
        ? Math.round(guestsRaw)
        : undefined,
    promoCode: params.get('promo') || undefined,
    waitlistMode: params.get('waitlist') === '1',
  };
}

function parseHashRoute(): {
  page: ActivePage;
  location: Property | null;
  bookingInit: BookingModalInit | null;
  portalTab: PortalTab | null;
} {
  if (typeof window === 'undefined') {
    return { page: 'home', location: null, bookingInit: null, portalTab: null };
  }
  const h = window.location.hash;
  if (h === '#about') return { page: 'about', location: null, bookingInit: null, portalTab: null };
  if (h === '#list-property') return { page: 'list-property', location: null, bookingInit: null, portalTab: null };
  if (h === '#communities') return { page: 'communities', location: null, bookingInit: null, portalTab: null };
  if (h === '#become-member') return { page: 'become-member', location: null, bookingInit: null, portalTab: null };
  if (h === '#portal' || h.startsWith('#portal/')) {
    const rawTab = h.startsWith('#portal/') ? h.slice('#portal/'.length) : 'overview';
    const validTab = VALID_PORTAL_TABS.includes(rawTab as PortalTab)
      ? (rawTab as PortalTab)
      : 'overview';
    return { page: 'portal', location: null, bookingInit: null, portalTab: validTab };
  }
  if (h.startsWith('#location/')) {
    const code = h.slice('#location/'.length).toUpperCase();
    const match = ALL_PROPERTIES.find((p) => p.code.toUpperCase() === code) || null;
    if (match) return { page: 'location', location: match, bookingInit: null, portalTab: null };
  }
  if (h.startsWith('#booking/results')) {
    return {
      page: 'booking',
      location: null,
      bookingInit: parseBookingHash(h),
      portalTab: null,
    };
  }
  return { page: 'home', location: null, bookingInit: null, portalTab: null };
}

function OllurApp() {
  const initialRoute = parseHashRoute();
  const [user, setUser] = useState<User | null>(null);
  const [activePage, setActivePage] = useState<ActivePage>(initialRoute.page);
  const [activeLocation, setActiveLocation] = useState<Property | null>(initialRoute.location);
  const [bookingInit, setBookingInit] = useState<BookingModalInit | null>(initialRoute.bookingInit);
  const [portalTab, setPortalTab] = useState<PortalTab>(initialRoute.portalTab || 'overview');
  const [contactOpen, setContactOpen] = useState(false);
  const [policyModal, setPolicyModal] = useState<'privacy' | 'terms' | 'cookies' | null>(null);

  useEffect(() => {
    testConnection();
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        try {
          await ensureUserProfile(nextUser);
        } catch {
          // Handled inside ensureUserProfile logger
        }
      }
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    const syncFromHash = () => {
      const next = parseHashRoute();
      if (next.page === 'about') {
        setActivePage('about');
        setActiveLocation(null);
      } else if (next.page === 'list-property') {
        setActivePage('list-property');
        setActiveLocation(null);
      } else if (next.page === 'communities') {
        setActivePage('communities');
        setActiveLocation(null);
      } else if (next.page === 'become-member') {
        setActivePage('become-member');
        setActiveLocation(null);
      } else if (next.page === 'portal') {
        setActivePage('portal');
        setActiveLocation(null);
        if (next.portalTab) setPortalTab(next.portalTab);
      } else if (next.page === 'location' && next.location) {
        setActivePage('location');
        setActiveLocation(next.location);
      } else if (next.page === 'booking') {
        setActivePage('booking');
        setActiveLocation(null);
        setBookingInit(next.bookingInit);
      } else if (window.location.hash === '' || window.location.hash === '#top') {
        setActivePage('home');
        setActiveLocation(null);
      }
    };
    window.addEventListener('hashchange', syncFromHash);
    return () => window.removeEventListener('hashchange', syncFromHash);
  }, []);

  const openPortal = (tab: PortalTab = 'overview') => {
    setPortalTab(tab);
    setActiveLocation(null);
    setActivePage('portal');
    window.history.replaceState(null, '', tab === 'overview' ? '#portal' : `#portal/${tab}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openLocationPage = (property: Property) => {
    setActiveLocation(property);
    setActivePage('location');
    window.history.replaceState(null, '', `#location/${property.code}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateTo = (
    page: 'home' | 'about' | 'list-property' | 'communities' | 'become-member',
    scrollTarget?: string
  ) => {
    setActivePage(page);
    setActiveLocation(null);
    if (page === 'about') {
      window.history.replaceState(null, '', '#about');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (page === 'list-property') {
      window.history.replaceState(null, '', '#list-property');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (page === 'communities') {
      window.history.replaceState(null, '', '#communities');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    if (page === 'become-member') {
      window.history.replaceState(null, '', '#become-member');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    if (scrollTarget) {
      window.history.replaceState(null, '', `#${scrollTarget}`);
      window.setTimeout(() => {
        const el = document.getElementById(scrollTarget);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
      }, 60);
    } else {
      window.history.replaceState(null, '', '#top');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const openBooking = (init: BookingModalInit | null = null) => {
    setBookingInit(init);
    setActiveLocation(null);
    setActivePage('booking');
    window.history.replaceState(null, '', buildBookingHash(init));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const syncBookingUrl = (nextInit: BookingModalInit) => {
    window.history.replaceState(null, '', buildBookingHash(nextInit));
  };

  const handleSearchBooking = (params: SearchBookingParams) => {
    openBooking({
      stayType: params.stayType,
      propertyCode: params.propertyCode,
      checkIn: params.checkIn,
      checkOut: params.checkOut,
      guests: params.guests,
      promoCode: params.promoCode,
    });
  };

  const handleQuickBook = (property: Property) => {
    openBooking({
      stayType: property.isHotel ? 'hotel' : 'student',
      propertyCode: property.code,
      roomId: property.rooms[0]?.id,
      waitlistMode: !property.rooms[0]?.available,
    });
  };

  const handleBookRoomFromDetail = (
    property: Property,
    room: RoomOption,
    waitlistOnly: boolean,
    promoCode?: string,
    checkIn?: string,
    guests?: number,
    checkOut?: string
  ) => {
    openBooking({
      stayType: property.isHotel ? 'hotel' : 'student',
      propertyCode: property.code,
      roomId: room.id,
      waitlistMode: waitlistOnly,
      promoCode,
      checkIn,
      checkOut,
      guests,
    });
  };

  const handleSelectStayType = (stayType: StayType) => {
    openBooking({
      stayType,
      propertyCode: stayType === 'hotel' ? 'DXB' : stayType === 'short-stay' ? 'ZNZ' : 'KLA',
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#111111]">
      {activePage === 'booking' ? (
        <BookingResultsPage
          init={bookingInit}
          user={user}
          onExitHome={() => navigateTo('home')}
          onOpenLocation={openLocationPage}
          onOpenPortal={(tab = 'bookings') => openPortal(tab)}
          onOpenContact={() => setContactOpen(true)}
          onOpenFaqs={() => navigateTo('home', 'faqs')}
          onOpenPolicy={setPolicyModal}
          onSyncUrlParams={syncBookingUrl}
        />
      ) : (
        <>
          <Navbar
            user={user}
            activePage={
              activePage === 'about' ||
              activePage === 'list-property' ||
              activePage === 'communities' ||
              activePage === 'become-member'
                ? activePage
                : 'home'
            }
            contactInfo={
              activePage === 'location' && activeLocation
                ? getPropertyContact(activeLocation)
                : null
            }
            onNavigate={navigateTo}
            onOpenBooking={() => openBooking(null)}
            onOpenPortal={() => openPortal('overview')}
            onOpenContact={() => setContactOpen(true)}
            onSelectProperty={openLocationPage}
          />

          <main className="flex-1">
            {activePage === 'about' ? (
              <AboutPage
                onDiscoverLocations={() => navigateTo('home', 'locations')}
                onOpenBooking={() => openBooking(null)}
              />
            ) : activePage === 'list-property' ? (
              <ListPropertyPage
                user={user}
                onBackHome={() => navigateTo('home')}
              />
            ) : activePage === 'communities' ? (
              <FindCommunityPage
                onSelectProperty={openLocationPage}
                onQuickBook={handleQuickBook}
                onBackHome={() => navigateTo('home')}
                onOpenGroupBooking={() => openPortal('cohorts')}
              />
            ) : activePage === 'become-member' ? (
              <BecomeMemberPage
                onBackHome={() => navigateTo('home')}
                onOpenBooking={() => openBooking(null)}
                onOpenPortal={() => openPortal('overview')}
                onFindCommunity={() => navigateTo('communities')}
              />
            ) : activePage === 'portal' ? (
              <PortalModal
                open
                mode="page"
                initialTab={portalTab}
                user={user}
                onClose={() => navigateTo('home')}
                onOpenBooking={() => openBooking(null)}
                onOpenContact={() => setContactOpen(true)}
                onListProperty={() => navigateTo('list-property')}
                onTabChange={(nextTab) => {
                  setPortalTab(nextTab);
                  window.history.replaceState(
                    null,
                    '',
                    nextTab === 'overview' ? '#portal' : `#portal/${nextTab}`
                  );
                }}
              />
            ) : activePage === 'location' && activeLocation ? (
              <LocationDetailPage
                key={activeLocation.code}
                property={activeLocation}
                user={user}
                onSelectProperty={openLocationPage}
                onBookRoom={handleBookRoomFromDetail}
                onOpenContact={() => setContactOpen(true)}
                onViewAllFaqs={() => navigateTo('home', 'faqs')}
              />
            ) : (
              <>
                <HeroSection onSearchBooking={handleSearchBooking} />
                <LocationsSection
                  onSelectProperty={openLocationPage}
                  onQuickBook={handleQuickBook}
                />
                <FeaturesSection onBookNow={() => openBooking(null)} />
                <StatsSection />
                <StudentLifeSection onBookNow={() => openBooking(null)} />
                <ReviewsSection user={user} />
                <LiveBestLifeSection />
                <LiveWorkOwnSection
                  onBookNow={() => openBooking(null)}
                  onOpenContact={() => setContactOpen(true)}
                  onOpenListProperty={() => navigateTo('list-property')}
                />
                <OwnershipPathSection
                  onBookNow={() => openBooking(null)}
                  onClaimFounder={() => navigateTo('home', 'live-work-own')}
                />
                <SocialSection />
                <StayTypesSection onSelectStayType={handleSelectStayType} />
                <FaqSection onOpenContact={() => setContactOpen(true)} />
              </>
            )}
          </main>

          <Footer
            onSelectProperty={openLocationPage}
            onNavigateAbout={() => navigateTo('about')}
            onNavigateListProperty={() => navigateTo('list-property')}
            onNavigateCommunities={() => navigateTo('communities')}
            onNavigateBecomeMember={() => navigateTo('become-member')}
            onNavigateHome={(scrollTarget) => navigateTo('home', scrollTarget)}
            onOpenBooking={() => openBooking(null)}
            onOpenContact={() => setContactOpen(true)}
            onOpenPortal={() => openPortal('overview')}
            onOpenPolicy={setPolicyModal}
          />
        </>
      )}

      <ContactModal
        open={contactOpen}
        user={user}
        onClose={() => setContactOpen(false)}
      />

      <PolicyModal
        policy={policyModal}
        onClose={() => setPolicyModal(null)}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <LocaleProvider>
        <OllurApp />
      </LocaleProvider>
    </ErrorBoundary>
  );
}
