interface FooterProps {
  studioSlug: string;
  isStudioFreeTierWatermark?: boolean;
  isStudioMode?: boolean;
  onNavigate: (path: string) => void;
}

export function Footer({
  studioSlug,
  isStudioFreeTierWatermark = false,
  isStudioMode = false,
  onNavigate,
}: FooterProps) {
  const handleLink = (e: React.MouseEvent, path: string) => {
    e.preventDefault();
    onNavigate(path);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (isStudioMode) {
    return (
      <footer className="no-print border-t border-[#E8E4DE] bg-[#FAF8F5] py-8">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-4 px-4 text-center sm:flex-row sm:px-6 sm:text-left">
          <p className="text-xs text-[#5E5A55]">
            Estimates are indicative for initial consultation. Final slot confirmation is issued directly by the studio.
          </p>
          {isStudioFreeTierWatermark && (
            <a
              href="/dashboard"
              onClick={(e) => handleLink(e, '/dashboard')}
              className="whitespace-nowrap shrink-0 text-xs font-medium text-[#6E2235] hover:underline underline-offset-4"
            >
              Powered by SaajQuote — Create your studio link
            </a>
          )}
        </div>
      </footer>
    );
  }

  return (
    <footer className="no-print border-t border-[#E8E4DE] bg-white">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <a
              href="/"
              onClick={(e) => handleLink(e, '/')}
              className="font-editorial text-xl font-semibold text-[#1C1C1C]"
            >
              SaajQuote
            </a>
            <p className="mt-1 text-xs font-medium text-[#5E5A55]">
              Bridal &amp; Salon Package Estimator
            </p>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-[#5E5A55]">
              Transparent Indian bridal pricing, bulk guest floors, and prep schedules for brides and studios.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold tracking-wide text-[#1C1C1C]">
              Explore
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-[#5E5A55]">
              <li>
                <a href="/" onClick={(e) => handleLink(e, '/')} className="hover:text-[#6E2235]">
                  Package Estimator
                </a>
              </li>
              <li>
                <a
                  href="/bridal-makeup-cost/kolkata"
                  onClick={(e) => handleLink(e, '/bridal-makeup-cost/kolkata')}
                  className="hover:text-[#6E2235]"
                >
                  Kolkata Bridal Rates
                </a>
              </li>
              <li>
                <a
                  href="/bridal-makeup-cost/mumbai"
                  onClick={(e) => handleLink(e, '/bridal-makeup-cost/mumbai')}
                  className="hover:text-[#6E2235]"
                >
                  Mumbai Bridal Rates
                </a>
              </li>
              <li>
                <a
                  href={`/studio/${studioSlug}`}
                  onClick={(e) => handleLink(e, `/studio/${studioSlug}`)}
                  className="hover:text-[#6E2235]"
                >
                  Studio Demo Link
                </a>
              </li>
              <li>
                <a
                  href="/dashboard"
                  onClick={(e) => handleLink(e, '/dashboard')}
                  className="hover:text-[#6E2235]"
                >
                  For MUAs (Dashboard)
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold tracking-wide text-[#1C1C1C]">
              Transparency &amp; Legal
            </h3>
            <ul className="mt-3 space-y-2 text-sm text-[#5E5A55]">
              <li>
                <a href="/about" onClick={(e) => handleLink(e, '/about')} className="hover:text-[#6E2235]">
                  About &amp; Methodology
                </a>
              </li>
              <li>
                <a href="/privacy" onClick={(e) => handleLink(e, '/privacy')} className="hover:text-[#6E2235]">
                  Privacy Policy
                </a>
              </li>
              <li>
                <a href="/disclaimer" onClick={(e) => handleLink(e, '/disclaimer')} className="hover:text-[#6E2235]">
                  Pricing Disclaimer
                </a>
              </li>
              <li>
                <a href="/contact" onClick={(e) => handleLink(e, '/contact')} className="hover:text-[#6E2235]">
                  Contact
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-[#E8E4DE] pt-6 text-xs text-[#5E5A55] sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} SaajQuote · Bridal &amp; Salon Package Estimator</p>
          <p>Built for Indian weddings &amp; independent beauty studios.</p>
        </div>
      </div>
    </footer>
  );
}
