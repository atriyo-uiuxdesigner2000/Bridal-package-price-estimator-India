import { useState } from 'react';
import {
  Check,
  Clock,
  Copy,
  MessageCircle,
  Minus,
  Plus,
  Printer,
  Send,
  Users,
  AlertCircle,
} from 'lucide-react';
import { CITIES_DATA } from '../data/citiesData';
import {
  BridalFinish,
  BrideFolder,
  EstimateBreakdown,
  EstimatorState,
  RateCard,
  SalonServiceId,
  StudioProfile,
  WeddingEventId,
} from '../types/saajquote';
import {
  FINISH_LABELS,
  SALON_SERVICE_META,
  WEDDING_EVENT_META,
  buildQuoteTextSummary,
  buildWhatsAppLink,
  formatINR,
  formatMinutesTo12h,
  parseTimeToMinutes,
} from '../utils/estimatorEngine';
import { getSlotWindow } from '../services/studioStorage';

interface EstimatorWorkspaceProps {
  state: EstimatorState;
  rates: RateCard;
  breakdown: EstimateBreakdown;
  cityLabel: string;
  studio?: StudioProfile;
  lockCity?: boolean;
  onChange: (updater: (prev: EstimatorState) => EstimatorState) => void;
  onSubmitStudioEnquiry?: (folder: BrideFolder) => void;
  onNavigate?: (path: string) => void;
}

const EVENT_ORDER: WeddingEventId[] = [
  'wedding',
  'engagement',
  'haldi',
  'mehendi',
  'sangeet',
  'reception',
];

const SALON_ORDER: SalonServiceId[] = [
  'party_makeup',
  'pre_bridal_skincare',
  'hair_styling_spa',
];

export function EstimatorWorkspace({
  state,
  rates,
  breakdown,
  cityLabel,
  studio,
  lockCity = false,
  onChange,
  onSubmitStudioEnquiry,
  onNavigate,
}: EstimatorWorkspaceProps) {
  const [copied, setCopied] = useState(false);
  const [showEnquiryForm, setShowEnquiryForm] = useState(false);
  const [brideName, setBrideName] = useState('');
  const [bridePhone, setBridePhone] = useState('');
  const [enquiryNotes, setEnquiryNotes] = useState('');
  const [enquirySent, setEnquirySent] = useState(false);

  const toggleEvent = (id: WeddingEventId) => {
    onChange((prev) => {
      const exists = prev.selectedEvents.includes(id);
      const next = exists
        ? prev.selectedEvents.filter((e) => e !== id)
        : [...prev.selectedEvents, id];
      return { ...prev, selectedEvents: next };
    });
  };

  const toggleSalonService = (id: SalonServiceId) => {
    onChange((prev) => {
      const exists = prev.selectedSalonServices.includes(id);
      const next = exists
        ? prev.selectedSalonServices.filter((s) => s !== id)
        : [...prev.selectedSalonServices, id];
      return { ...prev, selectedSalonServices: next };
    });
  };

  const getEventPrice = (id: WeddingEventId): number => {
    if (id === 'wedding') {
      if (state.finish === 'hd') return rates.hdBridal;
      if (state.finish === 'airbrush') return rates.airbrushBridal;
      return rates.signatureBridal;
    }
    if (id === 'engagement') return rates.engagement;
    if (id === 'haldi') return rates.haldi;
    if (id === 'mehendi') return rates.mehendi;
    if (id === 'sangeet') return rates.sangeet;
    return state.finish === 'signature'
      ? Math.round(rates.reception * 1.15)
      : rates.reception;
  };

  const getSalonPrice = (id: SalonServiceId): number => {
    if (id === 'party_makeup') return rates.partyMakeup;
    if (id === 'pre_bridal_skincare') return rates.preBridalSkincare;
    return rates.hairStylingSpa;
  };

  const handleCopyBreakdown = async () => {
    const text = buildQuoteTextSummary({
      brandLabel: studio ? studio.name : 'SaajQuote',
      cityLabel,
      state,
      breakdown,
    });
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const whatsappUrl = buildWhatsAppLink({
    whatsappNumber: studio?.whatsappNumber || '919830012345',
    studioName: studio?.name,
    cityLabel,
    state,
    breakdown,
  });

  const handleSendToDashboard = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studio || !onSubmitStudioEnquiry || !brideName.trim()) return;

    const eventNames =
      state.mode === 'wedding'
        ? state.selectedEvents.map((ev) =>
            ev === 'wedding'
              ? `Wedding (${FINISH_LABELS[state.finish].label})`
              : WEDDING_EVENT_META[ev].shortLabel
          )
        : state.selectedSalonServices.map((s) => SALON_SERVICE_META[s].label);

    const newFolder: BrideFolder = {
      id: `bf-${Date.now()}`,
      studioSlug: studio.slug,
      brideName: brideName.trim(),
      phone: bridePhone.trim() || '+91 98300 00000',
      cityName: studio.cityName,
      weddingDate: state.weddingDate || '2027-02-12',
      readyByTime: state.readyByTime,
      slotWindow: getSlotWindow(state.readyByTime),
      events: eventNames.length > 0 ? eventNames : ['Bridal Consultation'],
      guestCount: state.guestCount,
      finishLabel:
        state.mode === 'wedding' ? FINISH_LABELS[state.finish].label : 'Salon Package',
      totalValue: breakdown.grandTotal,
      advancePaid: 0,
      balanceDue: breakdown.grandTotal,
      status: 'New Enquiry',
      assignedArtists: breakdown.artistsRequired,
      notes:
        enquiryNotes.trim() ||
        `Submitted via /studio/${studio.slug} rate estimator. Ready-by ${formatMinutesTo12h(
          parseTimeToMinutes(state.readyByTime)
        )}.`,
      createdAt: new Date().toISOString().split('T')[0],
    };

    onSubmitStudioEnquiry(newFolder);
    setEnquirySent(true);
    setShowEnquiryForm(false);
    setBrideName('');
    setBridePhone('');
    setEnquiryNotes('');
  };

  const selectedCount =
    state.mode === 'wedding'
      ? state.selectedEvents.length
      : state.selectedSalonServices.length;

  const groupedTiers: Array<{ label: string; cities: typeof CITIES_DATA }> = [
    {
      label: 'Tier-1 Metro',
      cities: CITIES_DATA.filter((c) => c.tier === 'Tier-1 Metro'),
    },
    {
      label: 'Tier-1.5 Cultural Hubs',
      cities: CITIES_DATA.filter((c) => c.tier === 'Tier-1.5 Cultural Hub'),
    },
    {
      label: 'Tier-2 Cities',
      cities: CITIES_DATA.filter((c) => c.tier === 'Tier-2 City'),
    },
  ];

  return (
    <>
      <div className="no-print grid items-start gap-8 lg:grid-cols-12">
        {/* Left Column: Interactive Configurator */}
        <div className="space-y-6 lg:col-span-7">
          {/* 1. City & Mode Header Card */}
          <section className="rounded-2xl border border-[#E8E4DE] bg-white p-5 shadow-[0_2px_12px_-4px_rgba(28,28,28,0.05)] sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              {!studio && !lockCity ? (
                <div className="flex-1">
                  <label
                    htmlFor="city-selector"
                    className="block text-xs font-semibold text-[#5E5A55]"
                  >
                    City &amp; Market Pricing Tier
                  </label>
                  <select
                    id="city-selector"
                    value={state.citySlug}
                    onChange={(e) =>
                      onChange((prev) => ({ ...prev, citySlug: e.target.value }))
                    }
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#E8E4DE] bg-[#FAF8F5] px-3.5 py-2 text-sm font-medium text-[#1C1C1C] focus:border-[#6E2235] focus:outline-none"
                  >
                    {groupedTiers.map((group) => (
                      <optgroup key={group.label} label={group.label}>
                        {group.cities.map((c) => (
                          <option key={c.slug} value={c.slug}>
                            {c.name} ({c.tier})
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                </div>
              ) : (
                <div className="flex-1">
                  <p className="text-xs font-semibold text-[#5E5A55]">
                    {studio ? 'Studio Rate Card Location' : 'Active City Benchmark'}
                  </p>
                  <p className="mt-1 text-base font-semibold text-[#1C1C1C]">
                    {cityLabel}
                  </p>
                </div>
              )}

              <div className="shrink-0">
                <span className="mb-1.5 block text-xs font-semibold text-[#5E5A55]">
                  Service Category
                </span>
                <div
                  role="tablist"
                  aria-label="Service category"
                  className="inline-flex rounded-xl border border-[#E8E4DE] bg-[#FAF8F5] p-1"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={state.mode === 'wedding'}
                    onClick={() => onChange((prev) => ({ ...prev, mode: 'wedding' }))}
                    className={`min-h-[36px] whitespace-nowrap rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                      state.mode === 'wedding'
                        ? 'bg-[#6E2235] text-white'
                        : 'text-[#5E5A55] hover:text-[#1C1C1C]'
                    }`}
                  >
                    Wedding Events
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={state.mode === 'salon'}
                    onClick={() => onChange((prev) => ({ ...prev, mode: 'salon' }))}
                    className={`min-h-[36px] whitespace-nowrap rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                      state.mode === 'salon'
                        ? 'bg-[#6E2235] text-white'
                        : 'text-[#5E5A55] hover:text-[#1C1C1C]'
                    }`}
                  >
                    Off-Season Salon
                  </button>
                </div>
              </div>
            </div>

            {/* Wedding Events OR Off-Season Salon Selector */}
            {state.mode === 'wedding' ? (
              <div className="mt-6 border-t border-[#E8E4DE] pt-6">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-sm font-semibold text-[#1C1C1C]">
                    1. Bridal Finish &amp; Multi-Event Selection
                  </p>
                  <p className="text-xs text-[#5E5A55]">
                    Pick your events and finish
                  </p>
                </div>

                {/* Bridal Finish Segmented Selector */}
                <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
                  {(['hd', 'airbrush', 'signature'] as BridalFinish[]).map((finishKey) => {
                    const active = state.finish === finishKey;
                    const price =
                      finishKey === 'hd'
                        ? rates.hdBridal
                        : finishKey === 'airbrush'
                          ? rates.airbrushBridal
                          : rates.signatureBridal;
                    return (
                      <button
                        key={finishKey}
                        type="button"
                        onClick={() =>
                          onChange((prev) => ({ ...prev, finish: finishKey }))
                        }
                        className={`flex min-h-[60px] flex-col items-start justify-center rounded-xl border px-3.5 py-2.5 text-left transition-colors ${
                          active
                            ? 'border-[#6E2235] bg-[#6E2235]/[0.05]'
                            : 'border-[#E8E4DE] bg-[#FAF8F5]/60 hover:border-[#5E5A55]/40'
                        }`}
                      >
                        <div className="flex w-full items-center justify-between gap-2">
                          <span
                            className={`text-xs font-semibold ${
                              active ? 'text-[#6E2235]' : 'text-[#1C1C1C]'
                            }`}
                          >
                            {FINISH_LABELS[finishKey].label}
                          </span>
                          <span className="font-mono text-xs font-semibold text-[#1C1C1C] tabular-nums">
                            {formatINR(price)}
                          </span>
                        </div>
                        <span className="mt-0.5 text-[11px] text-[#5E5A55]">
                          {FINISH_LABELS[finishKey].note}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Multi-select Events */}
                <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {EVENT_ORDER.map((evId) => {
                    const checked = state.selectedEvents.includes(evId);
                    const price = getEventPrice(evId);
                    return (
                      <label
                        key={evId}
                        className={`flex min-h-[50px] cursor-pointer items-center justify-between gap-3 rounded-xl border px-3.5 py-2.5 transition-colors ${
                          checked
                            ? 'border-[#6E2235] bg-white'
                            : 'border-[#E8E4DE] bg-[#FAF8F5]/50 hover:bg-white'
                        }`}
                      >
                        <span className="flex items-center gap-2.5">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleEvent(evId)}
                            className="h-4 w-4 accent-[#6E2235]"
                          />
                          <span className="text-sm font-medium text-[#1C1C1C]">
                            {WEDDING_EVENT_META[evId].label}
                          </span>
                        </span>
                        <span className="font-mono text-xs font-semibold text-[#1C1C1C] tabular-nums">
                          {formatINR(price)}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="mt-6 border-t border-[#E8E4DE] pt-6">
                <div className="flex flex-col gap-1">
                  <p className="text-sm font-semibold text-[#1C1C1C]">
                    1. Everyday &amp; Off-Season Salon Services
                  </p>
                  <p className="text-xs text-[#5E5A55]">
                    Party looks, skincare rituals, and hair spa
                  </p>
                </div>

                <div className="mt-4 space-y-2.5">
                  {SALON_ORDER.map((srvId) => {
                    const checked = state.selectedSalonServices.includes(srvId);
                    const meta = SALON_SERVICE_META[srvId];
                    const price = getSalonPrice(srvId);
                    return (
                      <label
                        key={srvId}
                        className={`flex min-h-[58px] cursor-pointer items-center justify-between gap-4 rounded-xl border px-4 py-3 transition-colors ${
                          checked
                            ? 'border-[#6E2235] bg-white'
                            : 'border-[#E8E4DE] bg-[#FAF8F5]/50 hover:bg-white'
                        }`}
                      >
                        <span className="flex items-start gap-3">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleSalonService(srvId)}
                            className="mt-0.5 h-4 w-4 accent-[#6E2235]"
                          />
                          <span>
                            <span className="block text-sm font-medium text-[#1C1C1C]">
                              {meta.label}
                            </span>
                            <span className="block text-xs text-[#5E5A55]">
                              {meta.description}
                            </span>
                          </span>
                        </span>
                        <span className="font-mono text-sm font-semibold text-[#1C1C1C] tabular-nums shrink-0">
                          {formatINR(price)}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}
          </section>

          {/* 2. Family / Guest Headcount + Bulk Discount Floor */}
          <section className="rounded-2xl border border-[#E8E4DE] bg-white p-5 shadow-[0_2px_12px_-4px_rgba(28,28,28,0.05)] sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-editorial text-lg font-semibold text-[#1C1C1C]">
                  2. Family &amp; Party Guests
                </h2>
                <p className="mt-0.5 text-xs text-[#5E5A55]">
                  Standard rate {formatINR(rates.guestRate)} / guest
                </p>
              </div>

              <div className="flex items-center gap-3 self-start sm:self-center">
                <button
                  type="button"
                  aria-label="Decrease guest count"
                  onClick={() =>
                    onChange((prev) => ({
                      ...prev,
                      guestCount: Math.max(0, prev.guestCount - 1),
                    }))
                  }
                  className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#E8E4DE] bg-[#FAF8F5] text-[#1C1C1C] transition-colors hover:border-[#1C1C1C]"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-12 text-center font-mono text-lg font-semibold text-[#1C1C1C] tabular-nums">
                  {state.guestCount}
                </span>
                <button
                  type="button"
                  aria-label="Increase guest count"
                  onClick={() =>
                    onChange((prev) => ({
                      ...prev,
                      guestCount: Math.min(30, prev.guestCount + 1),
                    }))
                  }
                  className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#E8E4DE] bg-[#FAF8F5] text-[#1C1C1C] transition-colors hover:border-[#1C1C1C]"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-[#E8E4DE] bg-[#FAF8F5] px-4 py-3 text-xs">
              {breakdown.guestDiscountAmount > 0 ? (
                <div className="flex flex-wrap items-center justify-between gap-2 text-[#1F6F6B]">
                  <span className="font-medium">
                    {rates.bulkDiscountPercent}% group rate ({formatINR(breakdown.effectivePerGuestRate)}/guest
                    {breakdown.guestFloorApplied
                      ? ` · floor ${formatINR(rates.minGuestFloor)}`
                      : ''}
                    )
                  </span>
                  <span className="font-mono font-semibold tabular-nums">
                    Saved {formatINR(breakdown.guestDiscountAmount)}
                  </span>
                </div>
              ) : (
                <p className="text-[#5E5A55]">
                  Add {rates.bulkDiscountThreshold - state.guestCount} more{' '}
                  {rates.bulkDiscountThreshold - state.guestCount === 1 ? 'guest' : 'guests'} for {rates.bulkDiscountPercent}% off (floor {formatINR(rates.minGuestFloor)}/guest)
                </p>
              )}
            </div>
          </section>

          {/* 3. Real Hidden-Cost Add-ons & Ready-by Time */}
          <section className="rounded-2xl border border-[#E8E4DE] bg-white p-5 shadow-[0_2px_12px_-4px_rgba(28,28,28,0.05)] sm:p-6">
            <h2 className="font-editorial text-lg font-semibold text-[#1C1C1C]">
              3. Add-ons, Venue &amp; Ready-by Schedule
            </h2>
            <p className="mt-0.5 text-xs text-[#5E5A55]">
              Add draping, travel, schedule, and GST
            </p>

            {/* Draping + Flowers Steppers */}
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="flex items-center justify-between rounded-xl border border-[#E8E4DE] px-3.5 py-3">
                <div>
                  <p className="text-sm font-medium text-[#1C1C1C]">Saree / Lehenga Draping</p>
                  <p className="font-mono text-xs text-[#5E5A55] tabular-nums">
                    {formatINR(rates.drapingPerPerson)} / person
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Decrease draping count"
                    onClick={() =>
                      onChange((prev) => ({
                        ...prev,
                        drapingCount: Math.max(0, prev.drapingCount - 1),
                      }))
                    }
                    className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#E8E4DE] bg-[#FAF8F5] text-[#1C1C1C]"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-7 text-center font-mono text-sm font-semibold tabular-nums">
                    {state.drapingCount}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase draping count"
                    onClick={() =>
                      onChange((prev) => ({
                        ...prev,
                        drapingCount: Math.min(20, prev.drapingCount + 1),
                      }))
                    }
                    className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#E8E4DE] bg-[#FAF8F5] text-[#1C1C1C]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between rounded-xl border border-[#E8E4DE] px-3.5 py-3">
                <div>
                  <p className="text-sm font-medium text-[#1C1C1C]">Hair &amp; Fresh Flowers</p>
                  <p className="font-mono text-xs text-[#5E5A55] tabular-nums">
                    {formatINR(rates.freshFlowersPerPerson)} / person
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label="Decrease fresh flowers count"
                    onClick={() =>
                      onChange((prev) => ({
                        ...prev,
                        freshFlowersCount: Math.max(0, prev.freshFlowersCount - 1),
                      }))
                    }
                    className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#E8E4DE] bg-[#FAF8F5] text-[#1C1C1C]"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-7 text-center font-mono text-sm font-semibold tabular-nums">
                    {state.freshFlowersCount}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase fresh flowers count"
                    onClick={() =>
                      onChange((prev) => ({
                        ...prev,
                        freshFlowersCount: Math.min(20, prev.freshFlowersCount + 1),
                      }))
                    }
                    className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#E8E4DE] bg-[#FAF8F5] text-[#1C1C1C]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Wedding Date & Ready-by Time */}
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="wedding-date"
                  className="block text-xs font-semibold text-[#5E5A55]"
                >
                  Primary Event Date
                </label>
                <input
                  id="wedding-date"
                  type="date"
                  value={state.weddingDate}
                  onChange={(e) =>
                    onChange((prev) => ({ ...prev, weddingDate: e.target.value }))
                  }
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#E8E4DE] bg-[#FAF8F5] px-3.5 py-2 font-mono text-sm text-[#1C1C1C] focus:border-[#6E2235] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="ready-by-time"
                  className="block text-xs font-semibold text-[#5E5A55]"
                >
                  Target Ready-by Time (Muhurtham / Entry)
                </label>
                <input
                  id="ready-by-time"
                  type="time"
                  value={state.readyByTime}
                  onChange={(e) => {
                    const nextTime = e.target.value;
                    const [hStr] = nextTime.split(':');
                    const isEarly = Number(hStr) < 7;
                    onChange((prev) => ({
                      ...prev,
                      readyByTime: nextTime,
                      includeEarlyMorningFee: isEarly ? true : prev.includeEarlyMorningFee,
                    }));
                  }}
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#E8E4DE] bg-[#FAF8F5] px-3.5 py-2 font-mono text-sm text-[#1C1C1C] focus:border-[#6E2235] focus:outline-none"
                />
              </div>
            </div>

            {breakdown.isEarlyMorningWindow && !state.includeEarlyMorningFee && (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#6E2235]/30 bg-[#6E2235]/[0.05] px-3.5 py-2.5 text-xs text-[#6E2235]">
                <span className="flex items-center gap-1.5 font-medium">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  Ready-by before 7:00 AM usually carries an early-morning callout fee.
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onChange((prev) => ({ ...prev, includeEarlyMorningFee: true }))
                  }
                  className="font-semibold underline underline-offset-2"
                >
                  Add {formatINR(rates.earlyMorningFee)}
                </button>
              </div>
            )}

            {/* Toggle Flags */}
            <div className="mt-4 space-y-2.5 border-t border-[#E8E4DE] pt-4">
              <label className="flex min-h-[44px] cursor-pointer items-center justify-between gap-3 rounded-xl border border-[#E8E4DE] px-3.5 py-2.5 hover:bg-[#FAF8F5]">
                <div>
                  <span className="block text-sm font-medium text-[#1C1C1C]">
                    Early-Morning Callout Fee (Before 7:00 AM)
                  </span>
                  <span className="block text-xs text-[#5E5A55]">
                    Pre-dawn travel surcharge
                  </span>
                </div>
                <span className="flex items-center gap-3 shrink-0">
                  <span className="font-mono text-xs font-semibold tabular-nums">
                    + {formatINR(rates.earlyMorningFee)}
                  </span>
                  <input
                    type="checkbox"
                    checked={state.includeEarlyMorningFee}
                    onChange={(e) =>
                      onChange((prev) => ({
                        ...prev,
                        includeEarlyMorningFee: e.target.checked,
                      }))
                    }
                    className="h-4 w-4 accent-[#6E2235]"
                  />
                </span>
              </label>

              <label className="flex min-h-[44px] cursor-pointer items-center justify-between gap-3 rounded-xl border border-[#E8E4DE] px-3.5 py-2.5 hover:bg-[#FAF8F5]">
                <div>
                  <span className="block text-sm font-medium text-[#1C1C1C]">
                    Outstation Venue (Travel + Stay Allowance)
                  </span>
                  <span className="block text-xs text-[#5E5A55]">
                    Outside city travel &amp; stay
                  </span>
                </div>
                <span className="flex items-center gap-3 shrink-0">
                  <span className="font-mono text-xs font-semibold tabular-nums">
                    + {formatINR(rates.outstationFee)}
                  </span>
                  <input
                    type="checkbox"
                    checked={state.includeOutstationFee}
                    onChange={(e) =>
                      onChange((prev) => ({
                        ...prev,
                        includeOutstationFee: e.target.checked,
                      }))
                    }
                    className="h-4 w-4 accent-[#6E2235]"
                  />
                </span>
              </label>

              <label className="flex min-h-[44px] cursor-pointer items-center justify-between gap-3 rounded-xl border border-[#E8E4DE] px-3.5 py-2.5 hover:bg-[#FAF8F5]">
                <div>
                  <span className="block text-sm font-medium text-[#1C1C1C]">
                    Include 18% GST Invoice Breakdown
                  </span>
                  <span className="block text-xs text-[#5E5A55]">
                    For GST-registered studios
                  </span>
                </div>
                <span className="flex items-center gap-3 shrink-0">
                  <span className="font-mono text-xs font-semibold tabular-nums">18%</span>
                  <input
                    type="checkbox"
                    checked={state.includeGst}
                    onChange={(e) =>
                      onChange((prev) => ({ ...prev, includeGst: e.target.checked }))
                    }
                    className="h-4 w-4 accent-[#6E2235]"
                  />
                </span>
              </label>
            </div>
          </section>
        </div>

        {/* Right Column: Live Estimate & Time/Team Breakdown */}
        <aside id="estimate-summary-card" className="lg:sticky lg:top-24 self-start lg:col-span-5">
          <div className="rounded-2xl border border-[#E8E4DE] bg-white p-5 shadow-[0_4px_20px_-6px_rgba(28,28,28,0.07)] sm:p-6">
            <div className="flex items-start justify-between gap-4 border-b border-[#E8E4DE] pb-5">
              <div>
                <p className="text-xs font-medium text-[#5E5A55]">
                  {studio ? `${studio.name} · Live Quote` : `${cityLabel} · Live Estimate`}
                </p>
                <p className="mt-1 font-mono text-3xl font-semibold tracking-tight text-[#1C1C1C] tabular-nums sm:text-4xl">
                  {formatINR(breakdown.grandTotal)}
                </p>
                <p className="mt-1 text-xs text-[#5E5A55]">
                  {state.includeGst ? 'Includes 18% GST' : 'Excludes GST'}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs font-medium text-[#5E5A55]">Ready-by Target</p>
                <p className="mt-1 font-mono text-sm font-semibold text-[#6E2235] tabular-nums">
                  {formatMinutesTo12h(parseTimeToMinutes(state.readyByTime))}
                </p>
              </div>
            </div>

            {/* Time & Team Size Strip */}
            <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl border border-[#E8E4DE] bg-[#FAF8F5] p-3 text-center">
              <div>
                <span className="flex items-center justify-center gap-1 text-[11px] text-[#5E5A55]">
                  <Clock className="h-3 w-3" />
                  Prep Window
                </span>
                <p className="mt-0.5 font-mono text-sm font-semibold text-[#1C1C1C] tabular-nums">
                  ~{breakdown.prepHoursLabel}
                </p>
              </div>
              <div className="border-x border-[#E8E4DE]">
                <span className="flex items-center justify-center gap-1 text-[11px] text-[#5E5A55]">
                  <Users className="h-3 w-3" />
                  Artists Needed
                </span>
                <p className="mt-0.5 font-mono text-sm font-semibold text-[#1C1C1C] tabular-nums">
                  {breakdown.artistsRequired}{' '}
                  {breakdown.artistsRequired === 1 ? 'artist' : 'artists'}
                </p>
              </div>
              <div>
                <span className="block text-[11px] text-[#5E5A55]">Start By</span>
                <p className="mt-0.5 font-mono text-sm font-semibold text-[#1F6F6B] tabular-nums">
                  {breakdown.recommendedStartTime}
                </p>
              </div>
            </div>

            {/* Itemized Breakdown */}
            <div className="mt-5 space-y-3">
              <p className="text-xs font-semibold text-[#5E5A55]">Itemized Package Breakdown</p>
              {breakdown.lineItems.length === 0 ? (
                <p className="rounded-xl border border-[#E8E4DE] bg-[#FAF8F5] p-3 text-xs text-[#5E5A55]">
                  Select at least one wedding event, salon service, or guest headcount to view your breakdown.
                </p>
              ) : (
                <ul className="divide-y divide-[#E8E4DE]">
                  {breakdown.lineItems.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-start justify-between gap-3 py-2.5 text-sm"
                    >
                      <div>
                        <p className="font-medium text-[#1C1C1C]">{item.label}</p>
                        {item.detail && (
                          <p className="mt-0.5 text-xs text-[#5E5A55]">{item.detail}</p>
                        )}
                      </div>
                      <span className="font-mono text-sm font-medium text-[#1C1C1C] tabular-nums shrink-0">
                        {formatINR(item.amount)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Subtotals & Tax */}
            <div className="mt-4 space-y-2 border-t border-[#E8E4DE] pt-4 text-sm">
              {breakdown.guestDiscountAmount > 0 && (
                <div className="flex justify-between text-xs font-medium text-[#1F6F6B]">
                  <span>Group Guest Savings</span>
                  <span className="font-mono tabular-nums">
                    - {formatINR(breakdown.guestDiscountAmount)}
                  </span>
                </div>
              )}
              {state.includeGst && (
                <>
                  <div className="flex justify-between text-xs text-[#5E5A55]">
                    <span>Subtotal (Excl. GST)</span>
                    <span className="font-mono tabular-nums">
                      {formatINR(breakdown.preTaxTotal)}
                    </span>
                  </div>
                  <div className="flex justify-between text-xs text-[#5E5A55]">
                    <span>GST (18%)</span>
                    <span className="font-mono tabular-nums">
                      {formatINR(breakdown.gstAmount)}
                    </span>
                  </div>
                </>
              )}
            </div>

            {/* Primary Actions */}
            <div className="mt-6 space-y-2.5">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#6E2235] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#581A2A]"
              >
                <MessageCircle className="h-4 w-4" />
                <span>Request This Date on WhatsApp</span>
              </a>

              {studio && onSubmitStudioEnquiry && (
                <>
                  {!showEnquiryForm && !enquirySent && (
                    <button
                      type="button"
                      onClick={() => setShowEnquiryForm(true)}
                      className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#1F6F6B] bg-[#1F6F6B]/10 px-4 py-2 text-sm font-semibold text-[#1F6F6B] transition-colors hover:bg-[#1F6F6B] hover:text-white"
                    >
                      <Send className="h-4 w-4" />
                      <span>Send Booking Enquiry to Dashboard</span>
                    </button>
                  )}

                  {showEnquiryForm && (
                    <form
                      onSubmit={handleSendToDashboard}
                      className="space-y-3 rounded-md border border-[#E8E4DE] bg-[#FAF8F5] p-4"
                    >
                      <p className="text-xs font-semibold text-[#1C1C1C]">
                        Send enquiry directly to {studio.name}&apos;s Dashboard
                      </p>
                      <input
                        type="text"
                        required
                        placeholder="Bride / Client Name"
                        value={brideName}
                        onChange={(e) => setBrideName(e.target.value)}
                        className="min-h-[40px] w-full rounded border border-[#E8E4DE] bg-white px-3 text-sm focus:border-[#6E2235] focus:outline-none"
                      />
                      <input
                        type="tel"
                        placeholder="WhatsApp / Phone Number"
                        value={bridePhone}
                        onChange={(e) => setBridePhone(e.target.value)}
                        className="min-h-[40px] w-full rounded border border-[#E8E4DE] bg-white px-3 text-sm focus:border-[#6E2235] focus:outline-none"
                      />
                      <input
                        type="text"
                        placeholder="Venue or saree/look note (optional)"
                        value={enquiryNotes}
                        onChange={(e) => setEnquiryNotes(e.target.value)}
                        className="min-h-[40px] w-full rounded border border-[#E8E4DE] bg-white px-3 text-sm focus:border-[#6E2235] focus:outline-none"
                      />
                      <div className="flex items-center gap-2">
                        <button
                          type="submit"
                          className="min-h-[40px] flex-1 rounded bg-[#1F6F6B] px-3 py-2 text-xs font-semibold text-white hover:bg-[#185955]"
                        >
                          Submit Enquiry
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowEnquiryForm(false)}
                          className="min-h-[40px] rounded border border-[#E8E4DE] bg-white px-3 py-2 text-xs font-medium text-[#5E5A55]"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  )}

                  {enquirySent && (
                    <div className="rounded-md border border-[#1F6F6B]/30 bg-[#1F6F6B]/10 p-3 text-xs text-[#1F6F6B]">
                      <p className="font-semibold">
                        Enquiry saved to {studio.name}&apos;s Dashboard ✓
                      </p>
                      {onNavigate && (
                        <button
                          type="button"
                          onClick={() => onNavigate('/dashboard')}
                          className="mt-1 font-semibold underline underline-offset-2"
                        >
                          Open MUA Dashboard to inspect Bride Folder →
                        </button>
                      )}
                    </div>
                  )}
                </>
              )}

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={handleCopyBreakdown}
                  className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-[#E8E4DE] bg-white px-3 py-2 text-xs font-medium text-[#1C1C1C] transition-colors hover:border-[#1C1C1C]"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#1F6F6B]" />
                      <span>Copied ✓</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5 text-[#5E5A55]" />
                      <span>Copy Breakdown</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handlePrint}
                  className="flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl border border-[#E8E4DE] bg-white px-3 py-2 text-xs font-medium text-[#1C1C1C] transition-colors hover:border-[#1C1C1C]"
                >
                  <Printer className="h-3.5 w-3.5 text-[#5E5A55]" />
                  <span>Print / Save PDF Quote</span>
                </button>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* Mobile-First Sticky Summary Bar (strictly <= 64px height to respect 15% cap) */}
      <div className="no-print fixed inset-x-0 bottom-0 z-30 border-t border-[#E8E4DE] bg-white/95 px-4 py-2.5 backdrop-blur-sm lg:hidden">
        <div className="mx-auto flex max-w-2xl items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="font-mono text-base font-semibold text-[#1C1C1C] tabular-nums">
              {formatINR(breakdown.grandTotal)}
            </p>
            <p className="truncate text-[11px] text-[#5E5A55] tabular-nums">
              {selectedCount} {selectedCount === 1 ? 'service' : 'services'} · ~{breakdown.prepHoursLabel} · {breakdown.artistsRequired}{' '}
              {breakdown.artistsRequired === 1 ? 'artist' : 'artists'}
            </p>
          </div>
          <a
            href="#estimate-summary-card"
            className="shrink-0 rounded-xl bg-[#6E2235] px-4 py-2 text-xs font-semibold text-white"
          >
            View Breakdown
          </a>
        </div>
      </div>
    </>
  );
}
