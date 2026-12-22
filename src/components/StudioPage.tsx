import { useState } from 'react';
import { BadgeCheck, Instagram, MapPin, SlidersHorizontal } from 'lucide-react';
import { BrideFolder, EstimateBreakdown, EstimatorState, StudioProfile } from '../types/saajquote';
import { formatINR } from '../utils/estimatorEngine';
import { EstimatorWorkspace } from './EstimatorWorkspace';

interface StudioPageProps {
  studio: StudioProfile;
  state: EstimatorState;
  breakdown: EstimateBreakdown;
  onStateChange: (updater: (prev: EstimatorState) => EstimatorState) => void;
  onSubmitStudioEnquiry: (folder: BrideFolder) => void;
  onNavigate: (path: string) => void;
}

export function StudioPage({
  studio,
  state,
  breakdown,
  onStateChange,
  onSubmitStudioEnquiry,
  onNavigate,
}: StudioPageProps) {
  const [avatarError, setAvatarError] = useState(false);

  return (
    <main className="mx-auto max-w-6xl px-4 pb-24 pt-8 sm:px-6 lg:pb-14">
      {/* Branded Studio Header — Strictly Zero Ads */}
      <section className="no-print mb-8 rounded-lg border border-[#E8E4DE] bg-white p-6 sm:p-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="flex items-start gap-4 sm:items-center sm:gap-5">
            <div className="h-16 w-16 shrink-0 overflow-hidden rounded-full border border-[#E8E4DE] bg-[#FAF8F5] sm:h-20 sm:w-20">
              {!avatarError ? (
                <img
                  src={studio.avatarUrl}
                  alt={`${studio.name} — Bridal Makeup Studio`}
                  referrerPolicy="no-referrer"
                  onError={() => setAvatarError(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center font-editorial text-2xl font-semibold text-[#6E2235]">
                  {studio.name.charAt(0)}
                </div>
              )}
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-editorial text-2xl font-semibold text-[#1C1C1C] sm:text-3xl">
                  {studio.name}
                </h1>
                {studio.verified && (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-[#1F6F6B]">
                    <BadgeCheck className="h-4 w-4" />
                    <span>Verified Studio</span>
                  </span>
                )}
              </div>

              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#5E5A55]">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5" />
                  {studio.cityName}
                </span>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 font-medium text-[#1C1C1C]">
                  <Instagram className="h-3.5 w-3.5 text-[#6E2235]" />
                  {studio.instagramHandle}
                </span>
                <span aria-hidden="true">·</span>
                <span>{studio.isProTier ? 'Pro Studio Link' : 'Studio Rate Card'}</span>
              </div>

              <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-[#5E5A55]">
                {studio.bio}
              </p>
            </div>
          </div>

          <div className="shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('/dashboard')}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-md border border-[#E8E4DE] bg-[#FAF8F5] px-3.5 py-2 text-xs font-semibold text-[#1C1C1C] transition-colors hover:border-[#1C1C1C]"
            >
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#6E2235]" />
              <span>Edit in MUA Dashboard</span>
            </button>
          </div>
        </div>

        {/* Studio Rate Card Snapshot */}
        <div className="mt-6 grid grid-cols-2 gap-4 border-t border-[#E8E4DE] pt-5 sm:grid-cols-4">
          <div>
            <p className="text-xs text-[#5E5A55]">Bridal HD</p>
            <p className="mt-0.5 font-mono text-base font-semibold text-[#1C1C1C] tabular-nums">
              {formatINR(studio.rates.hdBridal)}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#5E5A55]">Bridal Airbrush</p>
            <p className="mt-0.5 font-mono text-base font-semibold text-[#1C1C1C] tabular-nums">
              {formatINR(studio.rates.airbrushBridal)}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#5E5A55]">Family / Guest</p>
            <p className="mt-0.5 font-mono text-base font-semibold text-[#1C1C1C] tabular-nums">
              {formatINR(studio.rates.guestRate)}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#5E5A55]">
              {studio.rates.bulkDiscountThreshold}+ Guest Floor
            </p>
            <p className="mt-0.5 font-mono text-base font-semibold text-[#1F6F6B] tabular-nums">
              {formatINR(studio.rates.minGuestFloor)} / guest
            </p>
          </div>
        </div>
      </section>

      <EstimatorWorkspace
        state={state}
        rates={studio.rates}
        breakdown={breakdown}
        cityLabel={studio.cityName}
        studio={studio}
        lockCity
        onChange={onStateChange}
        onSubmitStudioEnquiry={onSubmitStudioEnquiry}
        onNavigate={onNavigate}
      />
    </main>
  );
}
