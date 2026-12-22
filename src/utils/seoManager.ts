import { CityRateBenchmark, PackagePreset } from '../types/saajquote';
import { buildCityRateCard, formatINR } from './estimatorEngine';

export interface FaqItem {
  question: string;
  answer: string;
}

export interface SeoConfig {
  title: string;
  description: string;
  canonicalPath: string;
  noindex?: boolean;
  breadcrumbs?: Array<{ name: string; path: string }>;
  faqs?: FaqItem[];
}

const BASE_DOMAIN = 'https://saajquote.com';

export function buildCityFaqs(city: CityRateBenchmark): FaqItem[] {
  const rates = buildCityRateCard(city);
  const hdLow = Math.round((rates.hdBridal * 0.85) / 500) * 500;
  const hdHigh = Math.round((rates.hdBridal * 1.2) / 500) * 500;
  const airLow = Math.round((rates.airbrushBridal * 0.88) / 500) * 500;
  const airHigh = Math.round((rates.airbrushBridal * 1.22) / 500) * 500;

  return [
    {
      question: `What is the average cost of HD vs Airbrush bridal makeup in ${city.name}?`,
      answer: `In ${city.name} (${city.tier}), HD bridal makeup averages ${formatINR(hdLow)}–${formatINR(hdHigh)}, while sweat-proof Airbrush packages average ${formatINR(airLow)}–${formatINR(airHigh)} per event.`,
    },
    {
      question: `How much extra do family makeup, draping, and early-morning slots cost in ${city.name}?`,
      answer: `Guest makeup averages ${formatINR(rates.guestRate)}/person (${rates.bulkDiscountPercent}% off at 10+ guests, ${formatINR(rates.minGuestFloor)} floor). Saree draping adds ${formatINR(rates.drapingPerPerson)}/person and pre-7:00 AM callouts add ${formatINR(rates.earlyMorningFee)}.`,
    },
    {
      question: `How many hours and artists are needed for a bride plus 10 family guests?`,
      answer: `One bride and 10 guests in ${city.name} take roughly 3.5 hours with 4 artists working in parallel—a 6:30 PM ready-by slot requires starting by 3:00 PM.`,
    },
    {
      question: `Does bridal makeup pricing in ${city.name} include GST and outstation travel?`,
      answer: `Base quotes usually exclude 18% GST and venue travel; outstation weddings near ${city.name} add around ${formatINR(rates.outstationFee)} for transit and stay.`,
    },
  ];
}

export function buildPackageFaqs(pkg: PackagePreset, city: CityRateBenchmark): FaqItem[] {
  const rates = buildCityRateCard(city);
  const basePackageRate =
    pkg.mode === 'salon'
      ? rates.preBridalSkincare + rates.partyMakeup
      : pkg.recommendedFinish === 'airbrush'
        ? rates.airbrushBridal
        : rates.hdBridal;

  return [
    {
      question: `What is the typical starting budget for a ${pkg.shortTitle} package in India?`,
      answer: `In ${city.name}, a ${pkg.shortTitle} package starts around ${formatINR(basePackageRate)}, scaling +25% to +35% in metro hubs like Mumbai and Delhi NCR.`,
    },
    {
      question: `How much extra do family guests, draping, and early-morning slots add?`,
      answer: `Guests average ${formatINR(rates.guestRate)}/person (minimum ${formatINR(rates.minGuestFloor)}/guest at 10+ guests). Draping adds ${formatINR(rates.drapingPerPerson)}/person and pre-7:00 AM callouts add ${formatINR(rates.earlyMorningFee)}.`,
    },
    {
      question: `How many hours and artists are needed for a bride plus 10 guests?`,
      answer: `A lead artist preps the bride while 3 assistant artists handle 10 guests in parallel, finishing in about 3.5 hours.`,
    },
    {
      question: `Are 18% GST and outstation travel included in standard ${pkg.shortTitle} quotes?`,
      answer: `Base artistry quotes exclude tax and travel; 18% GST applies to registered salons and outstation venues add roughly ${formatINR(rates.outstationFee)}.`,
    },
  ];
}

function upsertMeta(selector: string, attrs: Record<string, string>) {
  if (typeof document === 'undefined') return;
  let el = document.head.querySelector(selector) as HTMLMetaElement | HTMLLinkElement | null;
  if (!el) {
    const tag = attrs.rel ? 'link' : 'meta';
    el = document.createElement(tag);
    document.head.appendChild(el);
  }
  Object.entries(attrs).forEach(([k, v]) => {
    el!.setAttribute(k, v);
  });
}

export function applySeoHead(config: SeoConfig): void {
  if (typeof document === 'undefined') return;

  document.title = config.title;

  upsertMeta('meta[name="description"]', {
    name: 'description',
    content: config.description,
  });

  upsertMeta('meta[property="og:title"]', {
    property: 'og:title',
    content: config.title,
  });
  upsertMeta('meta[property="og:description"]', {
    property: 'og:description',
    content: config.description,
  });
  upsertMeta('meta[name="twitter:title"]', {
    name: 'twitter:title',
    content: config.title,
  });
  upsertMeta('meta[name="twitter:description"]', {
    name: 'twitter:description',
    content: config.description,
  });

  const canonicalUrl = `${BASE_DOMAIN}${config.canonicalPath}`;
  upsertMeta('link[rel="canonical"]', {
    rel: 'canonical',
    href: canonicalUrl,
  });

  upsertMeta('meta[name="robots"]', {
    name: 'robots',
    content: config.noindex ? 'noindex, follow' : 'index, follow',
  });

  // Remove previously injected SaajQuote JSON-LD blocks
  document.head
    .querySelectorAll('script[data-saajquote-ld="true"]')
    .forEach((node) => node.remove());

  const scripts: object[] = [
    {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: 'SaajQuote',
      url: canonicalUrl,
      applicationCategory: 'LifestyleApplication',
      operatingSystem: 'All',
      description: config.description,
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'INR',
      },
    },
  ];

  if (config.breadcrumbs && config.breadcrumbs.length > 0) {
    scripts.push({
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: config.breadcrumbs.map((b, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        name: b.name,
        item: `${BASE_DOMAIN}${b.path}`,
      })),
    });
  }

  if (config.faqs && config.faqs.length > 0) {
    scripts.push({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: config.faqs.map((f) => ({
        '@type': 'Question',
        name: f.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: f.answer,
        },
      })),
    });
  }

  scripts.forEach((payload) => {
    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.setAttribute('data-saajquote-ld', 'true');
    script.textContent = JSON.stringify(payload);
    document.head.appendChild(script);
  });
}
