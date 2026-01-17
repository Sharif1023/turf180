
import { Booking, BookingStatus, TurfSettings, Hold, Slot, CustomSlot, Review, AdminProfile } from './types';

const STORAGE_KEYS = {
  BOOKINGS: 'eliteturf_bookings',
  SETTINGS: 'eliteturf_settings',
  HOLDS: 'eliteturf_holds',
  REVIEWS: 'eliteturf_reviews',
  ADMIN: 'eliteturf_admin_profile'
};

const DEFAULT_ADMIN: AdminProfile = {
  name: "Super Admin",
  username: "admin",
  password: "admin123"
};

const DEFAULT_REVIEWS: Review[] = [
  { id: 'r1', author: "Alex Rodriguez", rating: 5, comment: "Best turf in the city! The lighting is amazing for late night games, and the management is super friendly.", date: new Date().toISOString() },
  { id: 'r2', author: "Sarah Jenkins", rating: 5, comment: "Great facilities. The locker rooms are cleaner than any other place I've played. Highly recommended for corporate teams.", date: new Date().toISOString() },
  { id: 'r3', author: "Mike Thompson", rating: 4, comment: "Fantastic pitch quality. It feels very close to natural grass. Easy booking process through the website too!", date: new Date().toISOString() }
];

const DEFAULT_CUSTOM_SLOTS: CustomSlot[] = [
  { id: '1', startTime: '06:00', endTime: '07:00', basePrice: 1000 },
  { id: '2', startTime: '07:00', endTime: '08:00', basePrice: 1000 },
  { id: '3', startTime: '08:00', endTime: '09:00', basePrice: 1000 },
  { id: '4', startTime: '16:00', endTime: '17:00', basePrice: 1500 },
  { id: '5', startTime: '17:00', endTime: '18:00', basePrice: 1500 },
  { id: '6', startTime: '20:00', endTime: '21:00', basePrice: 1800 },
  { id: '7', startTime: '21:00', endTime: '22:00', basePrice: 1800 },
];

const DEFAULT_SETTINGS: TurfSettings = {
  name: "Elite Turf Arena",
  location: "Green Valley Sports Complex, Sector 45",
  openingTime: "06:00",
  closingTime: "23:00",
  slotDuration: 60,
  customSlots: DEFAULT_CUSTOM_SLOTS,
  fridayMultiplier: 1.2,
  specialDays: [],
  homeContent: {
    heroTitle: "Play Like a Pro on Our Elite Arenas",
    heroSubtitle: "Experience the finest synthetic grass, floodlit matches, and top-tier amenities. Book your slot in seconds.",
    heroImageUrl: "https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&q=80&w=2000",
    heroBadge: "Premium FIFA Grade Turf",
    stats: [
      { id: 's1', label: "Matches Played", value: "5000+" },
      { id: 's2', label: "User Rating", value: "4.9/5" },
      { id: 's3', label: "Availability", value: "24/7" },
      { id: 's4', label: "Secure Booking", value: "100%" }
    ],
    amenities: [
      { id: 'a1', icon: 'Zap', title: "High-Lux Lighting", desc: "Broadcast floodlights for perfect night matches." },
      { id: 'a2', icon: 'ShieldCheck', title: "FIFA Grade Turf", desc: "Anti-injury monofilament synthetic grass." },
      { id: 'a3', icon: 'Users', title: "Dressing Rooms", desc: "Hygienic locker rooms with secure storage." },
      { id: 'a4', icon: 'Coffee', title: "Players Lounge", desc: "Refreshments for high-intensity matches." },
      { id: 'a5', icon: 'Wind', title: "Fresh Atmosphere", desc: "Open-air design with great ventilation." },
      { id: 'a6', icon: 'Trophy', title: "Tournaments", desc: "Professional setup for corporate cups." }
    ],
    pricingTitle: "Simple & Fair Pricing For Everyone",
    pricingDesc: "Choose the time that suits your squad. We offer competitive rates with no hidden fees. Regular players get special corporate discounts.",
    pricingGallery: [
      "https://images.unsplash.com/photo-1518604666860-9ed391f76460?auto=format&fit=crop&q=80&w=1000",
      "https://images.unsplash.com/photo-1431324155629-1a6eda1eed15?auto=format&fit=crop&q=80&w=1000",
      "https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&q=80&w=1000"
    ],
    faqs: [
      { id: 'f1', question: "What is your cancellation policy?", answer: "Cancellations made 24 hours before the slot are eligible for a full refund or credit for a future game." },
      { id: 'f2', question: "Do you provide bibs and footballs?", answer: "Yes, we provide 2 footballs and 2 sets of team bibs per booking at no extra cost." },
      { id: 'f3', question: "Can we wear metal-studded boots?", answer: "No, metal studs are not allowed. Only rubber studs or flat-sole football shoes are permitted to maintain turf quality." },
      { id: 'f4', question: "Is parking available?", answer: "Yes, we have free secure parking for over 50 vehicles within the sports complex." }
    ]
  }
};

export const getSettings = (): TurfSettings => {
  const stored = localStorage.getItem(STORAGE_KEYS.SETTINGS);
  return stored ? JSON.parse(stored) : DEFAULT_SETTINGS;
};

export const saveSettings = (settings: TurfSettings) => {
  localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
};

export const getAdminProfile = (): AdminProfile => {
  const stored = localStorage.getItem(STORAGE_KEYS.ADMIN);
  return stored ? JSON.parse(stored) : DEFAULT_ADMIN;
};

export const saveAdminProfile = (profile: AdminProfile) => {
  localStorage.setItem(STORAGE_KEYS.ADMIN, JSON.stringify(profile));
};

export const getBookings = (): Booking[] => {
  const stored = localStorage.getItem(STORAGE_KEYS.BOOKINGS);
  return stored ? JSON.parse(stored) : [];
};

export const saveBooking = (booking: Booking) => {
  const bookings = getBookings();
  bookings.push(booking);
  localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(bookings));
};

export const updateBookingStatus = (id: string, status: BookingStatus) => {
  const bookings = getBookings();
  const index = bookings.findIndex(b => b.id === id);
  if (index !== -1) {
    bookings[index].status = status;
    localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(bookings));
  }
};

export const deleteBooking = (id: string) => {
  const bookings = getBookings();
  const filtered = bookings.filter(b => b.id !== id);
  localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(filtered));
};

export const getReviews = (): Review[] => {
  const stored = localStorage.getItem(STORAGE_KEYS.REVIEWS);
  return stored ? JSON.parse(stored) : DEFAULT_REVIEWS;
};

export const saveReview = (review: Review) => {
  const reviews = getReviews();
  reviews.unshift(review); // Add new to top
  localStorage.setItem(STORAGE_KEYS.REVIEWS, JSON.stringify(reviews));
};

export const deleteReview = (id: string) => {
  const reviews = getReviews();
  const filtered = reviews.filter(r => r.id !== id);
  localStorage.setItem(STORAGE_KEYS.REVIEWS, JSON.stringify(filtered));
};

export const getHolds = (): Hold[] => {
  const stored = localStorage.getItem(STORAGE_KEYS.HOLDS);
  const holds: Hold[] = stored ? JSON.parse(stored) : [];
  const now = Date.now();
  const validHolds = holds.filter(h => h.expiresAt > now);
  if (validHolds.length !== holds.length) {
    localStorage.setItem(STORAGE_KEYS.HOLDS, JSON.stringify(validHolds));
  }
  return validHolds;
};

export const addHold = (date: string, slotId: string) => {
  const holds = getHolds();
  const newHold: Hold = {
    id: Math.random().toString(36).substr(2, 9),
    date,
    slotId,
    expiresAt: Date.now() + 10 * 60 * 1000
  };
  holds.push(newHold);
  localStorage.setItem(STORAGE_KEYS.HOLDS, JSON.stringify(holds));
};

export const removeHold = (date: string, slotId: string) => {
  const holds = getHolds();
  const filtered = holds.filter(h => !(h.date === date && h.slotId === slotId));
  localStorage.setItem(STORAGE_KEYS.HOLDS, JSON.stringify(filtered));
};

export const generateSlots = (dateString: string): Slot[] => {
  const settings = getSettings();
  const date = new Date(dateString + 'T00:00:00');
  const day = date.getDay();
  const isFriday = day === 5;
  const specialDayRule = settings.specialDays?.find(s => s.date === dateString);
  let activeMultiplier = 1.0;
  if (specialDayRule) {
    activeMultiplier = specialDayRule.multiplier;
  } else if (isFriday) {
    activeMultiplier = settings.fridayMultiplier;
  }
  
  return settings.customSlots.map(cs => {
    const finalPrice = Math.round(cs.basePrice * activeMultiplier);
    return {
      id: `${cs.startTime}-${cs.endTime}`,
      startTime: cs.startTime,
      endTime: cs.endTime,
      price: finalPrice
    };
  }).sort((a, b) => a.startTime.localeCompare(b.startTime));
};
