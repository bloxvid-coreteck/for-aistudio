import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  BadgeCheck,
  Check,
  ChevronRight,
  ExternalLink,
  Flame,
  Gamepad2,
  KeyRound,
  Layers,
  Search,
  Share2,
} from 'lucide-react';
import { Button3D } from '../components/Button3D';
import { Layout } from '../components/Layout';
import { ScriptCard } from '../components/ScriptCard';
import { ScriptThumbnail } from '../components/ScriptThumbnail';
import { useAppState } from '../context/AppStateContext';
import type { ScriptFilterTab } from '../types/haxscripts';
import {
  filterAndSearchScripts,
  getGameRobloxUrl,
  getGameScriptsSummary,
} from '../utils/filters';

const GAME_FILTER_TABS: {
  id: ScriptFilterTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  inactiveIconColor: string;
  activeIconColor: string;
}[] = [
  {
    id: 'All',
    label: 'All',
    icon: Layers,
    inactiveIconColor: 'text-[#60A5FA]',
    activeIconColor: 'text-white',
  },
  {
    id: 'No Key',
    label: 'No Key',
    icon: KeyRound,
    inactiveIconColor: 'text-[#FACC15]',
    activeIconColor: 'text-[#FACC15]',
  },
  {
    id: 'Verified',
    label: 'Verified',
    icon: BadgeCheck,
    inactiveIconColor: 'text-[#34D399]',
    activeIconColor: 'text-[#34D399]',
  },
  {
    id: 'Trending',
    label: 'Trending',
    icon: Flame,
    inactiveIconColor: 'text-[#FB923C]',
    activeIconColor: 'text-[#FB923C]',
  },
];

function updateMetaTag(selector: string, content: string) {
  const el = document.querySelector<HTMLMetaElement>(selector);
  if (el) {
    el.content = content;
  }
}

export function GamePage() {
  const { gameSlug = '' } = useParams<{ gameSlug: string }>();
  const { scripts } = useAppState();

  const [activeFilter, setActiveFilter] = useState<ScriptFilterTab>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedShare, setCopiedShare] = useState(false);

  const summary = useMemo(
    () => getGameScriptsSummary(scripts, gameSlug),
    [scripts, gameSlug]
  );

  useEffect(() => {
    setActiveFilter('All');
    setSearchQuery('');
    setCopiedShare(false);
  }, [gameSlug]);

  useEffect(() => {
    if (!summary) {
      document.title = 'Game Not Found | HaxScripts';
      return;
    }
    const pageTitle = `${summary.gameName} Scripts | HaxScripts`;
    const metaDesc = `${summary.totalScripts} free ${summary.gameName} scripts (${summary.keylessCount} keyless) tested for Solara and Delta on HaxScripts.`;

    document.title = pageTitle;
    updateMetaTag('meta[name="description"]', metaDesc);
    updateMetaTag('meta[property="og:title"]', pageTitle);
    updateMetaTag('meta[property="og:description"]', metaDesc);

    return () => {
      document.title = 'HaxScripts — Verified Roblox Scripts & Executors Directory';
    };
  }, [summary]);

  const filteredGameScripts = useMemo(() => {
    if (!summary) return [];
    return filterAndSearchScripts(summary.scripts, activeFilter, searchQuery);
  }, [summary, activeFilter, searchQuery]);

  const handleShare = () => {
    setCopiedShare(true);
    window.setTimeout(() => setCopiedShare(false), 2200);
    try {
      void navigator.clipboard?.writeText(window.location.href)?.catch(() => {});
    } catch {
      // Ignore clipboard errors in headless/restricted browsers
    }
  };

  if (!summary) {
    return (
      <Layout>
        <div className="mx-auto max-w-3xl px-4 py-24 text-center sm:px-6">
          <div className="rounded-2xl bg-[#141A29] p-8 shadow-[0_12px_28px_rgba(0,0,0,0.48)]">
            <h1 className="text-3xl font-extrabold text-white">Game Not Found</h1>
            <p className="mt-3 text-sm text-[#94A3B8]">
              We could not find any active scripts for this Roblox experience yet. Explore all
              verified games in our directory.
            </p>
            <div className="mt-6">
              <Button3D variant="primary" size="md" to="/discover">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>Browse Discover</span>
              </Button3D>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  const robloxUrl = getGameRobloxUrl(summary.gameName);

  return (
    <Layout>
      <div className="mx-auto max-w-7xl px-4 pt-5 pb-20 sm:px-6 sm:pt-7 lg:px-8">
        {/* Breadcrumbs */}
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-2 text-xs text-[#94A3B8]"
        >
          <Link to="/" className="transition-colors hover:text-white">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-[#475569]" aria-hidden="true" />
          <Link to="/discover" className="transition-colors hover:text-white">
            Discover
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-[#475569]" aria-hidden="true" />
          <span className="font-semibold text-[#E2E8F0]">{summary.gameName}</span>
        </nav>

        {/* Centered Hero Banner (Borderless Solid #141A29 + Dimmed Backdrop) */}
        <section className="relative mt-4 overflow-hidden rounded-2xl bg-[#141A29] px-5 py-9 text-center shadow-[0_12px_28px_rgba(0,0,0,0.48)] sm:px-8 sm:py-12">
          {summary.heroScript && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 overflow-hidden"
            >
              <div className="h-full w-full scale-105 opacity-20 blur-[3px]">
                <ScriptThumbnail script={summary.heroScript} />
              </div>
              <div className="absolute inset-0 bg-gradient-to-b from-[#090C14]/75 via-[#141A29]/85 to-[#141A29]" />
            </div>
          )}

          <div className="relative z-10 mx-auto flex max-w-2xl flex-col items-center">
            {/* Centered Square Rounded Game Icon */}
            <div className="h-20 w-20 overflow-hidden rounded-2xl bg-[#0B101D] shadow-[0_14px_34px_rgba(0,0,0,0.65)] sm:h-24 sm:w-24">
              {summary.heroScript ? (
                <ScriptThumbnail script={summary.heroScript} />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-[#1B2338]">
                  <Gamepad2 className="h-9 w-9 text-[#60A5FA]" aria-hidden="true" />
                </div>
              )}
            </div>

            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              {summary.gameName} Scripts
            </h1>

            <p className="mt-2 text-sm font-medium text-[#CBD5E1] sm:text-base">
              {summary.totalScripts} free {summary.gameName}{' '}
              {summary.totalScripts === 1 ? 'script' : 'scripts'}, {summary.keylessCount} keyless
            </p>

            {/* Primary Actions: Play on Roblox + Share */}
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <Button3D
                variant="primary"
                size="md"
                href={robloxUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Gamepad2 className="h-4 w-4" aria-hidden="true" />
                <span>Play on Roblox</span>
                <ExternalLink className="h-3.5 w-3.5 opacity-85" aria-hidden="true" />
              </Button3D>

              <button
                type="button"
                onClick={handleShare}
                className="inline-flex items-center gap-2 rounded-xl bg-[#1B2338] px-4 py-2.5 text-sm font-bold text-[#E2E8F0] shadow-[0_4px_0_#0D111C] transition-all hover:bg-[#242F4D] hover:text-white active:translate-y-[1px] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA]"
              >
                {copiedShare ? (
                  <>
                    <Check className="h-4 w-4 text-[#34D399]" aria-hidden="true" />
                    <span className="text-[#34D399]">Copied!</span>
                  </>
                ) : (
                  <>
                    <Share2 className="h-4 w-4 text-[#60A5FA]" aria-hidden="true" />
                    <span>Share</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </section>

        {/* Borderless Inline Stats & SEO Summary */}
        <section className="mt-6 rounded-2xl bg-[#141A29] px-5 py-4 shadow-[0_12px_28px_rgba(0,0,0,0.48)] sm:px-6 sm:py-5">
          <p className="text-xs font-bold tracking-wide text-[#93C5FD] tabular-nums sm:text-sm">
            {summary.totalScripts} {summary.totalScripts === 1 ? 'Script' : 'Scripts'}{' '}
            <span aria-hidden="true">·</span> {summary.totalInstallsLabel} Total Installs{' '}
            <span aria-hidden="true">·</span> {summary.keylessCount} Keyless
          </p>
          <p className="mt-2 text-xs leading-relaxed text-[#94A3B8] sm:text-sm">
            Explore verified Lua scripts and hubs built for {summary.gameName}. Every release is
            tested across Solara, Delta, and popular Roblox executors, clearly labeled by key
            system status and community working votes.
          </p>
        </section>

        {/* Colored Filter Pills + Game-Scoped Search Bar */}
        <div className="mt-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div
            role="tablist"
            aria-label={`Filter ${summary.gameName} scripts`}
            className="flex flex-nowrap items-center gap-2 overflow-x-auto no-scrollbar pb-1"
          >
            {GAME_FILTER_TABS.map((tab) => {
              const Icon = tab.icon;
              const selected = activeFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveFilter(tab.id)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                    selected
                      ? 'bg-gradient-to-b from-[#5B7BFF] to-[#3651D4] text-white shadow-[0_3px_0_#1C2E85,0_8px_18px_rgba(67,97,238,0.4)]'
                      : 'bg-[#1D253E] text-[#CBD5E1] shadow-[0_3px_0_#0E1322] hover:bg-[#242E4D] hover:text-white active:translate-y-[1px]'
                  }`}
                >
                  <Icon
                    className={`h-3.5 w-3.5 shrink-0 ${
                      selected ? tab.activeIconColor : tab.inactiveIconColor
                    }`}
                    aria-hidden="true"
                  />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center rounded-xl bg-[#141A29] px-3.5 py-2 shadow-[0_10px_24px_rgba(0,0,0,0.45)] lg:w-80">
            <Search className="mr-2 h-4 w-4 shrink-0 text-[#60A5FA]" aria-hidden="true" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search ${summary.gameName} scripts...`}
              aria-label={`Search ${summary.gameName} scripts`}
              className="w-full bg-transparent text-xs text-white placeholder-[#64748B] focus:outline-none sm:text-sm"
            />
          </div>
        </div>

        {/* Scripts Grid */}
        {filteredGameScripts.length > 0 ? (
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {filteredGameScripts.map((script, idx) => (
              <ScriptCard key={script.id} script={script} index={idx} />
            ))}
          </div>
        ) : (
          <div className="mt-8 rounded-2xl bg-[#141A29] px-6 py-12 text-center shadow-[0_12px_28px_rgba(0,0,0,0.48)]">
            <p className="text-base font-bold text-white">
              No {summary.gameName} scripts matched this filter
            </p>
            <p className="mt-1.5 text-sm text-[#94A3B8]">
              Try switching back to All or clearing your search text.
            </p>
            <div className="mt-5">
              <Button3D
                variant="primary"
                size="sm"
                onClick={() => {
                  setActiveFilter('All');
                  setSearchQuery('');
                }}
              >
                Reset Game Filters
              </Button3D>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
