import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Clock,
  Flame,
  KeyRound,
  Loader2,
  Search,
  Sparkles,
  Star,
} from 'lucide-react';
import { Button3D } from '../components/Button3D';
import { InlineAdBanner } from '../components/ads';
import { HackerText } from '../components/HackerText';
import { Layout } from '../components/Layout';
import { ScriptCard } from '../components/ScriptCard';
import { ScriptThumbnail } from '../components/ScriptThumbnail';
import { TypewriterText } from '../components/TypewriterText';
import { useAppState } from '../context/AppStateContext';
import type { ScriptFilterTab } from '../types/haxscripts';
import { filterAndSearchScripts } from '../utils/filters';

const DISCOVER_TABS: {
  id: ScriptFilterTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  inactiveIconColor: string;
  activeIconColor: string;
}[] = [
  {
    id: 'New',
    label: 'New',
    icon: Sparkles,
    inactiveIconColor: 'text-[#60A5FA]',
    activeIconColor: 'text-white',
  },
  {
    id: 'Top Rated',
    label: 'Top Rated',
    icon: Star,
    inactiveIconColor: 'text-[#FACC15]',
    activeIconColor: 'text-[#FACC15]',
  },
  {
    id: 'Trending',
    label: 'Trending',
    icon: Flame,
    inactiveIconColor: 'text-[#FB923C]',
    activeIconColor: 'text-[#FB923C]',
  },
  {
    id: 'No Key',
    label: 'No Key',
    icon: KeyRound,
    inactiveIconColor: 'text-[#FACC15]',
    activeIconColor: 'text-[#FACC15]',
  },
];

export function DiscoverPage() {
  const { scripts } = useAppState();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialQuery = searchParams.get('q') || '';
  const initialFilter = (searchParams.get('filter') as ScriptFilterTab) || 'New';

  const [queryInput, setQueryInput] = useState(initialQuery);
  const [activeQuery, setActiveQuery] = useState(initialQuery);
  const [activeTab, setActiveTab] = useState<ScriptFilterTab>(
    DISCOVER_TABS.some((t) => t.id === initialFilter) ? initialFilter : 'New'
  );
  const [visibleLimit, setVisibleLimit] = useState(8);
  const [loadingMore, setLoadingMore] = useState(false);

  const marqueeRef = useRef<HTMLDivElement | null>(null);
  const isHoveredRef = useRef(false);
  const isTouchedRef = useRef(false);
  const isDraggingRef = useRef(false);
  const hasDraggedRef = useRef(false);
  const dragStartXRef = useRef(0);
  const dragStartScrollRef = useRef(0);
  const exactScrollRef = useRef(0);
  const touchResumeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const qParam = searchParams.get('q') || '';
    const fParam = searchParams.get('filter') as ScriptFilterTab | null;
    setQueryInput(qParam);
    setActiveQuery(qParam);
    if (fParam && DISCOVER_TABS.some((t) => t.id === fParam)) {
      setActiveTab(fParam);
    }
  }, [searchParams]);

  const filteredScripts = useMemo(
    () => filterAndSearchScripts(scripts, activeTab, activeQuery),
    [scripts, activeTab, activeQuery]
  );

  const topScripts = useMemo(
    () => [...scripts].sort((a, b) => b.downloadsCount - a.downloadsCount).slice(0, 10),
    [scripts]
  );

  const marqueeItems = useMemo(() => {
    if (topScripts.length === 0) return [];
    return [
      ...topScripts.map((item) => ({ item, isClone: false, key: `primary-${item.id}` })),
      ...topScripts.map((item) => ({ item, isClone: true, key: `clone-${item.id}` })),
    ];
  }, [topScripts]);

  // Continuous auto-scrolling marquee across Desktop & Mobile (pauses on hover/touch/drag)
  useEffect(() => {
    const container = marqueeRef.current;
    if (!container || topScripts.length <= 1) return;

    const motionQuery =
      typeof window !== 'undefined' && window.matchMedia
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : null;
    if (motionQuery?.matches) return;

    exactScrollRef.current = container.scrollLeft;
    let frameId = 0;
    let lastTime = performance.now();
    const SPEED_PX_PER_SEC = 38;

    const tick = (now: number) => {
      const dt = Math.min((now - lastTime) / 1000, 0.08);
      lastTime = now;

      if (!isHoveredRef.current && !isTouchedRef.current && !isDraggingRef.current) {
        const halfWidth = container.scrollWidth / 2;
        if (halfWidth > 0) {
          exactScrollRef.current += SPEED_PX_PER_SEC * dt;
          if (exactScrollRef.current >= halfWidth) {
            exactScrollRef.current -= halfWidth;
          }
          container.scrollLeft = exactScrollRef.current;
        }
      }

      frameId = window.requestAnimationFrame(tick);
    };

    frameId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(frameId);
      if (touchResumeTimerRef.current !== null) {
        window.clearTimeout(touchResumeTimerRef.current);
      }
    };
  }, [topScripts.length]);

  const syncScrollToHalf = useCallback(() => {
    const container = marqueeRef.current;
    if (!container) return;
    const halfWidth = container.scrollWidth / 2;
    if (halfWidth > 0 && container.scrollLeft >= halfWidth) {
      container.scrollLeft -= halfWidth;
    }
    exactScrollRef.current = container.scrollLeft;
  }, []);

  const handleMarqueePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    const container = marqueeRef.current;
    if (!container) return;
    isDraggingRef.current = true;
    hasDraggedRef.current = false;
    dragStartXRef.current = e.clientX;
    dragStartScrollRef.current = container.scrollLeft;
  };

  const handleMarqueePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current) return;
    const container = marqueeRef.current;
    if (!container) return;
    const dx = e.clientX - dragStartXRef.current;
    if (Math.abs(dx) > 5) {
      hasDraggedRef.current = true;
    }
    container.scrollLeft = dragStartScrollRef.current - dx;
    exactScrollRef.current = container.scrollLeft;
  };

  const endMouseDrag = () => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    syncScrollToHalf();
    window.setTimeout(() => {
      hasDraggedRef.current = false;
    }, 0);
  };

  const handleMarqueeTouchStart = () => {
    isTouchedRef.current = true;
    if (touchResumeTimerRef.current !== null) {
      window.clearTimeout(touchResumeTimerRef.current);
    }
  };

  const handleMarqueeTouchEnd = () => {
    if (touchResumeTimerRef.current !== null) {
      window.clearTimeout(touchResumeTimerRef.current);
    }
    touchResumeTimerRef.current = window.setTimeout(() => {
      syncScrollToHalf();
      isTouchedRef.current = false;
    }, 2200);
  };

  const visibleScripts = filteredScripts.slice(0, visibleLimit);
  const hasMore = visibleLimit < filteredScripts.length;

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = queryInput.trim();
    setActiveQuery(trimmed);
    setVisibleLimit(8);
    const next = new URLSearchParams(searchParams);
    if (trimmed) {
      next.set('q', trimmed);
    } else {
      next.delete('q');
    }
    setSearchParams(next, { replace: true });
  };

  const handleTabChange = (tab: ScriptFilterTab) => {
    setActiveTab(tab);
    setVisibleLimit(8);
    const next = new URLSearchParams(searchParams);
    next.set('filter', tab);
    setSearchParams(next, { replace: true });
  };

  const handleLoadMore = () => {
    setLoadingMore(true);
    window.setTimeout(() => {
      setVisibleLimit((prev) => prev + 8);
      setLoadingMore(false);
    }, 260);
  };

  const handleReset = () => {
    setQueryInput('');
    setActiveQuery('');
    setActiveTab('New');
    setVisibleLimit(8);
    setSearchParams({}, { replace: true });
  };

  return (
    <Layout>
      <div className="mx-auto max-w-7xl px-4 pt-10 pb-20 sm:px-6 lg:px-8">
        {/* Typewriter Hero */}
        <div className="max-w-3xl">
          <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
            Find scripts <TypewriterText className="text-[#60A5FA]" />
          </h1>
          <p className="mt-2.5 text-sm text-[#94A3B8] sm:text-base">
            Browse verified community scripts and copy in one click.
          </p>
        </div>

        {/* Wide Solid Pill Search Bar */}
        <form
          onSubmit={handleSearchSubmit}
          className="mt-6 flex items-center gap-2 rounded-2xl border border-[#2A3656] bg-[#161C2E] p-2 shadow-[0_10px_28px_rgba(0,0,0,0.45)] transition-colors focus-within:border-[#4361EE]"
          role="search"
        >
          <Search className="ml-3 h-5 w-5 shrink-0 text-[#64748B]" aria-hidden="true" />
          <input
            type="search"
            value={queryInput}
            onChange={(e) => {
              setQueryInput(e.target.value);
              setActiveQuery(e.target.value);
            }}
            placeholder="Search games, scripts, or creators..."
            aria-label="Search games, scripts, or creators"
            className="w-full bg-transparent px-2 py-2 text-sm text-white placeholder-[#64748B] focus:outline-none sm:text-base"
          />
          <Button3D type="submit" variant="primary" size="md">
            <span>Search</span>
          </Button3D>
        </form>

        <InlineAdBanner slotId="discover-inline" className="mt-6" />

        {/* Top Scripts Auto-Scrolling Carousel / Marquee (Desktop & Mobile) */}
        <section aria-label="Top Scripts" className="mt-8">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#E2E8F0]">Top Scripts</h2>
            <button
              type="button"
              onClick={() => handleTabChange('Top Rated')}
              className="text-xs font-semibold text-[#60A5FA] hover:text-[#93C5FD] cursor-pointer"
            >
              View All
            </button>
          </div>

          <div
            ref={marqueeRef}
            data-testid="top-scripts-marquee"
            onMouseEnter={() => {
              isHoveredRef.current = true;
            }}
            onMouseLeave={() => {
              isHoveredRef.current = false;
              endMouseDrag();
            }}
            onPointerDown={handleMarqueePointerDown}
            onPointerMove={handleMarqueePointerMove}
            onPointerUp={endMouseDrag}
            onPointerCancel={endMouseDrag}
            onTouchStart={handleMarqueeTouchStart}
            onTouchEnd={handleMarqueeTouchEnd}
            onScroll={() => {
              if (isHoveredRef.current || isTouchedRef.current || isDraggingRef.current) {
                exactScrollRef.current = marqueeRef.current?.scrollLeft ?? 0;
              }
            }}
            onClickCapture={(e) => {
              if (hasDraggedRef.current) {
                e.preventDefault();
                e.stopPropagation();
              }
            }}
            className="-mx-4 mt-2.5 flex flex-nowrap items-center gap-3 overflow-x-auto no-scrollbar px-4 py-1.5 select-none sm:-mx-6 sm:px-6 md:mx-0 md:px-0 cursor-grab active:cursor-grabbing"
          >
            {marqueeItems.map(({ item, isClone, key }) => (
              <Link
                key={key}
                to={`/script/${item.slug}`}
                aria-hidden={isClone ? 'true' : undefined}
                tabIndex={isClone ? -1 : undefined}
                draggable={false}
                className="group flex w-[76%] max-w-[300px] shrink-0 items-center gap-3 rounded-xl border border-[#2A3656] bg-[#161C2E] p-2.5 shadow-[0_10px_28px_rgba(0,0,0,0.45)] transition-all hover:-translate-y-0.5 hover:border-[#4361EE] hover:bg-[#1C243B] md:w-[272px] md:max-w-none lg:w-[288px]"
              >
                <div className="h-12 w-20 shrink-0 overflow-hidden rounded-lg border border-[#2A3656] bg-[#0B101D]">
                  <ScriptThumbnail script={item} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold text-white group-hover:text-[#93C5FD]">
                    {item.title}
                  </p>
                  <p className="mt-1 flex items-center gap-1 text-[11px] text-[#94A3B8] tabular-nums">
                    <Clock className="h-3 w-3 shrink-0 text-[#60A5FA]" aria-hidden="true" />
                    <span>{item.timeAgo}</span>
                    <span aria-hidden="true">·</span>
                    <span>{item.downloadsLabel}</span>
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Solid 3D Filter Pill Bar (Single Row on Mobile) + Verified Counter */}
        <div className="mt-7 flex flex-col gap-3 border-b border-[#1E263D] pb-4 md:flex-row md:items-center md:justify-between">
          <div
            role="tablist"
            aria-label="Filter discover scripts"
            className="flex w-full flex-nowrap items-center gap-2 overflow-x-auto no-scrollbar pb-1.5 md:w-auto md:pb-1"
          >
            {DISCOVER_TABS.map((tab) => {
              const Icon = tab.icon;
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => handleTabChange(tab.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                    selected
                      ? 'border-[#6B8AFF] bg-gradient-to-b from-[#5B7BFF] to-[#3651D4] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_3px_0_#1C2E85,0_8px_18px_rgba(67,97,238,0.45)]'
                      : 'border-[#324066] bg-[#1D253E] text-[#CBD5E1] shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_3px_0_#0E1322] hover:border-[#4361EE] hover:bg-[#242E4D] hover:text-white active:translate-y-[1px]'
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

          <div className="inline-flex self-start items-center gap-2 rounded-full border border-[#324066] bg-[#1D253E] px-3.5 py-1.5 text-xs font-semibold text-[#10B981] tabular-nums shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_3px_0_#0E1322] md:self-auto">
            <span className="h-2 w-2 rounded-full bg-[#10B981]" aria-hidden="true" />
            <HackerText
              text={`${filteredScripts.length} Verified Scripts`}
              scrambleOnMount={false}
              className="font-mono"
            />
          </div>
        </div>

        {/* Scripts Grid */}
        {visibleScripts.length > 0 ? (
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {visibleScripts.map((script, idx) => (
              <ScriptCard key={script.id} script={script} index={idx} />
            ))}
          </div>
        ) : (
          <div className="mt-10 rounded-2xl border border-[#2A3656] bg-[#161C2E] px-6 py-12 text-center shadow-[0_10px_28px_rgba(0,0,0,0.45)]">
            <p className="text-lg font-bold text-white">No scripts matched your search</p>
            <p className="mt-2 text-sm text-[#94A3B8]">
              Try clearing your filter or searching another Roblox experience name.
            </p>
            <div className="mt-5">
              <Button3D variant="primary" size="md" onClick={handleReset}>
                Reset Filters
              </Button3D>
            </div>
          </div>
        )}

        {/* Load More Button */}
        {hasMore && (
          <div className="mt-10 flex justify-center">
            <Button3D
              variant="secondary"
              size="md"
              onClick={handleLoadMore}
              disabled={loadingMore}
            >
              {loadingMore ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin text-[#60A5FA]" aria-hidden="true" />
                  <span>Loading Scripts...</span>
                </>
              ) : (
                <span>Load More Scripts</span>
              )}
            </Button3D>
          </div>
        )}
      </div>
    </Layout>
  );
}
