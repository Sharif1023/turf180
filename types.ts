
export enum BookingStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  CANCELLED = 'CANCELLED',
  HOLD = 'HOLD'
}

export enum PaymentMethod {
  CASH = 'CASH',
  CARD = 'CARD',
  BKASH_NAGAD = 'BKASH_NAGAD'
}

export interface Slot {
  id: string;
  startTime: string; // HH:mm
  endTime: string;   // HH:mm
  price: number;
}

// Added Booking interface to resolve export errors
export interface Booking {
  id: string;
  customerName: string;
  phone: string;
  email?: string;
  teamName?: string;
  note?: string;
  date: string; // YYYY-MM-DD
  slots: Slot[];
  totalPrice: number;
  status: BookingStatus;
  paymentMethod: PaymentMethod;
  transactionId?: string;
  senderPhone?: string;
  createdAt: string; // ISO string
  bookingCode: string;
}

export interface CustomSlot {
  id: string;
  startTime: string;
  endTime: string;
  basePrice: number;
}

export interface SpecialDay {
  id: string;
  date: string; // YYYY-MM-DD
  multiplier: number;
}

export interface Amenity {
  id: string;
  icon: string; // Icon identifier (e.g., 'Zap', 'ShieldCheck')
  title: string;
  desc: string;
}

export interface StatItem {
  id: string;
  label: string;
  value: string;
}

export interface FAQItem {
  id: string;
  question: string;
  answer: string;
}

export interface HomeContent {
  heroTitle: string;
  heroSubtitle: string;
  heroImageUrl: string;
  heroBadge: string;
  stats: StatItem[];
  amenities: Amenity[];
  pricingTitle: string;
  pricingDesc: string;
  pricingGallery: string[]; // Array of image URLs for the slider
  faqs: FAQItem[];
}

export interface AdminProfile {
  name: string;
  username: string;
  password: string;
}

export interface TurfSettings {
  name: string;
  location: string;
  openingTime: string;
  closingTime: string;
  slotDuration: number; // in minutes
  customSlots: CustomSlot[];
  fridayMultiplier: number; 
  specialDays: SpecialDay[]; 
  homeContent: HomeContent;
}

export interface Hold {
  id: string;
  date: string;
  slotId: string;
  expiresAt: number;
}

export interface Review {
  id: string;
  author: string;
  rating: number;
  comment: string;
  date: string;
}
