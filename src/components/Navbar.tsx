import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Compass,
  Crown,
  Home,
  Info,
  Menu,
  Search,
  Terminal,
  X,
} from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import { DEFAULT_DISCORD_INVITE_URL, getSafeHttpUrl } from '../utils/filters';
import { Button3D } from './Button3D';
import { Logo } from './Logo';

const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/discover', label: 'Discover', icon: Compass, end: false },
  { to: '/executor', label: 'Executor', icon: Terminal, end: false },
  { to: '/about-us', label: 'About Us', icon: Info, end: false },
];

export function Navbar() {
  const { siteSettings } = useAppState();
  const premiumDiscordUrl = getSafeHttpUrl(
    siteSettings.premiumDiscordUrl || siteSettings.siteDiscordUrl || import.meta.env.VITE_DISCORD_URL,
    DEFAULT_DISCORD_INVITE_URL
  );
  const [quickQuery, setQuickQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (
        event.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const handleQuickSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = quickQuery.trim();
    navigate(trimmed ? `/discover?q=${encodeURIComponent(trimmed)}` : '/discover');
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#1E263D] bg-[#090C14]">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Left: Brand Logo */}
        <Link
          to="/"
          className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA] rounded-lg"
          aria-label="HaxScripts Home"
        >
          <Logo />
        </Link>

        {/* Center: Solid Dark Pill Navigation */}
        <nav
          aria-label="Primary"
          className="hidden lg:flex items-center gap-1 rounded-full border border-[#25304D] bg-[#131826] p-1"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    isActive
                      ? 'bg-white text-[#090C14] shadow-sm'
                      : 'text-[#94A3B8] hover:bg-[#1A2136] hover:text-white'
                  }`
                }
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Right: Inline Quick Search + 3D Get Premium */}
        <div className="flex items-center gap-2.5 shrink-0">
          <form
            onSubmit={handleQuickSearchSubmit}
            className="hidden md:flex items-center rounded-lg border border-[#2F3B5C] bg-[#1A2136] px-2.5 py-1.5 transition-colors focus-within:border-[#4361EE]"
            role="search"
          >
            <Search className="mr-2 h-3.5 w-3.5 text-[#94A3B8]" aria-hidden="true" />
            <input
              ref={searchInputRef}
              type="search"
              value={quickQuery}
              onChange={(e) => setQuickQuery(e.target.value)}
              placeholder="Search scripts, games..."
              aria-label="Quick search scripts and games"
              className="w-40 bg-transparent text-xs text-white placeholder-[#64748B] focus:outline-none lg:w-48"
            />
            <kbd className="ml-1.5 rounded border border-[#334168] bg-[#131826] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#94A3B8]">
              /
            </kbd>
          </form>

          <Button3D
            variant="primary"
            size="sm"
            href={premiumDiscordUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex"
          >
            <Crown className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Get Premium</span>
          </Button3D>

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileMenuOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#25304D] bg-[#131826] text-white lg:hidden hover:border-[#4361EE]"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-[#1E263D] bg-[#0D111C] px-4 py-4 lg:hidden">
          <form
            onSubmit={handleQuickSearchSubmit}
            className="mb-3 flex items-center rounded-lg border border-[#2F3B5C] bg-[#1A2136] px-3 py-2.5"
            role="search"
          >
            <Search className="mr-2 h-4 w-4 text-[#94A3B8]" aria-hidden="true" />
            <input
              type="search"
              value={quickQuery}
              onChange={(e) => setQuickQuery(e.target.value)}
              placeholder="Search scripts, games..."
              aria-label="Mobile quick search"
              className="w-full bg-transparent text-sm text-white placeholder-[#64748B] focus:outline-none"
            />
          </form>

          <nav aria-label="Mobile navigation" className="grid grid-cols-2 gap-2">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMobileMenuOpen(false)}
                  className={({ isActive }) =>
                    `inline-flex items-center gap-2 rounded-lg border px-3 py-2.5 text-sm font-semibold ${
                      isActive
                        ? 'border-white bg-white text-[#090C14]'
                        : 'border-[#25304D] bg-[#131826] text-[#CBD5E1]'
                    }`
                  }
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>

          <div className="mt-3">
            <Button3D
              variant="primary"
              size="sm"
              className="w-full"
              href={premiumDiscordUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setMobileMenuOpen(false)}
            >
              <Crown className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Get Premium</span>
            </Button3D>
          </div>
        </div>
      )}
    </header>
  );
}
