import { CityRateBenchmark } from '../types/saajquote';

export const CITIES_DATA: CityRateBenchmark[] = [
  {
    slug: 'mumbai',
    name: 'Mumbai',
    state: 'Maharashtra',
    tier: 'Tier-1 Metro',
    multiplier: 1.35,
    bridalStyleNote:
      'Known for humidity-proof HD & Airbrush bases, soft-glam Bollywood waves, and Nauvari or Gujarati drape versatility.',
    popularSeasonNote: 'Peak demand Nov–Feb and May; early morning Muhurtham slots book 4–6 months ahead.',
    nearbySlugs: ['pune', 'ahmedabad', 'delhi'],
  },
  {
    slug: 'delhi',
    name: 'Delhi NCR',
    state: 'Delhi / Gurgaon / Noida',
    tier: 'Tier-1 Metro',
    multiplier: 1.30,
    bridalStyleNote:
      'Signature sculpted glam, double-dupatta lehenga pinning, and high-coverage waterproof finishes for winter farmhouses.',
    popularSeasonNote: 'High multi-event bookings (Haldi through Reception) across South Delhi, Chattarpur, and Gurugram.',
    nearbySlugs: ['jaipur', 'chandigarh', 'lucknow'],
  },
  {
    slug: 'bengaluru',
    name: 'Bengaluru',
    state: 'Karnataka',
    tier: 'Tier-1 Metro',
    multiplier: 1.25,
    bridalStyleNote:
      'Blends radiant skin-first bridal finishes with traditional South Indian temple hair, fresh jasmine veni, and silk saree draping.',
    popularSeasonNote: 'Strong demand for early-morning 5:00 AM–7:00 AM Muhurtham callouts across Indiranagar and Whitefield.',
    nearbySlugs: ['chennai', 'hyderabad', 'pune'],
  },
  {
    slug: 'kolkata',
    name: 'Kolkata',
    state: 'West Bengal',
    tier: 'Tier-1.5 Cultural Hub',
    multiplier: 1.00,
    bridalStyleNote:
      'Features traditional Bengali bridal detailing—kohl-defined eyes, intricate chandan bindi art, alta-inspired lip tones, and crisp Banarasi draping.',
    popularSeasonNote: 'Agrahayan and Magh wedding dates create tight evening lagna overlaps across Salt Lake, Ballygunge, and New Town.',
    nearbySlugs: ['siliguri', 'lucknow', 'hyderabad'],
  },
  {
    slug: 'pune',
    name: 'Pune',
    state: 'Maharashtra',
    tier: 'Tier-1.5 Cultural Hub',
    multiplier: 1.05,
    bridalStyleNote:
      'Specializes in Maharashtrian Nauvari saree pleating, traditional nath & mundavalya placement, and breathable daytime glow.',
    popularSeasonNote: 'Popular for morning Maharashtrian ceremonies and resort weddings in Lonavala and Mulshi.',
    nearbySlugs: ['mumbai', 'ahmedabad', 'hyderabad'],
  },
  {
    slug: 'jaipur',
    name: 'Jaipur',
    state: 'Rajasthan',
    tier: 'Tier-1.5 Cultural Hub',
    multiplier: 1.05,
    bridalStyleNote:
      'Tailored for royal Rajputana poshak styling, heavy polki jewellery setting, and long-wear destination palace ceremonies.',
    popularSeasonNote: 'Outstation heritage-hotel teams often require dedicated 2–4 artist squads for guest sider makeup.',
    nearbySlugs: ['delhi', 'ahmedabad', 'lucknow'],
  },
  {
    slug: 'hyderabad',
    name: 'Hyderabad',
    state: 'Telangana',
    tier: 'Tier-1.5 Cultural Hub',
    multiplier: 1.12,
    bridalStyleNote:
      'Covers Telugu Pellikuturu silk draping, Nizam-inspired Reception glam, and multi-artist family group bookings.',
    popularSeasonNote: 'Large family headcounts (10–25 guests) are common for Sangeet and Muhurtham functions.',
    nearbySlugs: ['bengaluru', 'chennai', 'pune'],
  },
  {
    slug: 'chennai',
    name: 'Chennai',
    state: 'Tamil Nadu',
    tier: 'Tier-1.5 Cultural Hub',
    multiplier: 1.08,
    bridalStyleNote:
      'Focused on sweat-resistant Kanjeevaram bridal prep, classical braided jada with fresh flowers, and natural skin finishes.',
    popularSeasonNote: 'Pre-dawn 4:30 AM–6:30 AM Muhurtham callouts are standard; humidity-lock airbrush is heavily preferred.',
    nearbySlugs: ['bengaluru', 'hyderabad', 'kolkata'],
  },
  {
    slug: 'ahmedabad',
    name: 'Ahmedabad',
    state: 'Gujarat',
    tier: 'Tier-1.5 Cultural Hub',
    multiplier: 1.02,
    bridalStyleNote:
      'Includes authentic Panetar & Gharchola dual-drape styling, radiant Garba/Sangeet shimmer, and full family packages.',
    popularSeasonNote: 'Vibrant Sangeet and afternoon wedding ceremonies drive strong bundled 3-event bookings.',
    nearbySlugs: ['mumbai', 'jaipur', 'pune'],
  },
  {
    slug: 'lucknow',
    name: 'Lucknow',
    state: 'Uttar Pradesh',
    tier: 'Tier-2 City',
    multiplier: 0.88,
    bridalStyleNote:
      'Celebrated for Nawabi pastel glam, winged liner elegance, intricate passa/jhoomar pinning, and Chikankari Mehndi looks.',
    popularSeasonNote: 'Value-conscious multi-event bundles with high demand for boutique studio and home-visit teams.',
    nearbySlugs: ['delhi', 'kolkata', 'jaipur'],
  },
  {
    slug: 'chandigarh',
    name: 'Chandigarh',
    state: 'Punjab / Haryana',
    tier: 'Tier-2 City',
    multiplier: 0.95,
    bridalStyleNote:
      'Known for Anand Karaj daytime soft-glam, dupatta head-setting with chooda coordination, and high-impact Reception looks.',
    popularSeasonNote: 'Morning Gurudwara ceremonies require punctual 5:30 AM–7:00 AM team starts.',
    nearbySlugs: ['delhi', 'jaipur', 'lucknow'],
  },
  {
    slug: 'siliguri',
    name: 'Siliguri',
    state: 'West Bengal',
    tier: 'Tier-2 City',
    multiplier: 0.82,
    bridalStyleNote:
      'Blends Bengali and North-Eastern bridal artistry with destination Dooars and Darjeeling tea-estate wedding logistics.',
    popularSeasonNote: 'Outstation venue travel allowances apply frequently for hill and resort weddings.',
    nearbySlugs: ['kolkata', 'lucknow', 'hyderabad'],
  },
];

export function getCityBySlug(slug: string): CityRateBenchmark {
  return CITIES_DATA.find((c) => c.slug === slug) ?? CITIES_DATA.find((c) => c.slug === 'kolkata')!;
}
