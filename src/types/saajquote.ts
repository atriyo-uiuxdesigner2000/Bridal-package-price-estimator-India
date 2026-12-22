export type CityTier = 'Tier-1 Metro' | 'Tier-1.5 Cultural Hub' | 'Tier-2 City';

export type BridalFinish = 'hd' | 'airbrush' | 'signature';

export type EstimatorTabMode = 'wedding' | 'salon';

export type WeddingEventId =
  | 'wedding'
  | 'engagement'
  | 'haldi'
  | 'mehendi'
  | 'sangeet'
  | 'reception';

export type SalonServiceId =
  | 'party_makeup'
  | 'pre_bridal_skincare'
  | 'hair_styling_spa';

export interface CityRateBenchmark {
  slug: string;
  name: string;
  state: string;
  tier: CityTier;
  multiplier: number;
  bridalStyleNote: string;
  popularSeasonNote: string;
  nearbySlugs: string[];
}

export interface PackagePreset {
  slug: string;
  title: string;
  shortTitle: string;
  subtitle: string;
  description: string;
  styleNote: string;
  mode: EstimatorTabMode;
  recommendedFinish: BridalFinish;
  defaultEvents: WeddingEventId[];
  defaultSalonServices: SalonServiceId[];
  defaultGuests: number;
  defaultCitySlug: string;
  relatedSlugs: string[];
}

export interface EstimatorState {
  citySlug: string;
  mode: EstimatorTabMode;
  finish: BridalFinish;
  selectedEvents: WeddingEventId[];
  selectedSalonServices: SalonServiceId[];
  guestCount: number;
  drapingCount: number;
  freshFlowersCount: number;
  readyByTime: string;
  weddingDate: string;
  includeEarlyMorningFee: boolean;
  includeOutstationFee: boolean;
  includeGst: boolean;
}

export interface RateCard {
  hdBridal: number;
  airbrushBridal: number;
  signatureBridal: number;
  engagement: number;
  haldi: number;
  mehendi: number;
  sangeet: number;
  reception: number;
  partyMakeup: number;
  preBridalSkincare: number;
  hairStylingSpa: number;
  guestRate: number;
  bulkDiscountThreshold: number;
  bulkDiscountPercent: number;
  minGuestFloor: number;
  drapingPerPerson: number;
  freshFlowersPerPerson: number;
  earlyMorningFee: number;
  outstationFee: number;
  gstEnabledByDefault: boolean;
}

export interface StudioProfile {
  slug: string;
  name: string;
  ownerName: string;
  citySlug: string;
  cityName: string;
  bio: string;
  instagramHandle: string;
  whatsappNumber: string;
  verified: boolean;
  avatarUrl: string;
  isProTier: boolean;
  rates: RateCard;
}

export type BookingStatus = 'New Enquiry' | 'Date Held' | 'Confirmed' | 'Completed';

export interface BrideFolder {
  id: string;
  studioSlug: string;
  brideName: string;
  phone: string;
  cityName: string;
  weddingDate: string;
  readyByTime: string;
  slotWindow: 'Morning' | 'Evening';
  events: string[];
  guestCount: number;
  finishLabel: string;
  totalValue: number;
  advancePaid: number;
  balanceDue: number;
  status: BookingStatus;
  assignedArtists: number;
  notes: string;
  createdAt: string;
}

export interface EstimateLineItem {
  id: string;
  label: string;
  detail?: string;
  amount: number;
}

export interface EstimateBreakdown {
  lineItems: EstimateLineItem[];
  bridalAndEventsSubtotal: number;
  guestBaseTotal: number;
  guestDiscountPercent: number;
  guestDiscountAmount: number;
  guestFloorApplied: boolean;
  effectivePerGuestRate: number;
  guestFinalTotal: number;
  addOnsTotal: number;
  preTaxTotal: number;
  gstAmount: number;
  grandTotal: number;
  prepMinutes: number;
  prepHoursLabel: string;
  recommendedStartTime: string;
  artistsRequired: number;
  isEarlyMorningWindow: boolean;
}
