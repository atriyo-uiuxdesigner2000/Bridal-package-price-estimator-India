import { PackagePreset } from '../types/saajquote';

export const PACKAGES_DATA: PackagePreset[] = [
  {
    slug: 'hd-bridal-makeup',
    title: 'HD Bridal Makeup Package',
    shortTitle: 'HD Bridal Makeup',
    subtitle: 'Soft-focus 4K camera finish for wedding photography.',
    description:
      'High-definition liquid and cream formulation that diffuses texture under 4K flash and warm mandap lighting without feeling heavy.',
    styleNote: 'Ideal for evening lagna, indoor banquet receptions, and classic red or pastel lehengas.',
    mode: 'wedding',
    recommendedFinish: 'hd',
    defaultEvents: ['wedding', 'reception'],
    defaultSalonServices: [],
    defaultGuests: 4,
    defaultCitySlug: 'kolkata',
    relatedSlugs: ['airbrush-bridal-makeup', 'bengali-bridal-makeup', 'sangeet-party-makeup'],
  },
  {
    slug: 'airbrush-bridal-makeup',
    title: 'Airbrush Bridal Makeup Package',
    shortTitle: 'Airbrush Bridal',
    subtitle: '14-hour sweat-proof silicone mist for humid pheras.',
    description:
      'Micro-atomized waterproof base applied via airbrush compressor for transfer-proof durability during emotional vidaai and coastal or daytime weddings.',
    styleNote: 'Recommended for humid cities (Mumbai, Chennai, Kolkata) and outdoor garden venues.',
    mode: 'wedding',
    recommendedFinish: 'airbrush',
    defaultEvents: ['wedding', 'sangeet'],
    defaultSalonServices: [],
    defaultGuests: 6,
    defaultCitySlug: 'mumbai',
    relatedSlugs: ['hd-bridal-makeup', 'south-indian-bridal-makeup', 'bengali-bridal-makeup'],
  },
  {
    slug: 'bengali-bridal-makeup',
    title: 'Bengali Bridal Makeup & Chandan Package',
    shortTitle: 'Bengali Bridal',
    subtitle: 'Kohl eyes, chandan art, and Banarasi draping.',
    description:
      'Complete Kolkata & Eastern-India bridal package combining waterproof base work, bespoke forehead chandan motifs, mukut placement, and crisp saree draping.',
    styleNote: 'Pre-configured with Wedding + Reception + 4 family members for realistic bou-bhat and biye planning.',
    mode: 'wedding',
    recommendedFinish: 'hd',
    defaultEvents: ['wedding', 'reception'],
    defaultSalonServices: [],
    defaultGuests: 4,
    defaultCitySlug: 'kolkata',
    relatedSlugs: ['hd-bridal-makeup', 'airbrush-bridal-makeup', 'pre-bridal-salon-package'],
  },
  {
    slug: 'south-indian-bridal-makeup',
    title: 'South Indian Muhurtham Bridal Package',
    shortTitle: 'South Indian Bridal',
    subtitle: 'Muhurtham bronze glow, Kanjeevaram drape, mogra jada.',
    description:
      'Designed for early-morning Muhurtham rituals with sweat-lock foundation, temple jewellery setting, and fresh flower hair ornamentation.',
    styleNote: 'Includes early-morning pre-7:00 AM slot readiness for Bengaluru, Chennai, and Hyderabad.',
    mode: 'wedding',
    recommendedFinish: 'airbrush',
    defaultEvents: ['wedding', 'engagement'],
    defaultSalonServices: [],
    defaultGuests: 6,
    defaultCitySlug: 'bengaluru',
    relatedSlugs: ['airbrush-bridal-makeup', 'hd-bridal-makeup', 'pre-bridal-salon-package'],
  },
  {
    slug: 'sangeet-party-makeup',
    title: 'Sangeet & Family Party Makeup Package',
    shortTitle: 'Sangeet & Party',
    subtitle: 'High-shimmer party looks with group bulk rates.',
    description:
      'Built for bridesmaids, sisters, mothers, and guests—combining fast parallel artist coordination with automatic group discounts at 10+ guests.',
    styleNote: 'Enforces transparent minimum per-guest floor rates so quality and kit hygiene never drop.',
    mode: 'wedding',
    recommendedFinish: 'hd',
    defaultEvents: ['sangeet'],
    defaultSalonServices: [],
    defaultGuests: 10,
    defaultCitySlug: 'delhi',
    relatedSlugs: ['hd-bridal-makeup', 'airbrush-bridal-makeup', 'pre-bridal-salon-package'],
  },
  {
    slug: 'pre-bridal-salon-package',
    title: 'Pre-Bridal & Everyday Salon Package',
    shortTitle: 'Pre-Bridal & Salon',
    subtitle: 'Off-season skincare rituals, hair spa, party looks.',
    description:
      'Year-round boutique salon bundle covering de-tan facials, barrier-prep hydration, hair spa, and reception or festive party styling.',
    styleNote: 'Keeps salon calendars booked beyond peak winter wedding dates.',
    mode: 'salon',
    recommendedFinish: 'hd',
    defaultEvents: [],
    defaultSalonServices: ['pre_bridal_skincare', 'party_makeup', 'hair_styling_spa'],
    defaultGuests: 2,
    defaultCitySlug: 'pune',
    relatedSlugs: ['sangeet-party-makeup', 'hd-bridal-makeup', 'bengali-bridal-makeup'],
  },
];

export function getPackageBySlug(slug: string): PackagePreset | undefined {
  return PACKAGES_DATA.find((p) => p.slug === slug);
}
