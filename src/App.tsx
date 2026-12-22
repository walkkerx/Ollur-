import { useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { auth, ensureUserProfile, testConnection } from './firebase';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Navbar } from './components/Navbar';
import { HeroSection, type SearchBookingParams } from './components/HeroSection';
import { LocationsSection } from './components/LocationsSection';
import { FeaturesSection } from './components/FeaturesSection';
import { StatsSection } from './components/StatsSection';
import { StudentLifeSection } from './components/StudentLifeSection';
import { ReviewsSection } from './components/ReviewsSection';
import { LiveBestLifeSection } from './components/LiveBestLifeSection';
import { SocialSection } from './components/SocialSection';
import { StayTypesSection } from './components/StayTypesSection';
import { FaqSection } from './components/FaqSection';
import { Footer } from './components/Footer';
import { PropertyDetailModal } from './components/PropertyDetailModal';
import { BookingModal, type BookingModalInit } from './components/BookingModal';
import { PortalModal, type PortalTab } from './components/PortalModal';
import { ContactModal } from './components/ContactModal';
import { PolicyModal } from './components/PolicyModal';
import type { Property, RoomOption, StayType } from './types';

function BasecampApp() {
  const [user, setUser] = useState<User | null>(null);
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [bookingInit, setBookingInit] = useState<BookingModalInit | null>(null);
  const [portalOpen, setPortalOpen] = useState(false);
  const [portalTab, setPortalTab] = useState<PortalTab>('bookings');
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

  const openBooking = (init: BookingModalInit | null = null) => {
    setBookingInit(init);
    setBookingOpen(true);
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
    waitlistOnly: boolean
  ) => {
    setSelectedProperty(null);
    openBooking({
      stayType: property.isHotel ? 'hotel' : 'student',
      propertyCode: property.code,
      roomId: room.id,
      waitlistMode: waitlistOnly,
    });
  };

  const handleSelectStayType = (stayType: StayType) => {
    openBooking({
      stayType,
      propertyCode: stayType === 'hotel' ? 'PC' : stayType === 'short-stay' ? 'KRK' : 'WWEN',
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#111111]">
      <Navbar
        user={user}
        onOpenBooking={() => openBooking(null)}
        onOpenPortal={() => {
          setPortalTab('bookings');
          setPortalOpen(true);
        }}
        onOpenContact={() => setContactOpen(true)}
        onSelectProperty={setSelectedProperty}
      />

      <main className="flex-1">
        <HeroSection onSearchBooking={handleSearchBooking} />
        <LocationsSection
          onSelectProperty={setSelectedProperty}
          onQuickBook={handleQuickBook}
        />
        <FeaturesSection onBookNow={() => openBooking(null)} />
        <StatsSection />
        <StudentLifeSection onBookNow={() => openBooking(null)} />
        <ReviewsSection user={user} />
        <LiveBestLifeSection />
        <SocialSection />
        <StayTypesSection onSelectStayType={handleSelectStayType} />
        <FaqSection onOpenContact={() => setContactOpen(true)} />
      </main>

      <Footer
        onSelectProperty={setSelectedProperty}
        onOpenBooking={() => openBooking(null)}
        onOpenContact={() => setContactOpen(true)}
        onOpenPortal={() => {
          setPortalTab('bookings');
          setPortalOpen(true);
        }}
        onOpenPolicy={setPolicyModal}
      />

      <PropertyDetailModal
        property={selectedProperty}
        onClose={() => setSelectedProperty(null)}
        onBookRoom={handleBookRoomFromDetail}
      />

      <BookingModal
        open={bookingOpen}
        init={bookingInit}
        user={user}
        onClose={() => setBookingOpen(false)}
        onSuccessOpenPortal={(tab) => {
          setBookingOpen(false);
          setPortalTab(tab);
          setPortalOpen(true);
        }}
      />

      <PortalModal
        open={portalOpen}
        initialTab={portalTab}
        user={user}
        onClose={() => setPortalOpen(false)}
        onOpenBooking={() => openBooking(null)}
      />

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
      <BasecampApp />
    </ErrorBoundary>
  );
}
