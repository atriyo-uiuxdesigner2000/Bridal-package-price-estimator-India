import { useState } from 'react';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { CITIES_DATA } from '../data/citiesData';
import { PACKAGES_DATA } from '../data/packagesData';
import { CityTier } from '../types/saajquote';
import { buildCityRateCard, formatINR } from '../utils/estimatorEngine';
import { FaqItem } from '../utils/seoManager';

interface FaqAccordionProps {
  title: string;
  faqs: FaqItem[];
}

export function ProgrammaticFaqSection({ title, faqs }: FaqAccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="rounded-2xl border border-[#E8E4DE] bg-white p-6 shadow-[0_2px_12px_-4px_rgba(28,28,28,0.05)] sm:p-8">
      <h2 className="font-editorial text-2xl font-semibold text-[#1C1C1C]">
        {title}
      </h2>
      <div className="mt-5 divide-y divide-[#E8E4DE]">
        {faqs.map((faq, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div key={faq.question} className="py-4 first:pt-0 last:pb-0">
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                className="flex w-full items-center justify-between gap-4 text-left"
              >
                <span className="text-sm font-semibold text-[#1C1C1C] sm:text-base">
                  {faq.question}
                </span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-[#5E5A55] transition-transform duration-150 ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {isOpen && (
                <p className="mt-2.5 text-sm leading-relaxed text-[#5E5A55]">
                  {faq.answer}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}

interface CityBenchmarksSectionProps {
  activeCitySlug?: string;
  onNavigate: (path: string) => void;
}

export function CityBenchmarksSection({
  activeCitySlug,
  onNavigate,
}: CityBenchmarksSectionProps) {
  const tiers: CityTier[] = ['Tier-1 Metro', 'Tier-1.5 Cultural Hub', 'Tier-2 City'];

  return (
    <section id="city-rates" className="scroll-mt-24">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h2 className="font-editorial text-2xl font-semibold text-[#1C1C1C] sm:text-3xl">
            Indian City Bridal Makeup Rate Benchmarks
          </h2>
          <p className="mt-1 text-sm text-[#5E5A55]">
            Click any city to load local rates.
          </p>
        </div>
      </div>

      <div className="mt-6 space-y-6">
        {tiers.map((tier) => {
          const cities = CITIES_DATA.filter((c) => c.tier === tier);
          return (
            <div key={tier}>
              <h3 className="text-xs font-semibold tracking-wide text-[#5E5A55]">
                {tier}
              </h3>
              <div className="mt-2.5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {cities.map((city) => {
                  const rates = buildCityRateCard(city);
                  const isCurrent = city.slug === activeCitySlug;
                  return (
                    <a
                      key={city.slug}
                      href={`/bridal-makeup-cost/${city.slug}`}
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate(`/bridal-makeup-cost/${city.slug}`);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className={`group flex flex-col justify-between rounded-2xl border p-4 shadow-[0_1px_6px_-2px_rgba(28,28,28,0.04)] transition-all hover:shadow-[0_6px_18px_-6px_rgba(28,28,28,0.08)] ${
                        isCurrent
                          ? 'border-[#6E2235] bg-white'
                          : 'border-[#E8E4DE] bg-white hover:border-[#6E2235]/60'
                      }`}
                    >
                      <div>
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="font-editorial text-lg font-semibold text-[#1C1C1C] group-hover:text-[#6E2235]">
                            {city.name}
                          </span>
                          <span className="text-xs font-medium text-[#5E5A55] shrink-0">
                            {city.tier === 'Tier-1 Metro'
                              ? 'Metro'
                              : city.tier === 'Tier-1.5 Cultural Hub'
                                ? 'Cultural Hub'
                                : 'Tier-2'}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-[#5E5A55]">{city.state}</p>
                      </div>

                      <div className="mt-4 flex items-center justify-between border-t border-[#E8E4DE] pt-3 text-xs">
                        <span className="text-[#5E5A55]">
                          HD <strong className="font-mono text-[#1C1C1C] tabular-nums">{formatINR(rates.hdBridal)}</strong> · Airbrush{' '}
                          <strong className="font-mono text-[#1C1C1C] tabular-nums">{formatINR(rates.airbrushBridal)}</strong>
                        </span>
                        <ArrowRight className="h-3.5 w-3.5 text-[#6E2235] transition-transform group-hover:translate-x-0.5" />
                      </div>
                    </a>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

interface PackageGuidesSectionProps {
  onNavigate: (path: string) => void;
}

export function PackageGuidesSection({ onNavigate }: PackageGuidesSectionProps) {
  const [imgError, setImgError] = useState(false);

  return (
    <section className="grid items-start gap-6 lg:grid-cols-12">
      <div className="flex flex-col justify-between rounded-2xl border border-[#E8E4DE] bg-white p-6 shadow-[0_2px_12px_-4px_rgba(28,28,28,0.05)] lg:sticky lg:top-24 self-start lg:col-span-5">
        <div>
          <p className="text-xs font-medium text-[#6E2235]">Curated Bridal &amp; Salon Guides</p>
          <h2 className="mt-1 font-editorial text-2xl font-semibold text-[#1C1C1C]">
            Pre-Configured Indian Wedding &amp; Salon Packages
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[#5E5A55]">
            Auto-load events, finish, and guest math.
          </p>
        </div>

        <div className="mt-5 overflow-hidden rounded-xl border border-[#E8E4DE] bg-[#FAF8F5]">
          {!imgError ? (
            <img
              src="/src/assets/images/editorial_bridal_vanity_1797925231728.jpg"
              alt="Indian bridal vanity preparation with silk Banarasi drape, fresh mogra jasmine, and brushes"
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="aspect-[4/3] w-full object-cover"
            />
          ) : (
            <div className="flex aspect-[4/3] w-full items-center justify-center bg-[#F4F0E8] p-6 text-center">
              <p className="font-editorial text-lg text-[#5E5A55]">
                SaajQuote Editorial Package Guides
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:col-span-7">
        {PACKAGES_DATA.map((pkg) => (
          <a
            key={pkg.slug}
            href={`/packages/${pkg.slug}`}
            onClick={(e) => {
              e.preventDefault();
              onNavigate(`/packages/${pkg.slug}`);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="group flex flex-col justify-between rounded-2xl border border-[#E8E4DE] bg-white p-5 shadow-[0_1px_6px_-2px_rgba(28,28,28,0.04)] transition-all hover:border-[#6E2235]/60 hover:shadow-[0_6px_18px_-6px_rgba(28,28,28,0.08)]"
          >
            <div>
              <p className="text-xs text-[#5E5A55]">
                {pkg.mode === 'salon' ? 'Year-Round Salon' : 'Bridal & Family'} ·{' '}
                {pkg.defaultGuests} guests preset
              </p>
              <h3 className="mt-1.5 font-editorial text-lg font-semibold text-[#1C1C1C] group-hover:text-[#6E2235]">
                {pkg.shortTitle}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#5E5A55]">
                {pkg.subtitle}
              </p>
            </div>
            <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#6E2235]">
              Load Package Estimator
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}

interface InternalLinksBlockProps {
  nearbyCitySlugs: string[];
  relatedPackageSlugs: string[];
  onNavigate: (path: string) => void;
}

export function InternalLinksBlock({
  nearbyCitySlugs,
  relatedPackageSlugs,
  onNavigate,
}: InternalLinksBlockProps) {
  const nearbyCities = CITIES_DATA.filter((c) => nearbyCitySlugs.includes(c.slug));
  const relatedPackages = PACKAGES_DATA.filter((p) => relatedPackageSlugs.includes(p.slug));

  return (
    <section className="grid gap-6 rounded-2xl border border-[#E8E4DE] bg-white p-6 shadow-[0_2px_12px_-4px_rgba(28,28,28,0.05)] sm:grid-cols-2 sm:p-8">
      <div>
        <h3 className="font-editorial text-lg font-semibold text-[#1C1C1C]">
          Explore Nearby Cities
        </h3>
        <ul className="mt-3 space-y-2.5 text-sm">
          {nearbyCities.map((c) => (
            <li key={c.slug}>
              <a
                href={`/bridal-makeup-cost/${c.slug}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(`/bridal-makeup-cost/${c.slug}`);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-1.5 font-medium text-[#5E5A55] hover:text-[#6E2235]"
              >
                <span>Bridal Makeup Cost in {c.name}</span>
                <span className="text-xs text-[#5E5A55]/75">({c.tier})</span>
              </a>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h3 className="font-editorial text-lg font-semibold text-[#1C1C1C]">
          Related Bridal Packages
        </h3>
        <ul className="mt-3 space-y-2.5 text-sm">
          {relatedPackages.map((p) => (
            <li key={p.slug}>
              <a
                href={`/packages/${p.slug}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(`/packages/${p.slug}`);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-1.5 font-medium text-[#5E5A55] hover:text-[#6E2235]"
              >
                <span>{p.title}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
