import React, { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  Award,
  BadgeCheck,
  Calendar,
  Check,
  Download,
  FileCode2,
  Search,
  ShieldCheck,
  UserPlus,
  Users,
} from 'lucide-react';
import { Button3D } from '../components/Button3D';
import { Layout } from '../components/Layout';
import { ScriptCard } from '../components/ScriptCard';
import { useAppState } from '../context/AppStateContext';
import { CREATORS } from '../data/mockData';

function YouTubeBrandIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  );
}

function DiscordBrandIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z" />
    </svg>
  );
}

function XBrandIcon({ className = 'h-4 w-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

export function CreatorProfilePage() {
  const { slug = 'vyntrix' } = useParams<{ slug: string }>();
  const { scripts, creators, followedCreators, toggleFollowCreator } = useAppState();
  const [activeTab, setActiveTab] = useState<'scripts' | 'about'>('scripts');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'popular' | 'newest'>('popular');

  const normalizedSlug = slug.toLowerCase();
  const creator = creators[normalizedSlug] || CREATORS[normalizedSlug] || creators.vyntrix || CREATORS.vyntrix;
  const isFollowing = followedCreators.includes(creator.slug);
  const baseFollowers =
    creator.followersCount ?? (creator.slug === 'vyntrix' ? 99 : 64);
  const followerCount = baseFollowers + (isFollowing ? 1 : 0);

  useEffect(() => {
    setActiveTab('scripts');
    setSearchQuery('');
  }, [creator.slug]);

  const totalCreatorScriptsCount = useMemo(
    () => scripts.filter((s) => s.authorSlug === creator.slug).length,
    [scripts, creator.slug]
  );

  const creatorScripts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = scripts.filter((s) => {
      if (s.authorSlug !== creator.slug) return false;
      if (!q) return true;
      return `${s.title} ${s.gameName}`.toLowerCase().includes(q);
    });

    if (sortBy === 'popular') {
      return [...list].sort((a, b) => b.downloadsCount - a.downloadsCount);
    }
    return [...list].sort((a, b) => b.createdAtEpoch - a.createdAtEpoch);
  }, [scripts, creator.slug, searchQuery, sortBy]);

  return (
    <Layout>
      <div className="mx-auto max-w-7xl px-4 pt-6 pb-20 sm:px-6 lg:px-8">
        {/* Cyber-Blue Partner Banner (Keep existing banner design) */}
        <div className="relative h-44 overflow-hidden rounded-2xl border border-[#25304D] bg-[#0E162B] sm:h-52">
          {creator.bannerUrl ? (
            <img
              src={creator.bannerUrl}
              alt={`${creator.name} banner`}
              referrerPolicy="no-referrer"
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : (
            <>
              <div
                className="absolute inset-0"
                style={{
                  background:
                    'linear-gradient(125deg, #0D1630 0%, #19316B 48%, #0E1834 100%)',
                }}
              />
              <div
                className="absolute inset-0 opacity-30"
                style={{
                  backgroundImage:
                    'linear-gradient(135deg, rgba(96,165,250,0.35) 1px, transparent 1px), linear-gradient(to right, rgba(59,130,246,0.18) 1px, transparent 1px)',
                  backgroundSize: '48px 48px',
                }}
              />
            </>
          )}
          <div className="relative flex h-full items-center justify-center px-6 text-center">
            <h1 className="text-3xl font-extrabold tracking-tight text-[#93C5FD] sm:text-5xl drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)]">
              {creator.name} <span className="text-[#3B82F6]">·</span> Partner
            </h1>
          </div>
        </div>

        {/* Profile Header: Avatar Row + Follow Creator CTA on Right */}
        <div className="relative -mt-12 px-2 sm:px-6">
          <div className="flex items-end justify-between gap-4">
            {/* Avatar Ring (Keep intact) */}
            <div
              className={`h-24 w-24 shrink-0 overflow-hidden rounded-full border-4 border-[#090C14] bg-[#131826] ring-2 sm:h-28 sm:w-28 ${
                creator.avatarFrame === 'Partner Gold'
                  ? 'ring-[#FACC15] shadow-[0_0_28px_rgba(250,204,21,0.45)]'
                  : creator.avatarFrame === 'Emerald'
                  ? 'ring-[#10B981] shadow-[0_0_28px_rgba(16,185,129,0.45)]'
                  : 'ring-[#4361EE] shadow-[0_0_28px_rgba(59,130,246,0.45)]'
              }`}
            >
              {creator.avatarUrl ? (
                <img
                  src={creator.avatarUrl}
                  alt={creator.name}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center bg-[#1A2444] font-mono text-2xl font-extrabold text-[#60A5FA]">
                  {creator.initials}
                </div>
              )}
            </div>

            {/* Header Action: Follow Creator ONLY */}
            <div className="pb-1">
              <Button3D
                variant={isFollowing ? 'emerald' : 'primary'}
                size="md"
                onClick={() => toggleFollowCreator(creator.slug)}
              >
                {isFollowing ? (
                  <>
                    <Check className="h-4 w-4" aria-hidden="true" />
                    <span>Following</span>
                  </>
                ) : (
                  <>
                    <UserPlus className="h-4 w-4" aria-hidden="true" />
                    <span>Follow Creator</span>
                  </>
                )}
              </Button3D>
            </div>
          </div>

          {/* Name, Badges, 1-2 Line Bio & Borderless Inline Stats Positioned Cleanly Below Avatar */}
          <div className="mt-4">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-2xl font-extrabold tracking-tight text-white">
                {creator.name}
              </h2>
              <BadgeCheck className="h-5 w-5 text-[#3B82F6]" aria-label="Verified Creator" />
              <ShieldCheck className="h-5 w-5 text-[#818CF8]" aria-label="Official Partner" />
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#1C243B] px-2.5 py-0.5 text-xs font-bold text-[#93C5FD]">
                <Award className="h-3.5 w-3.5 text-[#F59E0B]" aria-hidden="true" />
                <span>{creator.badgeTag}</span>
              </span>
            </div>

            <p className="mt-2 line-clamp-2 max-w-2xl text-sm leading-relaxed text-[#94A3B8]">
              {creator.roleLabel} · {creator.bio}
            </p>

            {/* Clean Borderless Inline Stats Row */}
            <div className="mt-3.5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-semibold text-[#CBD5E1] tabular-nums sm:text-sm">
              <span className="inline-flex items-center gap-1.5">
                <Users className="h-4 w-4 text-[#60A5FA]" aria-hidden="true" />
                <span className="text-white">{followerCount}</span>
                <span className="text-[#94A3B8]">Followers</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <FileCode2 className="h-4 w-4 text-[#60A5FA]" aria-hidden="true" />
                <span className="text-white">{totalCreatorScriptsCount}</span>
                <span className="text-[#94A3B8]">Scripts</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Download className="h-4 w-4 text-emerald-400" aria-hidden="true" />
                <span className="text-white">{creator.totalInstalls}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-[#94A3B8]" aria-hidden="true" />
                <span className="text-[#94A3B8]">{creator.joinedDate}</span>
              </span>
            </div>
          </div>
        </div>

        {/* Tabs & Single-Row Search + Sort Controls */}
        <div className="mt-7 flex flex-col justify-between gap-3.5 pb-4 sm:mt-8 sm:flex-row sm:items-center">
          <div
            role="tablist"
            aria-label="Creator profile sections"
            className="flex items-center gap-6"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'scripts'}
              onClick={() => setActiveTab('scripts')}
              className={`border-b-2 pb-2 text-sm font-bold whitespace-nowrap cursor-pointer transition-colors ${
                activeTab === 'scripts'
                  ? 'border-[#3B82F6] text-white'
                  : 'border-transparent text-[#94A3B8] hover:text-white'
              }`}
            >
              Scripts ({totalCreatorScriptsCount})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'about'}
              onClick={() => setActiveTab('about')}
              className={`border-b-2 pb-2 text-sm font-bold whitespace-nowrap cursor-pointer transition-colors ${
                activeTab === 'about'
                  ? 'border-[#3B82F6] text-white'
                  : 'border-transparent text-[#94A3B8] hover:text-white'
              }`}
            >
              About
            </button>
          </div>

          {activeTab === 'scripts' && (
            <div className="flex w-full items-center gap-2 sm:w-auto">
              <div className="flex min-w-0 flex-1 items-center rounded-xl border-0 bg-[#141A29] px-3 py-2 shadow-md focus-within:ring-2 focus-within:ring-[#4361EE] sm:w-56 sm:flex-none">
                <Search className="mr-2 h-3.5 w-3.5 shrink-0 text-[#64748B]" aria-hidden="true" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={`Search ${creator.name} scripts...`}
                  aria-label={`Search ${creator.name} scripts`}
                  className="w-full min-w-0 bg-transparent text-xs text-white placeholder-[#64748B] focus:outline-none"
                />
              </div>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'popular' | 'newest')}
                aria-label="Sort creator scripts"
                className="shrink-0 rounded-xl border-0 bg-[#1B2338] px-3 py-2 text-xs font-semibold text-white shadow-[0_3px_0_#0D111C] focus:ring-2 focus:ring-[#4361EE] focus:outline-none"
              >
                <option value="popular">Most Popular</option>
                <option value="newest">Newest First</option>
              </select>
            </div>
          )}
        </div>

        {/* Tab Body */}
        {activeTab === 'scripts' ? (
          creatorScripts.length > 0 ? (
            <div className="mt-4 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {creatorScripts.map((script, idx) => (
                <ScriptCard
                  key={script.id}
                  script={script}
                  index={idx}
                  ctaLabel="Get Script"
                />
              ))}
            </div>
          ) : (
            <div className="mt-6 rounded-2xl bg-[#141A29] p-10 text-center shadow-[0_12px_28px_rgba(0,0,0,0.48)]">
              <p className="text-base font-bold text-white">No scripts matched your filter</p>
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="mt-3 text-xs font-semibold text-[#60A5FA] hover:underline cursor-pointer"
              >
                Clear search
              </button>
            </div>
          )
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-6 md:grid-cols-3">
            {/* Left Card: Borderless Solid #141A29 */}
            <div className="rounded-2xl bg-[#141A29] p-6 shadow-[0_12px_28px_rgba(0,0,0,0.48)] md:col-span-2">
              <h3 className="text-lg font-extrabold text-white">About {creator.name}</h3>
              <p className="mt-3 text-sm leading-relaxed text-[#94A3B8]">{creator.bio}</p>

              <h4 className="mt-6 text-xs font-bold tracking-wider text-white uppercase">
                Development Specialties
              </h4>
              <div className="mt-3 flex flex-wrap gap-2">
                {creator.specialties.map((spec) => (
                  <span
                    key={spec}
                    className="rounded-full bg-[#1C243B] px-3 py-1 text-xs font-semibold text-[#93C5FD]"
                  >
                    {spec}
                  </span>
                ))}
              </div>
            </div>

            {/* Right Card: Community Channels with Real Solid 3D Brand Buttons */}
            <div className="rounded-2xl bg-[#141A29] p-6 shadow-[0_12px_28px_rgba(0,0,0,0.48)]">
              <h3 className="text-lg font-extrabold text-white">Community Channels</h3>
              <p className="mt-2 text-xs leading-relaxed text-[#94A3B8]">
                Connect with {creator.name} for update notes, bug reports, and partner releases.
              </p>

              <div className="mt-5 flex flex-col gap-3">
                <a
                  href={creator.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-3d w-full justify-center bg-[#CC3336] px-4 py-2.5 text-sm text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_4px_0_#8F1F21] shadow-md hover:-translate-y-0.5 hover:bg-[#D63B3E] active:translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA]"
                >
                  <YouTubeBrandIcon className="h-4 w-4 text-white" />
                  <span>YouTube Channel</span>
                </a>

                <a
                  href={creator.discordUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-3d w-full justify-center bg-[#5865F2] px-4 py-2.5 text-sm text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_4px_0_#3640B3] shadow-md hover:-translate-y-0.5 hover:bg-[#6470F5] active:translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA]"
                >
                  <DiscordBrandIcon className="h-4 w-4 text-white" />
                  <span>Discord Server</span>
                </a>

                <a
                  href={creator.xUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-3d w-full justify-center bg-[#1C243B] px-4 py-2.5 text-sm text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_4px_0_#0D111C] shadow-md hover:-translate-y-0.5 hover:bg-[#253152] active:translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA]"
                >
                  <XBrandIcon className="h-4 w-4 text-white" />
                  <span>Follow on X</span>
                </a>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
