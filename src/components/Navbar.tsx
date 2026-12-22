import { useState } from 'react';
import { Menu, X } from 'lucide-react';

interface NavbarProps {
  currentPath: string;
  studioSlug: string;
  onNavigate: (path: string) => void;
}

export function Navbar({ currentPath, studioSlug, onNavigate }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { label: 'Estimator', path: '/' },
    { label: 'City Rates', path: '/#city-rates' },
    { label: 'Studio Demo', path: `/studio/${studioSlug}` },
    { label: 'For MUAs (Dashboard)', path: '/dashboard' },
  ];

  const handleLinkClick = (e: React.MouseEvent, path: string) => {
    e.preventDefault();
    setMobileOpen(false);
    if (path === '/#city-rates') {
      if (currentPath !== '/') {
        onNavigate('/');
        setTimeout(() => {
          document.getElementById('city-rates')?.scrollIntoView({ behavior: 'smooth' });
        }, 80);
      } else {
        document.getElementById('city-rates')?.scrollIntoView({ behavior: 'smooth' });
      }
      return;
    }
    onNavigate(path);
  };

  return (
    <header className="no-print sticky top-0 z-40 px-3 pt-2.5 sm:px-6 sm:pt-3">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 rounded-2xl border border-[#E8E4DE] bg-white/95 px-4 py-2.5 shadow-[0_4px_20px_-6px_rgba(28,28,28,0.08)] backdrop-blur-md sm:px-6 lg:gap-8">
        <a
          href="/"
          onClick={(e) => handleLinkClick(e, '/')}
          className="group flex min-w-0 flex-col shrink"
        >
          <span className="font-editorial text-base font-semibold leading-snug tracking-tight text-[#1C1C1C] sm:text-lg sm:whitespace-nowrap lg:text-xl">
            Bridal package price estimator India
          </span>
          <span className="text-[11px] leading-tight text-[#5E5A55] whitespace-nowrap">
            Bridal &amp; Salon Package Estimator
          </span>
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center md:gap-4 lg:gap-7 md:text-xs lg:text-sm font-medium shrink-0"
        >
          {navItems.map((item) => {
            const isActive =
              item.path === '/'
                ? currentPath === '/'
                : item.path !== '/#city-rates' && currentPath.startsWith(item.path.split('#')[0]);
            const isDashboard = item.path === '/dashboard';

            return (
              <a
                key={item.label}
                href={item.path}
                onClick={(e) => handleLinkClick(e, item.path)}
                className={`whitespace-nowrap shrink-0 transition-colors duration-150 ${
                  isDashboard
                    ? `rounded-full px-4 py-2 text-xs font-semibold ${
                        isActive
                          ? 'bg-[#6E2235] text-white'
                          : 'border border-[#6E2235]/30 text-[#6E2235] hover:bg-[#6E2235] hover:text-white'
                      }`
                    : isActive
                      ? 'text-[#6E2235] underline decoration-[#6E2235]/50 underline-offset-4'
                      : 'text-[#5E5A55] hover:text-[#1C1C1C] hover:underline underline-offset-4'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        <button
          type="button"
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileOpen}
          onClick={() => setMobileOpen((prev) => !prev)}
          className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#E8E4DE] bg-white text-[#1C1C1C] md:hidden"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="mx-auto mt-2 max-w-6xl rounded-2xl border border-[#E8E4DE] bg-white px-4 py-3 shadow-[0_8px_24px_-8px_rgba(28,28,28,0.1)] md:hidden"
        >
          <div className="flex flex-col gap-1">
            {navItems.map((item) => (
              <a
                key={item.label}
                href={item.path}
                onClick={(e) => handleLinkClick(e, item.path)}
                className="flex min-h-[44px] items-center rounded-xl px-3 text-sm font-medium text-[#1C1C1C] hover:bg-[#FAF8F5]"
              >
                {item.label}
              </a>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
