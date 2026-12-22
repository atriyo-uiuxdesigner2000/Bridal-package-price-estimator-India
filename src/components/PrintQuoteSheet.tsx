import { BrideFolder, EstimateBreakdown, EstimatorState, StudioProfile } from '../types/saajquote';
import { formatINR, formatMinutesTo12h, parseTimeToMinutes } from '../utils/estimatorEngine';

interface PrintQuoteSheetProps {
  mode: 'estimator' | 'folder';
  studio?: StudioProfile;
  cityLabel?: string;
  estimatorState?: EstimatorState;
  breakdown?: EstimateBreakdown;
  folder?: BrideFolder | null;
}

export function PrintQuoteSheet({
  mode,
  studio,
  cityLabel,
  estimatorState,
  breakdown,
  folder,
}: PrintQuoteSheetProps) {
  if (mode === 'folder' && folder && studio) {
    return (
      <div className="hidden print-only mx-auto max-w-2xl border border-[#E8E4DE] bg-white p-8 text-[#1C1C1C]">
        <div className="flex items-start justify-between border-b border-[#E8E4DE] pb-6">
          <div>
            <h1 className="font-editorial text-2xl font-semibold text-[#1C1C1C]">
              {studio.name}
            </h1>
            <p className="mt-1 text-xs text-[#5E5A55]">
              {studio.cityName} · {studio.instagramHandle} · WhatsApp +{studio.whatsappNumber}
            </p>
          </div>
          <div className="text-right">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#6E2235]">
              Booking Receipt &amp; Quote
            </p>
            <p className="mt-1 font-mono text-xs text-[#5E5A55] tabular-nums">
              Ref #{folder.id.slice(-6).toUpperCase()}
            </p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-6 text-sm">
          <div>
            <p className="text-xs text-[#5E5A55]">Bride / Client</p>
            <p className="mt-0.5 font-semibold">{folder.brideName}</p>
            <p className="text-xs text-[#5E5A55]">{folder.phone}</p>
          </div>
          <div className="text-right">
            <p className="text-xs text-[#5E5A55]">Primary Event Date &amp; Ready-by</p>
            <p className="mt-0.5 font-mono font-medium tabular-nums">
              {folder.weddingDate} · {formatMinutesTo12h(parseTimeToMinutes(folder.readyByTime))}
            </p>
            <p className="text-xs text-[#5E5A55]">
              Status: {folder.status} · {folder.assignedArtists} Artists Assigned
            </p>
          </div>
        </div>

        <div className="mt-6 border-t border-b border-[#E8E4DE] py-4">
          <p className="text-xs font-semibold text-[#5E5A55]">Booked Events &amp; Scope</p>
          <p className="mt-2 text-sm text-[#1C1C1C]">
            {folder.events.join(' · ')} ({folder.finishLabel})
          </p>
          <p className="mt-1 text-xs text-[#5E5A55]">
            Family / Party Guests: {folder.guestCount} · Slot Window: {folder.slotWindow}
          </p>
          {folder.notes && (
            <p className="mt-2 text-xs text-[#5E5A55]">Notes: {folder.notes}</p>
          )}
        </div>

        <div className="mt-6 space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-[#5E5A55]">Total Package Value</span>
            <span className="font-mono font-semibold tabular-nums">{formatINR(folder.totalValue)}</span>
          </div>
          <div className="flex justify-between text-[#1F6F6B]">
            <span>Advance Received</span>
            <span className="font-mono font-medium tabular-nums">- {formatINR(folder.advancePaid)}</span>
          </div>
          <div className="flex justify-between border-t border-[#E8E4DE] pt-2 text-base font-semibold">
            <span>Balance Due</span>
            <span className="font-mono tabular-nums">{formatINR(folder.balanceDue)}</span>
          </div>
        </div>

        {!studio.isProTier && (
          <p className="mt-8 border-t border-[#E8E4DE] pt-4 text-center text-[11px] text-[#5E5A55]">
            Generated via SaajQuote — Bridal &amp; Salon Package Estimator
          </p>
        )}
      </div>
    );
  }

  if (!estimatorState || !breakdown) return null;

  return (
    <div className="hidden print-only mx-auto max-w-2xl border border-[#E8E4DE] bg-white p-8 text-[#1C1C1C]">
      <div className="flex items-start justify-between border-b border-[#E8E4DE] pb-5">
        <div>
          <h1 className="font-editorial text-2xl font-semibold text-[#1C1C1C]">
            {studio ? studio.name : 'SaajQuote'}
          </h1>
          <p className="mt-1 text-xs text-[#5E5A55]">
            {studio
              ? `${studio.cityName} · ${studio.instagramHandle}`
              : 'Bridal & Salon Package Estimator · saajquote.com'}
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#6E2235]">
            Itemized Package Quotation
          </p>
          <p className="mt-1 font-mono text-xs text-[#5E5A55] tabular-nums">
            City: {cityLabel} · Date: {estimatorState.weddingDate || 'TBD'}
          </p>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-3 gap-4 border-b border-[#E8E4DE] pb-4 text-xs">
        <div>
          <span className="text-[#5E5A55]">Ready-by Time</span>
          <p className="mt-0.5 font-mono font-semibold tabular-nums">
            {formatMinutesTo12h(parseTimeToMinutes(estimatorState.readyByTime))}
          </p>
        </div>
        <div>
          <span className="text-[#5E5A55]">Recommended Start</span>
          <p className="mt-0.5 font-mono font-semibold tabular-nums">
            {breakdown.recommendedStartTime} ({breakdown.prepHoursLabel})
          </p>
        </div>
        <div>
          <span className="text-[#5E5A55]">Team Required</span>
          <p className="mt-0.5 font-mono font-semibold tabular-nums">
            {breakdown.artistsRequired} {breakdown.artistsRequired === 1 ? 'Artist' : 'Artists'}
          </p>
        </div>
      </div>

      <div className="mt-5 space-y-3">
        {breakdown.lineItems.map((item) => (
          <div key={item.id} className="flex items-start justify-between gap-4 text-sm">
            <div>
              <p className="font-medium text-[#1C1C1C]">{item.label}</p>
              {item.detail && <p className="text-xs text-[#5E5A55]">{item.detail}</p>}
            </div>
            <span className="font-mono font-medium tabular-nums shrink-0">
              {formatINR(item.amount)}
            </span>
          </div>
        ))}
      </div>

      <div className="mt-6 space-y-2 border-t border-[#E8E4DE] pt-4 text-sm">
        {breakdown.guestDiscountAmount > 0 && (
          <div className="flex justify-between text-[#1F6F6B]">
            <span>Bulk Guest Savings Applied</span>
            <span className="font-mono tabular-nums">- {formatINR(breakdown.guestDiscountAmount)}</span>
          </div>
        )}
        {estimatorState.includeGst && (
          <>
            <div className="flex justify-between text-[#5E5A55]">
              <span>Subtotal (Excl. GST)</span>
              <span className="font-mono tabular-nums">{formatINR(breakdown.preTaxTotal)}</span>
            </div>
            <div className="flex justify-between text-[#5E5A55]">
              <span>GST (18%)</span>
              <span className="font-mono tabular-nums">{formatINR(breakdown.gstAmount)}</span>
            </div>
          </>
        )}
        <div className="flex justify-between border-t border-[#E8E4DE] pt-3 text-lg font-semibold">
          <span>Total Estimated Package</span>
          <span className="font-mono text-[#6E2235] tabular-nums">
            {formatINR(breakdown.grandTotal)}
          </span>
        </div>
      </div>

      {(!studio || !studio.isProTier) && (
        <p className="mt-8 border-t border-[#E8E4DE] pt-4 text-center text-[11px] text-[#5E5A55]">
          SaajQuote — Bridal &amp; Salon Package Estimator · Indicative market quote
        </p>
      )}
    </div>
  );
}
