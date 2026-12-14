import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  Cpu,
  Download,
  ExternalLink,
  Gamepad2,
  KeyRound,
  Lock,
  LockOpen,
  ThumbsDown,
  ThumbsUp,
} from 'lucide-react';
import { Button3D } from '../components/Button3D';
import { InlineAdBanner } from '../components/ads';
import { Layout } from '../components/Layout';
import { ScriptCard } from '../components/ScriptCard';
import { ScriptThumbnail } from '../components/ScriptThumbnail';
import { UnlockScriptModal } from '../components/UnlockScriptModal';
import { useAppState } from '../context/AppStateContext';
import type { ScriptBadgeType, ScriptVoteType } from '../types/haxscripts';
import { getApprovalStats, getGameSlug } from '../utils/filters';

const BADGE_STYLES: Record<ScriptBadgeType, string> = {
  'NO KEY': 'bg-[#10B981] text-[#052E1E]',
  NEW: 'bg-[#4361EE] text-white',
  TRENDING: 'bg-[#F59E0B] text-[#2B1700]',
  TOP: 'bg-[#6366F1] text-white',
  UPDATED: 'bg-[#0EA5E9] text-[#04243B]',
};

function updateMetaTag(selector: string, content: string) {
  const el = document.querySelector<HTMLMetaElement>(selector);
  if (el) {
    el.content = content;
  }
}

function getDiscoverPathForTag(tag: string): string {
  const normalized = tag.replace(/^#/, '').toLowerCase();
  if (normalized === 'keyless' || normalized === 'no-key') {
    return '/discover?filter=No%20Key';
  }
  if (normalized === 'trending') {
    return '/discover?filter=Trending';
  }
  const query = normalized.replace(/-/g, ' ');
  return `/discover?q=${encodeURIComponent(query)}`;
}

export function ScriptDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const {
    scripts,
    unlockedSlugs,
    userVotes,
    trackGetScriptClick,
    markScriptUnlocked,
    voteScript,
  } = useAppState();
  const [unlockModalOpen, setUnlockModalOpen] = useState(false);
  const [voteLockNotice, setVoteLockNotice] = useState(false);
  const [testedPopoverOpen, setTestedPopoverOpen] = useState(false);
  const testedPopoverRef = useRef<HTMLDivElement | null>(null);

  const script = useMemo(
    () => scripts.find((item) => item.slug === slug),
    [scripts, slug]
  );

  const relatedScripts = useMemo(() => {
    if (!script) return [];
    const sameGame = scripts.filter(
      (item) => item.id !== script.id && item.gameName === script.gameName
    );
    const others = scripts.filter(
      (item) => item.id !== script.id && item.gameName !== script.gameName
    );
    return [...sameGame, ...others].slice(0, 3);
  }, [scripts, script]);

  useEffect(() => {
    setUnlockModalOpen(false);
    setVoteLockNotice(false);
    setTestedPopoverOpen(false);
  }, [slug]);

  useEffect(() => {
    if (!testedPopoverOpen) return;
    const handlePointerDown = (event: MouseEvent) => {
      if (
        testedPopoverRef.current &&
        !testedPopoverRef.current.contains(event.target as Node)
      ) {
        setTestedPopoverOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setTestedPopoverOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [testedPopoverOpen]);

  const isUnlocked = script ? unlockedSlugs.includes(script.slug) : false;

  useEffect(() => {
    if (isUnlocked) {
      setVoteLockNotice(false);
    }
  }, [isUnlocked]);

  useEffect(() => {
    if (!script) {
      document.title = 'Script Not Found | HaxScripts';
      return;
    }
    const pageTitle = `${script.title} | HaxScripts`;
    const metaDesc = `${script.title} for ${script.gameName}. Tested on ${script.testedExecutors.join(', ')}. ${script.description}`;

    document.title = pageTitle;
    updateMetaTag('meta[name="description"]', metaDesc);
    updateMetaTag('meta[property="og:title"]', pageTitle);
    updateMetaTag('meta[property="og:description"]', metaDesc);

    return () => {
      document.title = 'HaxScripts — Verified Roblox Scripts & Executors Directory';
    };
  }, [script]);

  if (!script) {
    return (
      <Layout>
        <div className="mx-auto max-w-3xl px-4 py-24 text-center sm:px-6">
          <h1 className="text-3xl font-extrabold text-white">Script Not Found</h1>
          <p className="mt-3 text-sm text-[#94A3B8]">
            This script release may have been moved or renamed. Browse our verified directory instead.
          </p>
          <div className="mt-6">
            <Button3D variant="primary" size="md" to="/discover">
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Back to Discover</span>
            </Button3D>
          </div>
        </div>
      </Layout>
    );
  }

  const displayAuthorName = script.authorName
    .replace(/\s*-\s*(ADMIN|Partner)$/i, '')
    .trim();

  const { approvalPercent, totalVotes } = getApprovalStats(script.likes, script.dislikes);
  const currentVote = userVotes[script.slug] ?? null;
  const gameSlug = getGameSlug(script.gameName);
  const validExecutors = script.testedExecutors.filter(
    (name) => Boolean(name.trim()) && name.trim().toLowerCase() !== 'untested'
  );
  const isUntested = validExecutors.length === 0;
  const inlineExecutorsLabel = isUntested
    ? 'Untested'
    : validExecutors.slice(0, 2).join(', ');
  const extraExecutorsCount = Math.max(0, validExecutors.length - 2);
  const seoTags =
    script.seoTags && script.seoTags.length > 0
      ? script.seoTags
      : [
          `#${script.gameName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
          script.keyless ? '#keyless' : '#key-system',
          '#verified',
        ];

  const handleScrollToGuide = () => {
    document.getElementById('script-guide')?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleVoteClick = (vote: ScriptVoteType) => {
    if (!isUnlocked) {
      setVoteLockNotice(true);
      return;
    }
    setVoteLockNotice(false);
    voteScript(script.id, script.slug, vote);
  };

  return (
    <Layout>
      <div className="mx-auto max-w-7xl px-4 pt-4 pb-16 sm:px-6 sm:pt-6 sm:pb-20 lg:px-8">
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
          <span className="max-w-[220px] truncate font-semibold text-[#E2E8F0] sm:max-w-md">
            {script.title}
          </span>
        </nav>

        {/* Above-the-Fold Hero Card (Borderless Solid #141A29) */}
        <section className="mt-3 rounded-2xl bg-[#141A29] p-3.5 shadow-[0_12px_28px_rgba(0,0,0,0.48)] sm:mt-4 sm:p-6">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-center lg:gap-6">
            {/* Left Column: 16:9 Thumbnail */}
            <div className="lg:col-span-6">
              <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-[#0B101D]">
                <ScriptThumbnail script={script} />

                {/* Borderless Rounded-Full Date Pill Top-Left */}
                <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 rounded-full bg-[#0B0F19] px-2.5 py-0.5 text-[11px] font-medium text-[#E2E8F0] tabular-nums shadow-sm sm:top-3 sm:left-3">
                  <Clock className="h-3 w-3 text-[#60A5FA]" aria-hidden="true" />
                  <span>{script.timeAgo}</span>
                </span>

                {/* Borderless Rounded-Full Key/Status Pill Top-Right */}
                {!script.keyless ? (
                  <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-[#0B0F19] px-2.5 py-0.5 text-[11px] font-bold text-white shadow-sm sm:top-3 sm:right-3">
                    <KeyRound className="h-3 w-3 text-[#FACC15]" aria-hidden="true" />
                    <span>Key</span>
                  </span>
                ) : (
                  <span
                    className={`absolute top-2.5 right-2.5 inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold tracking-wide shadow-sm sm:top-3 sm:right-3 ${BADGE_STYLES[script.badge]}`}
                  >
                    {script.badge}
                  </span>
                )}

                {/* Seamless Connected #141A29 Bottom-Left Game Tab */}
                <Link
                  to={`/game/${gameSlug}`}
                  className="absolute bottom-0 left-0 z-10 inline-flex max-w-[85%] items-center truncate rounded-tr-xl bg-[#141A29] px-2.5 py-1 text-[11px] font-semibold text-white transition-colors hover:text-[#60A5FA] sm:px-3 sm:py-1.5 sm:text-xs"
                >
                  {script.gameName}
                </Link>
              </div>
            </div>

            {/* Right Column: Title -> Author & Stats -> Get Script CTA -> Compact 2x2 Chips -> Vote Pills -> Guide Jump */}
            <div className="flex flex-col justify-between lg:col-span-6">
              <div>
                <h1 className="text-xl font-extrabold leading-snug tracking-tight text-white sm:text-3xl">
                  {script.title}
                </h1>

                {/* Creator & Stats Row */}
                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2.5 sm:mt-3">
                  <Link
                    to={`/creator/${script.authorSlug}`}
                    className="inline-flex items-center gap-2 text-xs font-semibold text-[#E2E8F0] transition-colors hover:text-[#60A5FA] sm:text-sm"
                  >
                    <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#1C243B] text-[10px] font-bold text-[#60A5FA]">
                      {script.authorRole === 'ADMIN'
                        ? 'HS'
                        : displayAuthorName.slice(0, 2).toUpperCase()}
                    </span>
                    <span>{displayAuthorName}</span>
                    <BadgeCheck className="h-4 w-4 text-[#3B82F6]" aria-hidden="true" />
                  </Link>

                  <div className="flex items-center gap-3.5 text-xs font-semibold text-[#CBD5E1] tabular-nums sm:gap-4 sm:text-sm">
                    <span className="inline-flex items-center gap-1.5">
                      <Download className="h-4 w-4 text-[#60A5FA]" aria-hidden="true" />
                      <span>{script.downloadsLabel}</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <ThumbsUp className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                      <span className="text-white">{approvalPercent}%</span>
                      <span className="text-[#94A3B8]">({totalVotes})</span>
                    </span>
                  </div>
                </div>

                {/* Full-Width Glossy 3D Electric-Blue "Get Script" Button */}
                <div className="mt-3.5 sm:mt-4">
                  <Button3D
                    variant="primary"
                    size="lg"
                    onClick={() => {
                      trackGetScriptClick(script.id, script.slug);
                      setUnlockModalOpen(true);
                    }}
                    className="w-full"
                  >
                    <LockOpen className="h-4 w-4" aria-hidden="true" />
                    <span>Get Script</span>
                  </Button3D>
                </div>

                {/* Compact 2x2 Solid #1C243B Metadata Chips */}
                <div className="mt-3.5 grid grid-cols-2 gap-2 sm:mt-4 sm:gap-2.5">
                  <Link
                    to={`/game/${gameSlug}`}
                    className="group/chip block rounded-xl bg-[#1C243B] px-3 py-2 text-xs transition-colors hover:bg-[#253152] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA]"
                  >
                    <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#94A3B8]">
                      <Gamepad2 className="h-3.5 w-3.5 text-[#60A5FA]" aria-hidden="true" />
                      <span>Game</span>
                    </div>
                    <p className="mt-0.5 truncate text-xs font-bold text-white transition-colors group-hover/chip:text-[#93C5FD]">
                      {script.gameName}
                    </p>
                  </Link>

                  <div className="rounded-xl bg-[#1C243B] px-3 py-2 text-xs">
                    <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#94A3B8]">
                      <KeyRound
                        className={`h-3.5 w-3.5 ${script.keyless ? 'text-[#10B981]' : 'text-[#FACC15]'}`}
                        aria-hidden="true"
                      />
                      <span>Key System</span>
                    </div>
                    <p className="mt-0.5 truncate text-xs font-bold text-white">
                      {script.keyless ? 'No Key (Keyless)' : 'Key Required'}
                    </p>
                  </div>

                  <div ref={testedPopoverRef} className="relative rounded-xl bg-[#1C243B] px-3 py-2 text-xs">
                    <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#94A3B8]">
                      <Cpu className="h-3.5 w-3.5 text-[#60A5FA]" aria-hidden="true" />
                      <span>Tested On</span>
                    </div>
                    <div className="mt-0.5 flex items-center gap-1.5">
                      <p className="truncate text-xs font-bold text-white">
                        {inlineExecutorsLabel}
                      </p>
                      {extraExecutorsCount > 0 && (
                        <button
                          type="button"
                          onClick={() => setTestedPopoverOpen((prev) => !prev)}
                          aria-expanded={testedPopoverOpen}
                          aria-label={`Show all ${validExecutors.length} tested executors`}
                          className="shrink-0 rounded-full bg-[#2A3759] px-1.5 py-0.5 text-[10px] font-extrabold text-[#93C5FD] transition-colors hover:bg-[#4361EE] hover:text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA]"
                        >
                          +{extraExecutorsCount}
                        </button>
                      )}
                    </div>

                    {testedPopoverOpen && extraExecutorsCount > 0 && (
                      <div
                        role="dialog"
                        aria-label="Tested executors"
                        className="absolute top-full left-0 z-30 mt-2 w-60 rounded-xl bg-[#1B2338] p-3 shadow-2xl"
                      >
                        <div className="mb-2 flex items-center justify-between text-[11px] font-bold text-[#94A3B8]">
                          <span>All Tested Executors</span>
                          <span className="text-[#60A5FA] tabular-nums">{validExecutors.length}</span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {validExecutors.map((execName) => (
                            <Link
                              key={execName}
                              to="/executor"
                              onClick={() => setTestedPopoverOpen(false)}
                              className="inline-flex items-center gap-1 rounded-full bg-[#141A29] px-2.5 py-1 text-[11px] font-semibold text-[#E2E8F0] transition-colors hover:bg-[#4361EE] hover:text-white"
                            >
                              <span>{execName}</span>
                              <ExternalLink className="h-2.5 w-2.5 opacity-75" aria-hidden="true" />
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="rounded-xl bg-[#1C243B] px-3 py-2 text-xs">
                    <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#94A3B8]">
                      <Calendar className="h-3.5 w-3.5 text-[#60A5FA]" aria-hidden="true" />
                      <span>Updated Date</span>
                    </div>
                    <p className="mt-0.5 truncate text-xs font-bold text-white tabular-nums">
                      {script.timeAgo}
                    </p>
                  </div>
                </div>

                {/* Interactive Working / Broken Vote Pills + Features & How to Run Jump Link */}
                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleVoteClick('like')}
                      aria-pressed={currentVote === 'like'}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA] ${
                        currentVote === 'like'
                          ? 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/50'
                          : 'bg-[#1C243B] text-[#E2E8F0] hover:bg-[#253152]'
                      }`}
                    >
                      <ThumbsUp
                        className={`h-3.5 w-3.5 ${
                          currentVote === 'like' ? 'text-emerald-300' : 'text-emerald-400'
                        }`}
                        aria-hidden="true"
                      />
                      <span>Working</span>
                      <span className="text-[#94A3B8]">({script.likes})</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleVoteClick('dislike')}
                      aria-pressed={currentVote === 'dislike'}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA] ${
                        currentVote === 'dislike'
                          ? 'bg-rose-500/20 text-rose-300 ring-1 ring-rose-400/50'
                          : 'bg-[#1C243B] text-[#E2E8F0] hover:bg-[#253152]'
                      }`}
                    >
                      <ThumbsDown
                        className={`h-3.5 w-3.5 ${
                          currentVote === 'dislike' ? 'text-rose-300' : 'text-rose-400'
                        }`}
                        aria-hidden="true"
                      />
                      <span>Broken</span>
                      <span className="text-[#94A3B8]">({script.dislikes})</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={handleScrollToGuide}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#1C243B]/75 px-3 py-1.5 text-xs font-semibold text-[#93C5FD] transition-colors hover:bg-[#1C243B] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA]"
                  >
                    <span>Features &amp; How to Run</span>
                    <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>

                {/* Inline Notice if Visitor Has Not Unlocked Yet */}
                {voteLockNotice && !isUnlocked && (
                  <p
                    role="status"
                    className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg bg-[#1C243B] px-3 py-1.5 text-xs font-semibold text-amber-300"
                  >
                    <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Unlock &amp; test this script first to vote.</span>
                  </p>
                )}
              </div>
            </div>
          </div>
        </section>

        <InlineAdBanner slotId="script-inline" className="mt-5 sm:mt-6" />

        {/* Below the Fold: 2-Column Solid Borderless #141A29 Cards */}
        <section
          id="script-guide"
          className="mt-5 grid scroll-mt-20 grid-cols-1 gap-4 sm:mt-6 sm:gap-6 lg:grid-cols-12"
        >
          {/* Left Card: Key Features & Guide */}
          <div className="rounded-2xl bg-[#141A29] p-4 shadow-[0_12px_28px_rgba(0,0,0,0.48)] sm:p-5 lg:col-span-7">
            <h2 className="text-base font-extrabold tracking-tight text-white sm:text-lg">
              Key Features &amp; Guide
            </h2>

            <ul className="mt-3 grid grid-cols-1 gap-2 sm:mt-4 sm:grid-cols-2 sm:gap-2.5">
              {script.features.map((feature) => (
                <li
                  key={feature}
                  className="flex items-start gap-2.5 rounded-xl bg-[#1C243B] px-3 py-2 text-xs font-semibold text-[#E2E8F0] sm:text-sm"
                >
                  <CheckCircle2
                    className="mt-0.5 h-4 w-4 shrink-0 text-[#60A5FA]"
                    aria-hidden="true"
                  />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>

            <p className="mt-4 text-xs leading-relaxed text-[#94A3B8] sm:text-sm">
              {script.description} Verified by the HaxScripts community and tested on{' '}
              {script.testedExecutors.join(', ')} for reliable execution in {script.gameName} without
              unnecessary memory spikes.
            </p>

            {/* Clickable Solid #1C243B SEO Topic Tag Pills */}
            <div className="mt-4 flex flex-wrap gap-2">
              {seoTags.map((tag) => (
                <Link
                  key={tag}
                  to={getDiscoverPathForTag(tag)}
                  className="rounded-full bg-[#1C243B] px-3 py-1 text-xs font-semibold text-[#93C5FD] transition-colors hover:bg-[#263252] hover:text-white"
                >
                  {tag}
                </Link>
              ))}
            </div>
          </div>

          {/* Right Card: How to Run (1 -> 2 -> 3) */}
          <div className="rounded-2xl bg-[#141A29] p-4 shadow-[0_12px_28px_rgba(0,0,0,0.48)] sm:p-5 lg:col-span-5">
            <h2 className="text-base font-extrabold tracking-tight text-white sm:text-lg">
              How to Run
            </h2>
            <p className="mt-1 text-xs text-[#94A3B8]">
              Follow these 3 quick steps to load this script safely.
            </p>

            <ol className="mt-3 space-y-2.5 sm:mt-4">
              <li className="flex items-start gap-3 rounded-xl bg-[#1C243B] p-3">
                <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#4361EE] text-xs font-extrabold text-white">
                  1
                </span>
                <div>
                  <h3 className="text-xs font-bold text-white sm:text-sm">Unlock &amp; Copy Script</h3>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#94A3B8]">
                    Click <span className="font-semibold text-white">Get Script</span> above to
                    reveal and copy the verified Lua loadstring.
                  </p>
                </div>
              </li>

              <li className="flex items-start gap-3 rounded-xl bg-[#1C243B] p-3">
                <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#4361EE] text-xs font-extrabold text-white">
                  2
                </span>
                <div>
                  <h3 className="text-xs font-bold text-white sm:text-sm">Open Solara or Delta</h3>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#94A3B8]">
                    Launch {script.gameName} and attach a verified executor from our{' '}
                    <Link to="/executor" className="font-semibold text-[#60A5FA] hover:underline">
                      Executor Directory
                    </Link>
                    .
                  </p>
                </div>
              </li>

              <li className="flex items-start gap-3 rounded-xl bg-[#1C243B] p-3">
                <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#10B981] text-xs font-extrabold text-[#042318]">
                  3
                </span>
                <div>
                  <h3 className="text-xs font-bold text-white sm:text-sm">Inject &amp; Execute</h3>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#94A3B8]">
                    Paste the Lua code into your executor editor and press Execute to open the hub
                    menu.
                  </p>
                </div>
              </li>
            </ol>
          </div>
        </section>

        {/* Related Scripts (3-Column Grid) */}
        <section className="mt-12">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-xl font-extrabold tracking-tight text-white">Related Scripts</h2>
            <Link
              to="/discover"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#60A5FA] transition-colors hover:text-[#93C5FD]"
            >
              <span>Browse all</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {relatedScripts.map((item, idx) => (
              <ScriptCard key={item.id} script={item} index={idx} />
            ))}
          </div>
        </section>
      </div>

      {/* Interactive 3-Step Unlock Modal */}
      <UnlockScriptModal
        isOpen={unlockModalOpen}
        script={script}
        onClose={() => setUnlockModalOpen(false)}
        onMarkUnlocked={markScriptUnlocked}
      />
    </Layout>
  );
}
