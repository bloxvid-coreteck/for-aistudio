import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BadgeCheck,
  ChevronDown,
  Crown,
  ExternalLink,
  Flame,
  LayoutGrid,
  RefreshCw,
  ShieldCheck,
  Unlock,
  Zap,
} from 'lucide-react';
import { Button3D } from '../components/Button3D';
import { Layout } from '../components/Layout';
import { ScriptCard } from '../components/ScriptCard';
import { useAppState } from '../context/AppStateContext';
import { HOME_FAQS } from '../data/mockData';
import type { ScriptFilterTab } from '../types/haxscripts';
import { DEFAULT_DISCORD_INVITE_URL, filterAndSearchScripts, getSafeHttpUrl } from '../utils/filters';

const HOME_FILTERS: {
  id: ScriptFilterTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  iconColor: string;
}[] = [
  { id: 'All', label: 'All', icon: LayoutGrid, iconColor: 'text-[#CBD5E1]' },
  { id: 'No Key', label: 'No Key', icon: Unlock, iconColor: 'text-[#FACC15]' },
  { id: 'Verified', label: 'Verified', icon: BadgeCheck, iconColor: 'text-[#3B82F6]' },
  { id: 'Trending', label: 'Trending', icon: Flame, iconColor: 'text-[#FB923C]' },
];

export function HomePage() {
  const { scripts, siteSettings } = useAppState();
  const premiumDiscordUrl = getSafeHttpUrl(
    siteSettings.premiumDiscordUrl || siteSettings.siteDiscordUrl || import.meta.env.VITE_DISCORD_URL,
    DEFAULT_DISCORD_INVITE_URL
  );
  const [activeFilter, setActiveFilter] = useState<ScriptFilterTab>('All');
  const [openFaqId, setOpenFaqId] = useState<string>(HOME_FAQS[0].id);
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [isCarouselPaused, setIsCarouselPaused] = useState(false);
  const [isMobileViewport, setIsMobileViewport] = useState(false);
  const [isSectionVisible, setIsSectionVisible] = useState(true);

  const sectionRef = useRef<HTMLElement | null>(null);
  const carouselRef = useRef<HTMLDivElement | null>(null);
  const resumeTimerRef = useRef<number | null>(null);

  const visibleScripts = useMemo(() => {
    if (activeFilter === 'All') {
      return scripts.slice(0, 4);
    }
    return filterAndSearchScripts(scripts, activeFilter, '').slice(0, 4);
  }, [scripts, activeFilter]);

  const scrollToSlide = useCallback((index: number, behavior: ScrollBehavior = 'smooth') => {
    const container = carouselRef.current;
    if (!container) return;
    const targetCard = container.children[index] as HTMLElement | undefined;
    if (!targetCard) return;
    const paddingLeft = Number.parseFloat(window.getComputedStyle(container).paddingLeft || '0') || 0;
    const targetLeft = Math.max(0, targetCard.offsetLeft - paddingLeft);
    container.scrollTo({ left: targetLeft, behavior });
  }, []);

  // Track mobile/small viewport (< 768px) and reduced-motion preference
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mobileQuery = window.matchMedia('(max-width: 767px)');
    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    const updateViewport = () => {
      setIsMobileViewport(mobileQuery.matches && !motionQuery.matches);
    };
    updateViewport();

    mobileQuery.addEventListener('change', updateViewport);
    motionQuery.addEventListener('change', updateViewport);
    return () => {
      mobileQuery.removeEventListener('change', updateViewport);
      motionQuery.removeEventListener('change', updateViewport);
    };
  }, []);

  // Track whether Latest Roblox Scripts section is in view
  useEffect(() => {
    const node = sectionRef.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsSectionVisible(entry.isIntersecting);
      },
      { threshold: 0.2 }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // Reset slide index when filter changes
  useEffect(() => {
    setActiveSlideIndex(0);
    if (carouselRef.current) {
      carouselRef.current.scrollTo({ left: 0, behavior: 'auto' });
    }
  }, [activeFilter]);

  // Mobile-only auto-advance through script cards
  useEffect(() => {
    if (!isMobileViewport || !isSectionVisible || isCarouselPaused || visibleScripts.length <= 1) {
      return;
    }

    const timer = window.setInterval(() => {
      setActiveSlideIndex((prev) => {
        const next = (prev + 1) % visibleScripts.length;
        scrollToSlide(next, 'smooth');
        return next;
      });
    }, 2800);

    return () => window.clearInterval(timer);
  }, [isMobileViewport, isSectionVisible, isCarouselPaused, visibleScripts.length, scrollToSlide]);

  // Clean up resume timer on unmount
  useEffect(() => {
    return () => {
      if (resumeTimerRef.current !== null) {
        window.clearTimeout(resumeTimerRef.current);
      }
    };
  }, []);

  const pauseTemporarily = useCallback(() => {
    setIsCarouselPaused(true);
    if (resumeTimerRef.current !== null) {
      window.clearTimeout(resumeTimerRef.current);
    }
  }, []);

  const scheduleResume = useCallback(() => {
    if (resumeTimerRef.current !== null) {
      window.clearTimeout(resumeTimerRef.current);
    }
    resumeTimerRef.current = window.setTimeout(() => {
      setIsCarouselPaused(false);
    }, 4500);
  }, []);

  const handleCarouselScroll = useCallback(() => {
    const container = carouselRef.current;
    if (!container || !isMobileViewport) return;
    const paddingLeft = Number.parseFloat(window.getComputedStyle(container).paddingLeft || '0') || 0;
    const currentLeft = container.scrollLeft + paddingLeft;

    let closestIdx = 0;
    let minDistance = Number.POSITIVE_INFINITY;
    for (let i = 0; i < container.children.length; i++) {
      const child = container.children[i] as HTMLElement;
      const dist = Math.abs(child.offsetLeft - currentLeft);
      if (dist < minDistance) {
        minDistance = dist;
        closestIdx = i;
      }
    }
    setActiveSlideIndex(closestIdx);
  }, [isMobileViewport]);

  return (
    <Layout showHeroMosaic>
      {/* Hero Section — Tight vertical spacing so Latest Scripts are visible right away */}
      <section className="mx-auto max-w-7xl px-4 pt-6 pb-5 sm:px-6 sm:pt-10 sm:pb-8 lg:px-8">
        <div className="mx-auto flex max-w-3xl flex-col items-center text-center">
          <h1 className="text-3xl font-extrabold tracking-tight text-white text-balance sm:text-5xl lg:text-[54px] lg:leading-[1.1]">
            Discover <span className="text-shimmer-blue">Powerful</span> Roblox Scripts
          </h1>

          <p className="mt-3.5 max-w-2xl text-sm leading-relaxed text-[#94A3B8] sm:mt-4 sm:text-base">
            Find, browse, and execute the most reliable, verified, and safe scripts for
            your favorite Roblox experiences.
          </p>

          {/* 3D Action Buttons */}
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3.5">
            <Button3D variant="primary" size="md" to="/discover" className="sm:px-6 sm:py-3 sm:text-base">
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
              <span>Browse Scripts</span>
            </Button3D>
            <Button3D
              variant="secondary"
              size="md"
              className="sm:px-6 sm:py-3 sm:text-base"
              href={premiumDiscordUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Crown className="h-4 w-4 text-[#60A5FA]" aria-hidden="true" />
              <span>Get Premium</span>
            </Button3D>
          </div>

          {/* Borderless Inline Trust Indicators — Single 3-col horizontal row on mobile & desktop */}
          <div className="mt-6 grid w-full max-w-xl grid-cols-3 items-center gap-2 sm:mt-7 sm:gap-6">
            <div className="flex items-center justify-center gap-1.5 text-[11px] font-semibold text-white whitespace-nowrap sm:gap-2 sm:text-sm">
              <Zap className="h-3.5 w-3.5 shrink-0 text-[#3B82F6] sm:h-4 sm:w-4" aria-hidden="true" />
              <span>Fast &amp; Reliable</span>
            </div>
            <div className="flex items-center justify-center gap-1.5 text-[11px] font-semibold text-white whitespace-nowrap sm:gap-2 sm:text-sm">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#3B82F6] sm:h-4 sm:w-4" aria-hidden="true" />
              <span>Safe &amp; Verified</span>
            </div>
            <div className="flex items-center justify-center gap-1.5 text-[11px] font-semibold text-white whitespace-nowrap sm:gap-2 sm:text-sm">
              <RefreshCw className="h-3.5 w-3.5 shrink-0 text-[#3B82F6] sm:h-4 sm:w-4" aria-hidden="true" />
              <span>Always Updated</span>
            </div>
          </div>
        </div>
      </section>

      {/* Latest Roblox Scripts Row — Auto-scrolling swipe carousel on mobile, 4-col grid on desktop */}
      <section ref={sectionRef} className="mx-auto max-w-7xl px-4 py-4 sm:px-6 sm:py-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold tracking-tight text-white sm:text-2xl">
            Latest Roblox Scripts
          </h2>

          {/* Filter Pills — Fits 100% cleanly on narrow mobile viewports with zero clipping */}
          <div
            role="tablist"
            aria-label="Filter latest scripts"
            className="order-3 flex w-full items-center justify-between gap-0.5 rounded-full border border-[#25304D] bg-[#131826] p-1 sm:order-2 sm:w-auto sm:justify-start sm:gap-1.5"
          >
            {HOME_FILTERS.map((tab) => {
              const Icon = tab.icon;
              const selected = activeFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setActiveFilter(tab.id)}
                  className={`inline-flex items-center justify-center gap-1 rounded-full px-2 py-1.5 text-[11px] font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer sm:gap-1.5 sm:px-3.5 sm:text-xs ${
                    selected
                      ? 'bg-[#1D2847] text-white border border-[#3B82F6] shadow-[0_0_12px_rgba(59,130,246,0.3)]'
                      : 'border border-transparent text-[#94A3B8] hover:bg-[#1A2136] hover:text-white'
                  }`}
                >
                  <Icon
                    className={`h-3 w-3 shrink-0 sm:h-3.5 sm:w-3.5 ${
                      tab.id === 'All' && selected ? 'text-white' : tab.iconColor
                    }`}
                    aria-hidden="true"
                  />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <Link
            to="/discover"
            className="order-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#60A5FA] whitespace-nowrap shrink-0 transition-colors hover:text-[#93C5FD] sm:order-3 sm:text-sm"
          >
            <span>Browse all</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {/* Mobile Auto-Scrolling Horizontal Carousel -> Desktop 4-col Grid */}
        <div
          ref={carouselRef}
          data-testid="latest-scripts-carousel"
          onScroll={handleCarouselScroll}
          onTouchStart={pauseTemporarily}
          onTouchEnd={scheduleResume}
          onPointerDown={pauseTemporarily}
          onPointerUp={scheduleResume}
          onMouseEnter={pauseTemporarily}
          onMouseLeave={scheduleResume}
          className="relative -mx-4 mt-5 flex snap-x snap-mandatory gap-3 overflow-x-auto no-scrollbar px-4 pb-2 md:mx-0 md:grid md:grid-cols-2 md:gap-5 md:overflow-visible md:px-0 md:pb-0 lg:grid-cols-4"
        >
          {visibleScripts.map((script, idx) => (
            <div
              key={script.id}
              className="w-[76%] max-w-[300px] shrink-0 snap-start sm:w-[270px] sm:max-w-[270px] md:w-auto md:max-w-none"
            >
              <ScriptCard script={script} index={idx} />
            </div>
          ))}
        </div>

        {/* Mobile Carousel Pagination Controls */}
        {visibleScripts.length > 1 && (
          <div className="mt-2.5 flex items-center justify-center gap-1.5 md:hidden" aria-label="Script carousel slides">
            {visibleScripts.map((script, idx) => {
              const isCurrent = activeSlideIndex === idx;
              return (
                <button
                  key={script.id}
                  type="button"
                  aria-label={`Show script ${idx + 1}: ${script.title}`}
                  aria-current={isCurrent ? 'true' : undefined}
                  onClick={() => {
                    pauseTemporarily();
                    setActiveSlideIndex(idx);
                    scrollToSlide(idx, 'smooth');
                    scheduleResume();
                  }}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    isCurrent
                      ? 'w-5 bg-[#3B82F6]'
                      : 'w-1.5 bg-[#25304D] hover:bg-[#3B82F6]/60'
                  }`}
                />
              );
            })}
          </div>
        )}
      </section>

      {/* Compact FAQ Accordion */}
      <section className="mx-auto max-w-4xl px-4 pt-7 pb-12 sm:px-6 sm:pt-10 sm:pb-14 lg:px-8">
        <div className="text-center">
          <h2 className="text-xl font-bold tracking-tight text-white text-balance sm:text-2xl">
            Free Roblox scripts, checked and updated every week
          </h2>
          <p className="mt-1.5 text-xs text-[#94A3B8] sm:text-sm">
            Everything you need to know about script safety, supported executors, and updates.
          </p>
        </div>

        <div className="mt-5 space-y-2.5">
          {HOME_FAQS.map((faq) => {
            const isOpen = openFaqId === faq.id;
            return (
              <div
                key={faq.id}
                className="overflow-hidden rounded-xl border border-[#25304D] bg-[#131826] transition-colors hover:border-[#334168]"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenFaqId(isOpen ? '' : faq.id)}
                  className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#60A5FA]"
                >
                  <span className="text-xs font-semibold text-white sm:text-sm">
                    {faq.question}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#60A5FA] transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-[#222B45] bg-[#101522] px-4 py-3 text-xs leading-relaxed text-[#94A3B8] sm:text-sm">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </Layout>
  );
}
