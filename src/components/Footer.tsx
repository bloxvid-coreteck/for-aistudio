import React from 'react';
import { Link } from 'react-router-dom';
import { useAppState } from '../context/AppStateContext';
import { DEFAULT_DISCORD_INVITE_URL, getSafeHttpUrl } from '../utils/filters';
import { Button3D } from './Button3D';
import { Logo } from './Logo';

function DiscordLogoIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028ZM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418Zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418Z" />
    </svg>
  );
}

function YouTubeLogoIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814ZM9.545 15.568V8.432L15.818 12l-6.273 3.568Z" />
    </svg>
  );
}

export function Footer() {
  const { siteSettings } = useAppState();
  const discordUrl = getSafeHttpUrl(
    siteSettings.siteDiscordUrl || siteSettings.premiumDiscordUrl || import.meta.env.VITE_DISCORD_URL,
    DEFAULT_DISCORD_INVITE_URL
  );
  const youtubeUrl = getSafeHttpUrl(siteSettings.siteYoutubeUrl, 'https://www.youtube.com/@HaxScripts');

  return (
    <footer className="relative z-10 border-t border-[#1E263D] bg-[#0B0F1A]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          {/* Left: Logo + 1-line tagline + Blurple Discord & Red YouTube 3D Buttons */}
          <div>
            <Link to="/" className="inline-block">
              <Logo />
            </Link>
            <p className="mt-2 text-xs text-[#94A3B8] sm:text-sm">
              Verified Roblox scripts, hubs, and compatible executors.
            </p>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <Button3D
                variant="discord"
                size="sm"
                href={discordUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <DiscordLogoIcon />
                <span>Discord Server</span>
              </Button3D>
              <Button3D
                variant="youtube"
                size="sm"
                href={youtubeUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <YouTubeLogoIcon />
                <span>YouTube Channel</span>
              </Button3D>
            </div>
          </div>

          {/* Right: Compact Horizontal Link Groups (No Resources column) */}
          <div className="flex flex-col gap-3 sm:items-end">
            <nav aria-label="Browse links" className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-[#CBD5E1] sm:text-sm">
              <Link to="/discover" className="transition-colors hover:text-[#60A5FA]">
                All Scripts
              </Link>
              <Link to="/executor" className="transition-colors hover:text-[#60A5FA]">
                Executors
              </Link>
              <Link to="/discover?filter=Trending" className="transition-colors hover:text-[#60A5FA]">
                Trending
              </Link>
            </nav>

            <nav aria-label="Legal links" className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#94A3B8]">
              <Link to="/terms" className="transition-colors hover:text-white">
                Terms
              </Link>
              <Link to="/privacy-policy" className="transition-colors hover:text-white">
                Privacy
              </Link>
              <Link to="/dmca" className="transition-colors hover:text-white">
                DMCA
              </Link>
              <Link to="/contact" className="transition-colors hover:text-white">
                Contact
              </Link>
            </nav>
          </div>
        </div>

        <div className="mt-6 flex flex-col items-start justify-between gap-2 border-t border-[#1E263D] pt-4 text-xs text-[#64748B] sm:flex-row sm:items-center">
          <p>© 2026 HaxScripts. All Rights Reserved.</p>
          <p>Checked and updated weekly for safe community execution.</p>
        </div>
      </div>
    </footer>
  );
}
