import {
  BridalFinish,
  CityRateBenchmark,
  EstimateBreakdown,
  EstimateLineItem,
  EstimatorState,
  RateCard,
  SalonServiceId,
  WeddingEventId,
} from '../types/saajquote';

export const BASE_RATES_TIER_1_5: RateCard = {
  hdBridal: 18000,
  airbrushBridal: 24000,
  signatureBridal: 32000,
  engagement: 12000,
  haldi: 8500,
  mehendi: 8500,
  sangeet: 11000,
  reception: 15000,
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
  outstationFee: 6500,
  gstEnabledByDefault: false,
};

export const WEDDING_EVENT_META: Record<
  WeddingEventId,
  { label: string; shortLabel: string; prepMinutes: number }
> = {
  wedding: { label: 'Bridal Wedding Makeup', shortLabel: 'Wedding', prepMinutes: 150 },
  engagement: { label: 'Engagement / Ring Ceremony', shortLabel: 'Engagement', prepMinutes: 105 },
  haldi: { label: 'Haldi Ceremony', shortLabel: 'Haldi', prepMinutes: 75 },
  mehendi: { label: 'Mehendi Function', shortLabel: 'Mehendi', prepMinutes: 75 },
  sangeet: { label: 'Sangeet Night', shortLabel: 'Sangeet', prepMinutes: 95 },
  reception: { label: 'Wedding Reception', shortLabel: 'Reception', prepMinutes: 120 },
};

export const SALON_SERVICE_META: Record<
  SalonServiceId,
  { label: string; description: string; prepMinutes: number }
> = {
  party_makeup: {
    label: 'Party & Festive Makeup',
    description: 'Soft-glam look + lashes',
    prepMinutes: 75,
  },
  pre_bridal_skincare: {
    label: 'Pre-Bridal Skincare Ritual',
    description: 'Hydra-glow facial + polish',
    prepMinutes: 120,
  },
  hair_styling_spa: {
    label: 'Hair Styling & Keratin Spa',
    description: 'Hair spa or updo',
    prepMinutes: 90,
  },
};

export const FINISH_LABELS: Record<BridalFinish, { label: string; note: string }> = {
  hd: { label: 'HD Finish', note: 'Soft-focus camera base' },
  airbrush: { label: 'Airbrush', note: '14-hr sweat-proof mist' },
  signature: { label: 'Signature Luxury', note: 'Senior artist + luxury kit' },
};

function roundToHundred(value: number): number {
  return Math.round(value / 100) * 100;
}

export function buildCityRateCard(city: CityRateBenchmark): RateCard {
  const m = city.multiplier;
  return {
    hdBridal: roundToHundred(BASE_RATES_TIER_1_5.hdBridal * m),
    airbrushBridal: roundToHundred(BASE_RATES_TIER_1_5.airbrushBridal * m),
    signatureBridal: roundToHundred(BASE_RATES_TIER_1_5.signatureBridal * m),
    engagement: roundToHundred(BASE_RATES_TIER_1_5.engagement * m),
    haldi: roundToHundred(BASE_RATES_TIER_1_5.haldi * m),
    mehendi: roundToHundred(BASE_RATES_TIER_1_5.mehendi * m),
    sangeet: roundToHundred(BASE_RATES_TIER_1_5.sangeet * m),
    reception: roundToHundred(BASE_RATES_TIER_1_5.reception * m),
    partyMakeup: roundToHundred(BASE_RATES_TIER_1_5.partyMakeup * m),
    preBridalSkincare: roundToHundred(BASE_RATES_TIER_1_5.preBridalSkincare * m),
    hairStylingSpa: roundToHundred(BASE_RATES_TIER_1_5.hairStylingSpa * m),
    guestRate: roundToHundred(BASE_RATES_TIER_1_5.guestRate * m),
    bulkDiscountThreshold: 10,
    bulkDiscountPercent: 15,
    minGuestFloor: Math.max(1800, roundToHundred(2000 * Math.min(1.15, Math.max(0.9, m)))),
    drapingPerPerson: roundToHundred(BASE_RATES_TIER_1_5.drapingPerPerson * m),
    freshFlowersPerPerson: roundToHundred(BASE_RATES_TIER_1_5.freshFlowersPerPerson * m),
    earlyMorningFee: roundToHundred(BASE_RATES_TIER_1_5.earlyMorningFee * m),
    outstationFee: roundToHundred(BASE_RATES_TIER_1_5.outstationFee * m),
    gstEnabledByDefault: false,
  };
}

export function formatINR(amount: number): string {
  return '₹' + Math.round(amount).toLocaleString('en-IN');
}

export function parseTimeToMinutes(hhmm: string): number {
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (Number.isNaN(h) || Number.isNaN(m)) return 19 * 60;
  return h * 60 + m;
}

export function formatMinutesTo12h(totalMinutes: number): string {
  const normalized = ((totalMinutes % 1440) + 1440) % 1440;
  const h24 = Math.floor(normalized / 60);
  const mins = normalized % 60;
  const period = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${mins.toString().padStart(2, '0')} ${period}`;
}

export function isEarlyMorningTime(hhmm: string): boolean {
  const mins = parseTimeToMinutes(hhmm);
  return mins < 7 * 60;
}

export function calculateEstimate(state: EstimatorState, rates: RateCard): EstimateBreakdown {
  const lineItems: EstimateLineItem[] = [];
  let bridalAndEventsSubtotal = 0;

  if (state.mode === 'wedding') {
    for (const ev of state.selectedEvents) {
      let amount = 0;
      let label = WEDDING_EVENT_META[ev].label;
      let detail: string | undefined;

      if (ev === 'wedding') {
        if (state.finish === 'hd') amount = rates.hdBridal;
        if (state.finish === 'airbrush') amount = rates.airbrushBridal;
        if (state.finish === 'signature') amount = rates.signatureBridal;
        label = `Bridal Wedding Makeup (${FINISH_LABELS[state.finish].label})`;
        detail = FINISH_LABELS[state.finish].note;
      } else if (ev === 'engagement') {
        amount = rates.engagement;
      } else if (ev === 'haldi') {
        amount = rates.haldi;
      } else if (ev === 'mehendi') {
        amount = rates.mehendi;
      } else if (ev === 'sangeet') {
        amount = rates.sangeet;
      } else if (ev === 'reception') {
        amount = rates.reception;
        // Reception gets a refined finish premium if signature luxury chosen
        if (state.finish === 'signature') {
          amount = Math.round(rates.reception * 1.15);
          detail = 'Signature Luxury finish';
        }
      }

      bridalAndEventsSubtotal += amount;
      lineItems.push({ id: `ev-${ev}`, label, detail, amount });
    }
  } else {
    for (const srv of state.selectedSalonServices) {
      const meta = SALON_SERVICE_META[srv];
      let amount = 0;
      if (srv === 'party_makeup') amount = rates.partyMakeup;
      if (srv === 'pre_bridal_skincare') amount = rates.preBridalSkincare;
      if (srv === 'hair_styling_spa') amount = rates.hairStylingSpa;
      bridalAndEventsSubtotal += amount;
      lineItems.push({
        id: `srv-${srv}`,
        label: meta.label,
        detail: meta.description,
        amount,
      });
    }
  }

  // Family / Guest headcount + Smart Bulk Discount Floor
  const guests = Math.max(0, state.guestCount);
  const guestBaseTotal = guests * rates.guestRate;
  const qualifiesForBulk = guests >= rates.bulkDiscountThreshold && guests > 0;
  let effectivePerGuestRate = rates.guestRate;
  let guestFloorApplied = false;

  if (qualifiesForBulk) {
    const rawDiscounted = Math.round(rates.guestRate * (1 - rates.bulkDiscountPercent / 100));
    if (rawDiscounted < rates.minGuestFloor) {
      effectivePerGuestRate = rates.minGuestFloor;
      guestFloorApplied = true;
    } else {
      effectivePerGuestRate = rawDiscounted;
    }
  }

  const guestFinalTotal = guests * effectivePerGuestRate;
  const guestDiscountAmount = Math.max(0, guestBaseTotal - guestFinalTotal);
  const guestDiscountPercent = qualifiesForBulk ? rates.bulkDiscountPercent : 0;

  if (guests > 0) {
    lineItems.push({
      id: 'guests',
      label: `Family & Party Guests (${guests} × ${formatINR(effectivePerGuestRate)})`,
      detail: qualifiesForBulk
        ? guestFloorApplied
          ? `Floor ${formatINR(rates.minGuestFloor)} · saved ${formatINR(guestDiscountAmount)}`
          : `${rates.bulkDiscountPercent}% off · saved ${formatINR(guestDiscountAmount)}`
        : `${rates.bulkDiscountPercent}% off at ${rates.bulkDiscountThreshold}+ guests`,
      amount: guestFinalTotal,
    });
  }

  // Real Hidden-Cost Add-ons
  let addOnsTotal = 0;
  if (state.drapingCount > 0) {
    const amount = state.drapingCount * rates.drapingPerPerson;
    addOnsTotal += amount;
    lineItems.push({
      id: 'addon-draping',
      label: `Saree / Lehenga Draping (${state.drapingCount} ${state.drapingCount === 1 ? 'person' : 'people'})`,
      detail: `${formatINR(rates.drapingPerPerson)} per drape`,
      amount,
    });
  }

  if (state.freshFlowersCount > 0) {
    const amount = state.freshFlowersCount * rates.freshFlowersPerPerson;
    addOnsTotal += amount;
    lineItems.push({
      id: 'addon-flowers',
      label: `Elaborate Hair & Fresh Flowers (${state.freshFlowersCount} ${state.freshFlowersCount === 1 ? 'person' : 'people'})`,
      detail: `${formatINR(rates.freshFlowersPerPerson)} per styling`,
      amount,
    });
  }

  const earlyMorningWindow = isEarlyMorningTime(state.readyByTime);
  if (state.includeEarlyMorningFee) {
    addOnsTotal += rates.earlyMorningFee;
    lineItems.push({
      id: 'addon-early',
      label: 'Early-Morning Callout Fee (Pre-7:00 AM)',
      detail: 'Pre-dawn surcharge',
      amount: rates.earlyMorningFee,
    });
  }

  if (state.includeOutstationFee) {
    addOnsTotal += rates.outstationFee;
    lineItems.push({
      id: 'addon-outstation',
      label: 'Outstation Venue Allowance',
      detail: 'Travel & stay',
      amount: rates.outstationFee,
    });
  }

  const preTaxTotal = bridalAndEventsSubtotal + guestFinalTotal + addOnsTotal;
  const gstAmount = state.includeGst ? Math.round(preTaxTotal * 0.18) : 0;
  const grandTotal = preTaxTotal + gstAmount;

  // Time & Team Size Calculator ("Ready-by Time")
  // Primary session lead time: take the main event in current selection (or salon session)
  let primaryBrideMinutes = 0;
  if (state.mode === 'wedding') {
    if (state.selectedEvents.includes('wedding')) {
      primaryBrideMinutes = state.finish === 'hd' ? 150 : state.finish === 'airbrush' ? 165 : 180;
    } else if (state.selectedEvents.length > 0) {
      const firstEv = state.selectedEvents[0];
      primaryBrideMinutes = WEDDING_EVENT_META[firstEv].prepMinutes;
    }
  } else if (state.selectedSalonServices.length > 0) {
    primaryBrideMinutes = state.selectedSalonServices.reduce(
      (acc, id) => Math.max(acc, SALON_SERVICE_META[id].prepMinutes),
      0
    );
  }

  if (primaryBrideMinutes === 0 && guests === 0) {
    primaryBrideMinutes = 90;
  }

  // Guests take 45 mins each for makeup + proportional draping/flowers time (15 mins per add-on)
  const guestWorkMinutes = guests * 45 + (state.drapingCount + state.freshFlowersCount) * 12;

  // Parallel artist staffing: Lead artist handles bride/primary look; assistant artists handle guests in parallel
  let artistsRequired = 1;
  let totalPrepMinutes = primaryBrideMinutes;

  if (guests > 0) {
    // Target completing guests within ~3.5 hrs (210 mins) or matching the bride's window
    const targetWindow = Math.max(180, primaryBrideMinutes + 30);
    const assistantArtists = Math.max(1, Math.ceil(guestWorkMinutes / targetWindow));
    artistsRequired = (primaryBrideMinutes > 0 ? 1 : 0) + assistantArtists;
    // Cap practical squad display cleanly while keeping math accurate
    const parallelGuestTime = Math.ceil(guestWorkMinutes / assistantArtists);
    totalPrepMinutes = Math.max(primaryBrideMinutes, parallelGuestTime + 15);
  } else if (state.drapingCount > 1 || state.freshFlowersCount > 1) {
    artistsRequired = 2;
    totalPrepMinutes = primaryBrideMinutes + 15;
  }

  // Round prep minutes to nearest 15 mins for crisp editorial readability
  const roundedPrepMinutes = Math.max(60, Math.ceil(totalPrepMinutes / 15) * 15);
  const hoursDecimal = roundedPrepMinutes / 60;
  const prepHoursLabel =
    Number.isInteger(hoursDecimal) ? `${hoursDecimal} hrs` : `${hoursDecimal.toFixed(1)} hrs`;

  const readyByMinutes = parseTimeToMinutes(state.readyByTime);
  const startMinutes = readyByMinutes - roundedPrepMinutes;
  const recommendedStartTime = formatMinutesTo12h(startMinutes);

  return {
    lineItems,
    bridalAndEventsSubtotal,
    guestBaseTotal,
    guestDiscountPercent,
    guestDiscountAmount,
    guestFloorApplied,
    effectivePerGuestRate,
    guestFinalTotal,
    addOnsTotal,
    preTaxTotal,
    gstAmount,
    grandTotal,
    prepMinutes: roundedPrepMinutes,
    prepHoursLabel,
    recommendedStartTime,
    artistsRequired,
    isEarlyMorningWindow: earlyMorningWindow,
  };
}

export function buildQuoteTextSummary(params: {
  brandLabel: string;
  cityLabel: string;
  state: EstimatorState;
  breakdown: EstimateBreakdown;
}): string {
  const { brandLabel, cityLabel, state, breakdown } = params;
  const lines: string[] = [
    `${brandLabel} — Bridal & Salon Estimate`,
    `Location: ${cityLabel}`,
    `Event Date: ${state.weddingDate || 'To be finalized'}`,
    `Ready-by Time: ${formatMinutesTo12h(parseTimeToMinutes(state.readyByTime))} (Start by ${breakdown.recommendedStartTime} · ~${breakdown.prepHoursLabel} with ${breakdown.artistsRequired} ${breakdown.artistsRequired === 1 ? 'artist' : 'artists'})`,
    '',
    'Selected Breakdown:',
    ...breakdown.lineItems.map((item) => `• ${item.label}: ${formatINR(item.amount)}`),
  ];

  if (state.includeGst) {
    lines.push(`• Subtotal (Excl. GST): ${formatINR(breakdown.preTaxTotal)}`);
    lines.push(`• GST (18%): ${formatINR(breakdown.gstAmount)}`);
  }

  lines.push('');
  lines.push(`Estimated Total: ${formatINR(breakdown.grandTotal)}`);
  if (breakdown.guestDiscountAmount > 0) {
    lines.push(`Group Savings Applied: ${formatINR(breakdown.guestDiscountAmount)}`);
  }
  return lines.join('\n');
}

export function buildWhatsAppLink(params: {
  whatsappNumber: string;
  studioName?: string;
  cityLabel: string;
  state: EstimatorState;
  breakdown: EstimateBreakdown;
}): string {
  const cleanPhone = params.whatsappNumber.replace(/[^\d]/g, '') || '919830012345';
  const greeting = params.studioName
    ? `Hi ${params.studioName}, I'd like to check date availability and confirm this package:`
    : `Hi, I generated this bridal/salon estimate on SaajQuote and would like to enquire:`;

  const body = buildQuoteTextSummary({
    brandLabel: params.studioName || 'SaajQuote',
    cityLabel: params.cityLabel,
    state: params.state,
    breakdown: params.breakdown,
  });

  const message = `${greeting}\n\n${body}`;
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}
