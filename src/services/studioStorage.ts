import { BrideFolder, BookingStatus, EstimatorState, StudioProfile } from '../types/saajquote';

const KEYS = {
  estimator: 'saajquote_estimator_v1',
  studio: 'saajquote_studio_v1',
  folders: 'saajquote_folders_v1',
};

export const DEFAULT_ESTIMATOR_STATE: EstimatorState = {
  citySlug: 'kolkata',
  mode: 'wedding',
  finish: 'hd',
  selectedEvents: ['wedding', 'reception'],
  selectedSalonServices: ['party_makeup'],
  guestCount: 4,
  drapingCount: 1,
  freshFlowersCount: 0,
  readyByTime: '19:00',
  weddingDate: '2027-01-24',
  includeEarlyMorningFee: false,
  includeOutstationFee: false,
  includeGst: false,
};

export const DEFAULT_STUDIO_PROFILE: StudioProfile = {
  slug: 'glam-by-riya',
  name: 'Glam by Riya',
  ownerName: 'Riya Chatterjee',
  citySlug: 'kolkata',
  cityName: 'Kolkata',
  bio: 'Editorial Bengali & contemporary bridal makeup studio in Ballygunge, Kolkata. Skin-first HD & Airbrush artistry for multi-day Indian weddings.',
  instagramHandle: '@glambyriya.kol',
  whatsappNumber: '919830012345',
  verified: true,
  avatarUrl: '/src/assets/images/studio_riya_avatar_1797925233758.jpg',
  isProTier: false,
  rates: {
    hdBridal: 18500,
    airbrushBridal: 25000,
    signatureBridal: 34000,
    engagement: 12500,
    haldi: 9000,
    mehendi: 9000,
    sangeet: 11500,
    reception: 15500,
    partyMakeup: 4500,
    preBridalSkincare: 8500,
    hairStylingSpa: 3200,
    guestRate: 2800,
    bulkDiscountThreshold: 10,
    bulkDiscountPercent: 15,
    minGuestFloor: 2000,
    drapingPerPerson: 800,
    freshFlowersPerPerson: 1200,
    earlyMorningFee: 2500,
    outstationFee: 7000,
    gstEnabledByDefault: false,
  },
};

export const DEFAULT_BRIDE_FOLDERS: BrideFolder[] = [
  {
    id: 'bf-ananya-2027',
    studioSlug: 'glam-by-riya',
    brideName: 'Ananya Sen',
    phone: '+91 98311 40219',
    cityName: 'Kolkata',
    weddingDate: '2027-01-24',
    readyByTime: '19:00',
    slotWindow: 'Evening',
    events: ['Haldi', 'Mehendi', 'Wedding (HD)', 'Reception'],
    guestCount: 6,
    finishLabel: 'HD Bridal',
    totalValue: 68800,
    advancePaid: 25000,
    balanceDue: 43800,
    status: 'Confirmed',
    assignedArtists: 3,
    notes: 'Traditional Bengali red Banarasi for biye; soft rose-gold drape for bou-bhat reception.',
    createdAt: '2026-12-10',
  },
  {
    id: 'bf-ishita-2027',
    studioSlug: 'glam-by-riya',
    brideName: 'Ishita Mukherjee',
    phone: '+91 98744 21805',
    cityName: 'Kolkata',
    weddingDate: '2027-01-24',
    readyByTime: '18:30',
    slotWindow: 'Evening',
    events: ['Wedding (Airbrush)', 'Sangeet'],
    guestCount: 10,
    finishLabel: 'Airbrush Bridal',
    totalValue: 60300,
    advancePaid: 0,
    balanceDue: 60300,
    status: 'New Enquiry',
    assignedArtists: 4,
    notes: 'Enquired via Instagram bio link. Venue: ITC Royal Bengal. Same evening as Ananya Sen!',
    createdAt: '2026-12-20',
  },
  {
    id: 'bf-debolina-2027',
    studioSlug: 'glam-by-riya',
    brideName: 'Debolina Roy',
    phone: '+91 90072 88310',
    cityName: 'Kolkata',
    weddingDate: '2027-01-29',
    readyByTime: '06:30',
    slotWindow: 'Morning',
    events: ['Engagement', 'Wedding (Signature)'],
    guestCount: 4,
    finishLabel: 'Signature Luxury',
    totalValue: 60200,
    advancePaid: 15000,
    balanceDue: 45200,
    status: 'Date Held',
    assignedArtists: 2,
    notes: 'Morning Muhurtham callout at 3:30 AM. Fresh jasmine veni confirmed.',
    createdAt: '2026-12-16',
  },
  {
    id: 'bf-shruti-2026',
    studioSlug: 'glam-by-riya',
    brideName: 'Shruti Banerjee',
    phone: '+91 98305 67112',
    cityName: 'Kolkata',
    weddingDate: '2027-01-14',
    readyByTime: '18:00',
    slotWindow: 'Evening',
    events: ['Haldi', 'Wedding (HD)', 'Reception'],
    guestCount: 5,
    finishLabel: 'HD Bridal',
    totalValue: 57000,
    advancePaid: 57000,
    balanceDue: 0,
    status: 'Completed',
    assignedArtists: 3,
    notes: 'Full payment settled via UPI after Reception touch-up.',
    createdAt: '2026-11-28',
  },
];

function safeRead<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return { ...fallback, ...JSON.parse(raw) };
  } catch {
    return fallback;
  }
}

function safeReadArray<T>(key: string, fallback: T[]): T[] {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : fallback;
  } catch {
    return fallback;
  }
}

export function loadEstimatorState(): EstimatorState {
  return safeRead<EstimatorState>(KEYS.estimator, DEFAULT_ESTIMATOR_STATE);
}

export function saveEstimatorState(state: EstimatorState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(KEYS.estimator, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function loadStudioProfile(): StudioProfile {
  const loaded = safeRead<StudioProfile>(KEYS.studio, DEFAULT_STUDIO_PROFILE);
  return {
    ...DEFAULT_STUDIO_PROFILE,
    ...loaded,
    rates: {
      ...DEFAULT_STUDIO_PROFILE.rates,
      ...(loaded.rates || {}),
    },
  };
}

export function saveStudioProfile(profile: StudioProfile): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(KEYS.studio, JSON.stringify(profile));
  } catch {
    // Ignore
  }
}

export function loadBrideFolders(): BrideFolder[] {
  return safeReadArray<BrideFolder>(KEYS.folders, DEFAULT_BRIDE_FOLDERS);
}

export function saveBrideFolders(folders: BrideFolder[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(KEYS.folders, JSON.stringify(folders));
  } catch {
    // Ignore
  }
}

export function getSlotWindow(readyByTime: string): 'Morning' | 'Evening' {
  const [hStr] = readyByTime.split(':');
  const h = Number(hStr);
  return !Number.isNaN(h) && h < 13 ? 'Morning' : 'Evening';
}

export function detectDateConflicts(folders: BrideFolder[]): Record<string, BrideFolder[]> {
  const conflicts: Record<string, BrideFolder[]> = {};
  for (const folder of folders) {
    const overlapping = folders.filter(
      (other) =>
        other.id !== folder.id &&
        other.weddingDate === folder.weddingDate &&
        other.slotWindow === folder.slotWindow &&
        other.status !== 'Completed'
    );
    if (overlapping.length > 0) {
      conflicts[folder.id] = overlapping;
    }
  }
  return conflicts;
}

export function updateFolderStatusInList(
  folders: BrideFolder[],
  folderId: string,
  status: BookingStatus
): BrideFolder[] {
  return folders.map((f) => (f.id === folderId ? { ...f, status } : f));
}

export function recordAdvancePaymentInList(
  folders: BrideFolder[],
  folderId: string,
  paymentAmount: number
): BrideFolder[] {
  return folders.map((f) => {
    if (f.id !== folderId) return f;
    const newAdvance = Math.min(f.totalValue, Math.max(0, f.advancePaid + paymentAmount));
    return {
      ...f,
      advancePaid: newAdvance,
      balanceDue: Math.max(0, f.totalValue - newAdvance),
      status: f.status === 'New Enquiry' && newAdvance > 0 ? 'Date Held' : f.status,
    };
  });
}
