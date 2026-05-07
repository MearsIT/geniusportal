import { Link, Outlet, useLocation } from "react-router";
import { useState } from "react";

export default function Layout() {
  const { pathname } = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { to: "/", label: "Search" },
    { to: "/favourites", label: "Favourites" },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="sticky top-0 z-50 bg-surface-container/95 backdrop-blur-sm border-b border-outline-variant">
        <div className="max-w-container-max mx-auto px-gutter flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-sm no-underline">
            <span className="material-symbols-outlined text-primary text-headline-md">
              school
            </span>
            <span className="font-headline-md text-headline-md text-on-surface">
              GeniusPortal
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-base">
            {navLinks.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                className={`text-label-sm no-underline px-sm py-xs rounded-full transition-colors ${
                  pathname === link.to
                    ? "bg-secondary-container text-on-secondary-container"
                    : "text-on-surface-variant hover:bg-surface-container-high"
                }`}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <button
            className="md:hidden p-xs text-on-surface-variant"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle menu"
          >
            <span className="material-symbols-outlined">
              {mobileMenuOpen ? "close" : "menu"}
            </span>
          </button>
        </div>

        {mobileMenuOpen && (
          <nav className="md:hidden border-t border-outline-variant bg-surface-container">
            <div className="px-gutter py-sm flex flex-col gap-xs">
              {navLinks.map((link) => (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`text-body-md no-underline px-sm py-xs rounded-lg transition-colors ${
                    pathname === link.to
                      ? "bg-secondary-container text-on-secondary-container"
                      : "text-on-surface-variant hover:bg-surface-container-high"
                  }`}
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </nav>
        )}
      </header>

      <Outlet />

      <footer className="border-t border-outline-variant mt-auto">
        <div className="max-w-container-max mx-auto px-gutter py-md flex flex-col sm:flex-row items-center justify-between gap-xs text-label-sm text-on-surface-variant">
          <span>Data sourced from UCAS. Not affiliated with UCAS.</span>
          <span>Built with React Router + Cloudflare Workers</span>
        </div>
      </footer>
    </div>
  );
}
