import { useEffect, useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { AdSenseSlot } from './components/AdSenseSlot';
import { EstimatorWorkspace } from './components/EstimatorWorkspace';
import { Footer } from './components/Footer';
import { LegalPage } from './components/LegalPages';
import { MuaDashboard } from './components/MuaDashboard';
import { Navbar } from './components/Navbar';
import { PrintQuoteSheet } from './components/PrintQuoteSheet';
import {
  CityBenchmarksSection,
  InternalLinksBlock,
  PackageGuidesSection,
  ProgrammaticFaqSection,
} from './components/PseoSections';
import { StudioPage } from './components/StudioPage';
import { CITIES_DATA, getCityBySlug } from './data/citiesData';
import { PACKAGES_DATA, getPackageBySlug } from './data/packagesData';
import {
  loadBrideFolders,
  loadEstimatorState,
  loadStudioProfile,
  recordAdvancePaymentInList,
  saveBrideFolders,
  saveEstimatorState,
  saveStudioProfile,
  updateFolderStatusInList,
} from './services/studioStorage';
import { BookingStatus, BrideFolder, EstimatorState, StudioProfile } from './types/saajquote';
import { buildCityRateCard, calculateEstimate, formatINR } from './utils/estimatorEngine';
import { applySeoHead, buildCityFaqs, buildPackageFaqs } from './utils/seoManager';

type ParsedRoute =
  | { type: 'home' }
  | { type: 'city'; citySlug: string }
  | { type: 'package'; styleSlug: string }
  | { type: 'studio'; studioSlug: string }
  | { type: 'dashboard' }
  | { type: 'legal'; page: 'about' | 'privacy' | 'disclaimer' | 'contact' }
  | { type: 'not_found' };

function parsePathname(pathname: string): ParsedRoute {
  const clean = pathname.replace(/\/+$/, '') || '/';

  if (clean === '/') return { type: 'home' };
  if (clean === '/dashboard') return { type: 'dashboard' };
  if (clean === '/about') return { type: 'legal', page: 'about' };
  if (clean === '/privacy') return { type: 'legal', page: 'privacy' };
  if (clean === '/disclaimer') return { type: 'legal', page: 'disclaimer' };
  if (clean === '/contact') return { type: 'legal', page: 'contact' };

  if (clean.startsWith('/bridal-makeup-cost/')) {
    const citySlug = clean.replace('/bridal-makeup-cost/', '');
    if (CITIES_DATA.some((c) => c.slug === citySlug)) {
      return { type: 'city', citySlug };
    }
    return { type: 'not_found' };
  }

  if (clean.startsWith('/packages/')) {
    const styleSlug = clean.replace('/packages/', '');
    if (PACKAGES_DATA.some((p) => p.slug === styleSlug)) {
      return { type: 'package', styleSlug };
    }
    return { type: 'not_found' };
  }

  if (clean.startsWith('/studio/')) {
    const studioSlug = clean.replace('/studio/', '');
    if (studioSlug) {
      return { type: 'studio', studioSlug };
    }
  }

  return { type: 'not_found' };
}

export default function App() {
  const [pathname, setPathname] = useState<string>(() =>
    typeof window !== 'undefined' ? window.location.pathname : '/'
  );

  const [estimatorState, setEstimatorState] = useState<EstimatorState>(() =>
    loadEstimatorState()
  );
  const [studioProfile, setStudioProfile] = useState<StudioProfile>(() =>
    loadStudioProfile()
  );
  const [brideFolders, setBrideFolders] = useState<BrideFolder[]>(() =>
    loadBrideFolders()
  );
  const [printFolder, setPrintFolder] = useState<BrideFolder | null>(null);

  const route = useMemo(() => parsePathname(pathname), [pathname]);

  // History API navigation listener
  useEffect(() => {
    const onPopState = () => {
      setPathname(window.location.pathname);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // Persist estimator state on every change
  useEffect(() => {
    saveEstimatorState(estimatorState);
  }, [estimatorState]);

  const navigate = (path: string) => {
    const target = path.startsWith('/') ? path : `/${path}`;
    if (target === pathname) return;
    window.history.pushState({}, '', target);
    setPathname(target);

    // Pre-configure estimator smoothly when entering city or package pSEO routes
    const parsed = parsePathname(target);
    if (parsed.type === 'city') {
      setEstimatorState((prev) => ({ ...prev, citySlug: parsed.citySlug }));
    } else if (parsed.type === 'package') {
      const pkg = getPackageBySlug(parsed.styleSlug);
      if (pkg) {
        setEstimatorState((prev) => ({
          ...prev,
          citySlug: pkg.defaultCitySlug,
          mode: pkg.mode,
          finish: pkg.recommendedFinish,
          selectedEvents: pkg.defaultEvents,
          selectedSalonServices: pkg.defaultSalonServices,
          guestCount: pkg.defaultGuests,
        }));
      }
    }
  };

  // Sync estimator if user lands directly on a pSEO URL
  useEffect(() => {
    if (route.type === 'city') {
      setEstimatorState((prev) =>
        prev.citySlug === route.citySlug ? prev : { ...prev, citySlug: route.citySlug }
      );
    } else if (route.type === 'package') {
      const pkg = getPackageBySlug(route.styleSlug);
      if (pkg) {
        setEstimatorState((prev) => ({
          ...prev,
          citySlug: pkg.defaultCitySlug,
          mode: pkg.mode,
          finish: pkg.recommendedFinish,
          selectedEvents: pkg.defaultEvents,
          selectedSalonServices: pkg.defaultSalonServices,
          guestCount: pkg.defaultGuests,
        }));
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  const activeCity = useMemo(
    () =>
      route.type === 'city'
        ? getCityBySlug(route.citySlug)
        : getCityBySlug(estimatorState.citySlug),
    [route, estimatorState.citySlug]
  );

  const activePackage = useMemo(
    () => (route.type === 'package' ? getPackageBySlug(route.styleSlug) : undefined),
    [route]
  );

  const publicRates = useMemo(() => buildCityRateCard(activeCity), [activeCity]);
  const activeRates = route.type === 'studio' ? studioProfile.rates : publicRates;

  const breakdown = useMemo(
    () => calculateEstimate(estimatorState, activeRates),
    [estimatorState, activeRates]
  );

  const homeFaqs = useMemo(() => buildCityFaqs(getCityBySlug('kolkata')), []);
  const cityFaqs = useMemo(() => buildCityFaqs(activeCity), [activeCity]);
  const packageFaqs = useMemo(
    () =>
      activePackage
        ? buildPackageFaqs(activePackage, getCityBySlug(activePackage.defaultCitySlug))
        : [],
    [activePackage]
  );

  // Dynamic SEO Head (title, meta, canonical, robots, JSON-LD)
  useEffect(() => {
    if (route.type === 'home') {
      applySeoHead({
        title: 'SaajQuote — Bridal & Salon Package Estimator',
        description:
          'Instant Indian bridal makeup & salon package estimator. Compare HD, Airbrush, city rates, guest floors, prep times & WhatsApp quotes.',
        canonicalPath: '/',
        breadcrumbs: [{ name: 'SaajQuote Estimator', path: '/' }],
        faqs: homeFaqs,
      });
    } else if (route.type === 'city') {
      const city = getCityBySlug(route.citySlug);
      const rates = buildCityRateCard(city);
      applySeoHead({
        title: `Bridal Makeup Cost in ${city.name} (HD & Airbrush) | SaajQuote`,
        description: `Calculate ${city.name} bridal makeup package rates: HD from ${formatINR(
          rates.hdBridal
        )}, Airbrush from ${formatINR(
          rates.airbrushBridal
        )}, family guest floors & prep timelines.`,
        canonicalPath: `/bridal-makeup-cost/${city.slug}`,
        breadcrumbs: [
          { name: 'SaajQuote', path: '/' },
          { name: `${city.name} Bridal Rates`, path: `/bridal-makeup-cost/${city.slug}` },
        ],
        faqs: cityFaqs,
      });
    } else if (route.type === 'package' && activePackage) {
      applySeoHead({
        title: `${activePackage.title} Estimator | SaajQuote`,
        description: `${activePackage.subtitle} Estimate multi-event pricing, family bulk floors, and team prep time instantly on SaajQuote.`,
        canonicalPath: `/packages/${activePackage.slug}`,
        breadcrumbs: [
          { name: 'SaajQuote', path: '/' },
          { name: activePackage.shortTitle, path: `/packages/${activePackage.slug}` },
        ],
        faqs: packageFaqs,
      });
    } else if (route.type === 'studio') {
      applySeoHead({
        title: `${studioProfile.name} (${studioProfile.cityName}) — Rate Card & Booking | SaajQuote`,
        description: `View ${studioProfile.name}'s live bridal & salon rates in ${studioProfile.cityName}, check prep times, and request your wedding date on WhatsApp.`,
        canonicalPath: `/studio/${route.studioSlug}`,
      });
    } else if (route.type === 'dashboard') {
      applySeoHead({
        title: 'MUA Studio Dashboard | SaajQuote',
        description:
          'Manage multi-event bride folders, detect booking slot conflicts, and edit your live studio rate card.',
        canonicalPath: '/dashboard',
        noindex: true,
      });
    } else if (route.type === 'legal') {
      const titles = {
        about: 'About & Methodology | SaajQuote',
        privacy: 'Privacy Policy | SaajQuote',
        disclaimer: 'Pricing Disclaimer | SaajQuote',
        contact: 'Contact | SaajQuote',
      };
      applySeoHead({
        title: titles[route.page],
        description: 'SaajQuote bridal & salon estimator methodology, policies, and contact desk.',
        canonicalPath: `/${route.page}`,
      });
    }
  }, [route, activePackage, studioProfile, homeFaqs, cityFaqs, packageFaqs]);

  const handleUpdateStudio = (next: StudioProfile) => {
    setStudioProfile(next);
    saveStudioProfile(next);
  };

  const handleSubmitStudioEnquiry = (folder: BrideFolder) => {
    const next = [folder, ...brideFolders];
    setBrideFolders(next);
    saveBrideFolders(next);
  };

  const handleUpdateFolderStatus = (folderId: string, status: BookingStatus) => {
    const next = updateFolderStatusInList(brideFolders, folderId, status);
    setBrideFolders(next);
    saveBrideFolders(next);
  };

  const handleRecordPayment = (folderId: string, amount: number) => {
    const next = recordAdvancePaymentInList(brideFolders, folderId, amount);
    setBrideFolders(next);
    saveBrideFolders(next);
  };

  const handlePrintFolder = (folder: BrideFolder) => {
    setPrintFolder(folder);
    setTimeout(() => {
      window.print();
      setTimeout(() => setPrintFolder(null), 500);
    }, 60);
  };

  const isStudioMode = route.type === 'studio';
  const isDashboardMode = route.type === 'dashboard';

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF8F5] text-[#1C1C1C]">
      <Navbar
        currentPath={pathname}
        studioSlug={studioProfile.slug}
        onNavigate={navigate}
      />

      <div className="flex-1">
        {/* HOME ROUTE */}
        {route.type === 'home' && (
          <main className="no-print mx-auto max-w-6xl space-y-12 px-4 pb-24 pt-8 sm:px-6 lg:pb-16">
            <header className="max-w-3xl">
              <h1 className="font-editorial text-3xl font-semibold tracking-tight text-[#1C1C1C] sm:text-4xl">
                Instant Indian Bridal &amp; Salon Package Estimator
              </h1>
              <p className="mt-2 text-sm text-[#5E5A55] sm:text-base">
                Live city rates, guest floors, and artist prep times.
              </p>
            </header>

            <EstimatorWorkspace
              state={estimatorState}
              rates={publicRates}
              breakdown={breakdown}
              cityLabel={`${activeCity.name} (${activeCity.tier})`}
              onChange={setEstimatorState}
              onNavigate={navigate}
            />

            <AdSenseSlot slotId="home-slot-1" label="Advertisement · Below Estimator Breakdown" />

            <CityBenchmarksSection
              activeCitySlug={estimatorState.citySlug}
              onNavigate={navigate}
            />

            <PackageGuidesSection onNavigate={navigate} />

            <ProgrammaticFaqSection
              title="Bridal & Salon Pricing Questions Answered"
              faqs={homeFaqs}
            />

            <AdSenseSlot slotId="home-slot-2" label="Advertisement · Below Pricing FAQ" />

            {/* Concise SaaS Overview Strip for MUAs */}
            <section className="flex flex-col justify-between gap-6 rounded-2xl border border-[#E8E4DE] bg-white p-6 shadow-[0_2px_12px_-4px_rgba(28,28,28,0.05)] sm:p-8 md:flex-row md:items-center">
              <div className="max-w-xl">
                <p className="text-xs font-semibold text-[#6E2235]">For Makeup Artists &amp; Salons</p>
                <h2 className="mt-1 font-editorial text-2xl font-semibold text-[#1C1C1C]">
                  Put Your Ad-Free Rate Card in Your Instagram Bio
                </h2>
                <p className="mt-2 text-sm text-[#5E5A55]">
                  Share custom quotes, track bride folders, and prevent double-booked slots.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => navigate(`/studio/${studioProfile.slug}`)}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#E8E4DE] bg-[#FAF8F5] px-4 py-2 text-xs font-semibold text-[#1C1C1C] hover:border-[#1C1C1C]"
                >
                  <span>View Studio Demo</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/dashboard')}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#6E2235] px-5 py-2 text-xs font-semibold text-white hover:bg-[#581A2A]"
                >
                  <span>Open MUA Dashboard</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </section>
          </main>
        )}

        {/* pSEO CITY ROUTE */}
        {route.type === 'city' && (
          <main className="no-print mx-auto max-w-6xl space-y-10 px-4 pb-24 pt-8 sm:px-6 lg:pb-16">
            <nav aria-label="Breadcrumb" className="text-xs text-[#5E5A55]">
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/');
                }}
                className="hover:text-[#6E2235]"
              >
                SaajQuote
              </a>
              <span className="mx-2">/</span>
              <span className="text-[#1C1C1C]">Bridal Makeup Cost in {activeCity.name}</span>
            </nav>

            <header className="rounded-2xl border border-[#E8E4DE] bg-white p-6 shadow-[0_2px_12px_-4px_rgba(28,28,28,0.05)] sm:p-8">
              <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
                <div className="max-w-2xl">
                  <p className="text-xs font-medium text-[#6E2235]">
                    {activeCity.tier} · {activeCity.state}
                  </p>
                  <h1 className="mt-1 font-editorial text-3xl font-semibold text-[#1C1C1C] sm:text-4xl">
                    Bridal Makeup Cost in {activeCity.name}
                  </h1>
                  <p className="mt-2 text-sm leading-relaxed text-[#5E5A55]">
                    {activeCity.bridalStyleNote} {activeCity.popularSeasonNote}
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-4 border-t border-[#E8E4DE] pt-4 lg:border-t-0 lg:pt-0">
                  <div>
                    <p className="text-xs text-[#5E5A55]">Avg HD Bridal</p>
                    <p className="mt-0.5 font-mono text-base font-semibold text-[#1C1C1C] tabular-nums">
                      {formatINR(publicRates.hdBridal)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#5E5A55]">Avg Airbrush</p>
                    <p className="mt-0.5 font-mono text-base font-semibold text-[#1C1C1C] tabular-nums">
                      {formatINR(publicRates.airbrushBridal)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#5E5A55]">Guest Floor</p>
                    <p className="mt-0.5 font-mono text-base font-semibold text-[#1F6F6B] tabular-nums">
                      {formatINR(publicRates.minGuestFloor)}
                    </p>
                  </div>
                </div>
              </div>
            </header>

            <EstimatorWorkspace
              state={estimatorState}
              rates={publicRates}
              breakdown={breakdown}
              cityLabel={`${activeCity.name} (${activeCity.tier})`}
              onChange={setEstimatorState}
              onNavigate={navigate}
            />

            <AdSenseSlot
              slotId={`city-${activeCity.slug}-slot-1`}
              label="Advertisement · Below Estimate Breakdown"
            />

            <ProgrammaticFaqSection
              title={`${activeCity.name} Bridal Pricing FAQs`}
              faqs={cityFaqs}
            />

            <AdSenseSlot
              slotId={`city-${activeCity.slug}-slot-2`}
              label="Advertisement · Below Local Pricing FAQ"
            />

            <InternalLinksBlock
              nearbyCitySlugs={activeCity.nearbySlugs}
              relatedPackageSlugs={PACKAGES_DATA.slice(0, 3).map((p) => p.slug)}
              onNavigate={navigate}
            />
          </main>
        )}

        {/* pSEO PACKAGE ROUTE */}
        {route.type === 'package' && activePackage && (
          <main className="no-print mx-auto max-w-6xl space-y-10 px-4 pb-24 pt-8 sm:px-6 lg:pb-16">
            <nav aria-label="Breadcrumb" className="text-xs text-[#5E5A55]">
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/');
                }}
                className="hover:text-[#6E2235]"
              >
                SaajQuote
              </a>
              <span className="mx-2">/</span>
              <span className="text-[#1C1C1C]">{activePackage.shortTitle}</span>
            </nav>

            <header className="rounded-2xl border border-[#E8E4DE] bg-white p-6 shadow-[0_2px_12px_-4px_rgba(28,28,28,0.05)] sm:p-8">
              <p className="text-xs font-medium text-[#6E2235]">
                Pre-Configured Package Guide
              </p>
              <h1 className="mt-1 font-editorial text-3xl font-semibold text-[#1C1C1C] sm:text-4xl">
                {activePackage.title}
              </h1>
              <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[#5E5A55]">
                {activePackage.description} {activePackage.styleNote}
              </p>
            </header>

            <EstimatorWorkspace
              state={estimatorState}
              rates={publicRates}
              breakdown={breakdown}
              cityLabel={`${activeCity.name} (${activeCity.tier})`}
              onChange={setEstimatorState}
              onNavigate={navigate}
            />

            <AdSenseSlot
              slotId={`pkg-${activePackage.slug}-slot-1`}
              label="Advertisement · Below Package Breakdown"
            />

            <ProgrammaticFaqSection
              title={`${activePackage.shortTitle} Pricing & Timeline FAQs`}
              faqs={packageFaqs}
            />

            <AdSenseSlot
              slotId={`pkg-${activePackage.slug}-slot-2`}
              label="Advertisement · Below Package FAQ"
            />

            <InternalLinksBlock
              nearbyCitySlugs={getCityBySlug(activePackage.defaultCitySlug).nearbySlugs}
              relatedPackageSlugs={activePackage.relatedSlugs}
              onNavigate={navigate}
            />
          </main>
        )}

        {/* BRANDED STUDIO MODE (STRICTLY ZERO ADS) */}
        {route.type === 'studio' && (
          <StudioPage
            studio={studioProfile}
            state={estimatorState}
            breakdown={breakdown}
            onStateChange={setEstimatorState}
            onSubmitStudioEnquiry={handleSubmitStudioEnquiry}
            onNavigate={navigate}
          />
        )}

        {/* B2B STUDIO OWNER DASHBOARD (STRICTLY ZERO ADS) */}
        {route.type === 'dashboard' && (
          <MuaDashboard
            studio={studioProfile}
            folders={brideFolders}
            onUpdateStudio={handleUpdateStudio}
            onUpdateStatus={handleUpdateFolderStatus}
            onRecordPayment={handleRecordPayment}
            onPrintFolder={handlePrintFolder}
            onNavigate={navigate}
          />
        )}

        {/* LEGAL & CONTACT PAGES */}
        {route.type === 'legal' && (
          <LegalPage page={route.page} onNavigate={navigate} />
        )}

        {/* 404 FALLBACK */}
        {route.type === 'not_found' && (
          <main className="mx-auto max-w-2xl px-4 py-16 text-center sm:px-6">
            <div className="rounded-lg border border-[#E8E4DE] bg-white p-8">
              <h1 className="font-editorial text-3xl font-semibold text-[#1C1C1C]">
                Page Not Found
              </h1>
              <p className="mt-2 text-sm text-[#5E5A55]">
                That bridal rate page or studio link doesn&apos;t exist. Return to the main SaajQuote estimator or open the sample studio.
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={() => navigate('/')}
                  className="min-h-[42px] rounded-md bg-[#6E2235] px-5 py-2 text-xs font-semibold text-white"
                >
                  Open Estimator
                </button>
                <button
                  type="button"
                  onClick={() => navigate(`/studio/${studioProfile.slug}`)}
                  className="min-h-[42px] rounded-md border border-[#E8E4DE] px-5 py-2 text-xs font-semibold text-[#1C1C1C]"
                >
                  View Studio Demo
                </button>
              </div>
            </div>
          </main>
        )}
      </div>

      {/* Print-Only Quotation / Receipt Sheet */}
      {printFolder ? (
        <PrintQuoteSheet mode="folder" studio={studioProfile} folder={printFolder} />
      ) : (
        <PrintQuoteSheet
          mode="estimator"
          studio={isStudioMode ? studioProfile : undefined}
          cityLabel={isStudioMode ? studioProfile.cityName : `${activeCity.name} (${activeCity.tier})`}
          estimatorState={estimatorState}
          breakdown={breakdown}
        />
      )}

      {!isDashboardMode && (
        <Footer
          studioSlug={studioProfile.slug}
          isStudioMode={isStudioMode}
          isStudioFreeTierWatermark={isStudioMode && !studioProfile.isProTier}
          onNavigate={navigate}
        />
      )}
    </div>
  );
}
