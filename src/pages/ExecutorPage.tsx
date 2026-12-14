import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Cpu,
  ExternalLink,
  KeyRound,
  LayoutGrid,
  Monitor,
  ShieldCheck,
  Smartphone,
  Tablet,
  X,
} from 'lucide-react';
import { Button3D } from '../components/Button3D';
import { InlineAdBanner } from '../components/ads';
import { ExecutorPreviewArt } from '../components/ExecutorPreviewArt';
import { Layout } from '../components/Layout';
import { useAppState } from '../context/AppStateContext';
import type { ExecutorItem, ExecutorPlatformFilter } from '../types/haxscripts';
import { filterExecutors } from '../utils/filters';

const PLATFORM_FILTERS: {
  id: ExecutorPlatformFilter;
  icon: React.ComponentType<{ className?: string }>;
  inactiveIconColor: string;
  activeIconColor: string;
}[] = [
  {
    id: 'All Platforms',
    icon: LayoutGrid,
    inactiveIconColor: 'text-[#93C5FD]',
    activeIconColor: 'text-white',
  },
  {
    id: 'Windows',
    icon: Monitor,
    inactiveIconColor: 'text-[#3B82F6]',
    activeIconColor: 'text-[#93C5FD]',
  },
  {
    id: 'Android',
    icon: Smartphone,
    inactiveIconColor: 'text-[#10B981]',
    activeIconColor: 'text-[#34D399]',
  },
  {
    id: 'iOS',
    icon: Tablet,
    inactiveIconColor: 'text-white',
    activeIconColor: 'text-white',
  },
  {
    id: 'Keyless',
    icon: KeyRound,
    inactiveIconColor: 'text-[#FACC15]',
    activeIconColor: 'text-[#FACC15]',
  },
];

function PlatformIcon({ platforms }: { platforms: ExecutorItem['platforms'] }) {
  const primary = platforms[0];
  if (primary === 'Windows') {
    return <Monitor className="h-3 w-3 shrink-0 text-[#60A5FA]" aria-hidden="true" />;
  }
  if (primary === 'iOS') {
    return <Tablet className="h-3 w-3 shrink-0 text-white" aria-hidden="true" />;
  }
  return <Smartphone className="h-3 w-3 shrink-0 text-[#34D399]" aria-hidden="true" />;
}

export function ExecutorPage() {
  const { executors, robloxClientInfo } = useAppState();
  const [selectedPlatform, setSelectedPlatform] =
    useState<ExecutorPlatformFilter>('All Platforms');
  const [activeExecutor, setActiveExecutor] = useState<ExecutorItem | null>(null);

  const visibleExecutors = useMemo(
    () => filterExecutors(executors, selectedPlatform),
    [executors, selectedPlatform]
  );

  const updatedCount = useMemo(
    () => visibleExecutors.filter((exec) => exec.updatedStatus).length,
    [visibleExecutors]
  );

  return (
    <Layout>
      <div className="mx-auto max-w-7xl px-4 pt-10 pb-20 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="max-w-2xl">
          <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
            Find <span className="text-shimmer-blue">Executors</span>
          </h1>
          <p className="mt-2.5 text-sm text-[#94A3B8] sm:text-base">
            Verified Roblox script executors tracked against live client versions via WEAO.
          </p>
        </div>

        {/* Live Roblox Version & WEAO Status Sync Bar */}
        <div className="mt-6 flex flex-col gap-2.5 rounded-xl bg-[#141A29] px-4 py-3 shadow-md sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <Activity
              className="h-5 w-5 shrink-0 text-[#10B981] drop-shadow-[0_0_8px_rgba(16,185,129,0.5)]"
              aria-hidden="true"
            />
            <p className="text-xs leading-relaxed text-[#CBD5E1] sm:text-sm">
              <strong className="font-bold text-white">Roblox Client:</strong>{' '}
              <span className="font-mono text-[#93C5FD]">
                {robloxClientInfo.version}
              </span>{' '}
              <span aria-hidden="true" className="text-[#475569]">•</span>{' '}
              <span className="font-semibold text-[#34D399]">
                {robloxClientInfo.updatedAt}
              </span>
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs text-[#94A3B8]">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#3B82F6]" aria-hidden="true" />
            <span>Always download from official sources</span>
          </div>
        </div>

        <InlineAdBanner slotId="executor-inline" className="mt-6" />

        {/* Solid 3D Platform Filter Pills (Single Horizontal Row on Mobile) */}
        <div className="mt-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div
            role="tablist"
            aria-label="Filter executors by platform"
            className="flex w-full flex-nowrap items-center gap-2 overflow-x-auto no-scrollbar pb-1.5 md:w-auto md:pb-1"
          >
            {PLATFORM_FILTERS.map((filter) => {
              const Icon = filter.icon;
              const selected = selectedPlatform === filter.id;
              return (
                <button
                  key={filter.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setSelectedPlatform(filter.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                    selected
                      ? 'bg-gradient-to-b from-[#5B7BFF] to-[#3651D4] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_3px_0_#1C2E85,0_8px_18px_rgba(67,97,238,0.45)]'
                      : 'bg-[#1B2338] text-[#CBD5E1] shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_3px_0_#0D111C] hover:bg-[#232D47] hover:text-white active:translate-y-[1px]'
                  }`}
                >
                  <Icon
                    className={`h-3.5 w-3.5 shrink-0 ${
                      selected ? filter.activeIconColor : filter.inactiveIconColor
                    }`}
                    aria-hidden="true"
                  />
                  <span>{filter.id}</span>
                </button>
              );
            })}
          </div>

          <span className="inline-flex self-start items-center gap-2 rounded-full bg-[#1B2338] px-3.5 py-1.5 text-xs font-semibold text-[#10B981] tabular-nums shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_3px_0_#0D111C] md:self-auto">
            <span className="h-2 w-2 rounded-full bg-[#10B981]" aria-hidden="true" />
            <span>
              {updatedCount} / {visibleExecutors.length} Updated
            </span>
          </span>
        </div>

        {/* 3-Column Borderless Solid WEAO Executor Cards Grid */}
        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {visibleExecutors.map((exec, idx) => (
            <article
              key={exec.id}
              className="group animate-card-in flex flex-col justify-between rounded-2xl bg-[#141A29] p-2.5 shadow-[0_12px_28px_rgba(0,0,0,0.48)] transition-all duration-200 ease-out hover:-translate-y-1.5 hover:bg-[#192136] hover:shadow-[0_16px_36px_rgba(0,0,0,0.62)]"
              style={{ animationDelay: `${idx * 45}ms` }}
            >
              <div>
                <ExecutorPreviewArt
                  slug={exec.slug}
                  name={exec.title}
                  accentColor={exec.accentColor}
                >
                  {/* Top-Right Rounded WEAO Status Pill */}
                  <span
                    className={`absolute top-2.5 right-2.5 z-20 inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold shadow-sm ${
                      exec.updatedStatus
                        ? 'bg-[#10B981] text-[#052E1E]'
                        : 'bg-[#F59E0B] text-[#2B1700]'
                    }`}
                  >
                    {exec.updatedStatus ? (
                      <span
                        className="h-1.5 w-1.5 rounded-full bg-[#052E1E]"
                        aria-hidden="true"
                      />
                    ) : (
                      <AlertTriangle className="h-3 w-3 shrink-0" aria-hidden="true" />
                    )}
                    <span>{exec.updatedStatus ? 'Updated' : 'Not Updated'}</span>
                  </span>

                  {/* Connected Bottom-Left OS Tab */}
                  <span className="absolute bottom-0 left-0 z-20 inline-flex max-w-[85%] items-center gap-1.5 truncate rounded-tr-xl bg-[#141A29] px-2.5 py-1 text-[11px] font-semibold text-white transition-colors duration-200 group-hover:bg-[#192136]">
                    <PlatformIcon platforms={exec.platforms} />
                    <span className="truncate">{exec.platforms.join(' • ')}</span>
                  </span>
                </ExecutorPreviewArt>

                {/* Card Body */}
                <div className="px-1.5 pt-3.5 pb-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#1E2742] font-mono text-xs font-bold text-[#60A5FA]"
                        aria-hidden="true"
                      >
                        {exec.title.slice(0, 2).toUpperCase()}
                      </span>
                      <h2 className="truncate text-lg font-bold text-white">{exec.title}</h2>
                    </div>

                    <span className="shrink-0 rounded-md bg-[#1B2338] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#93C5FD]">
                      {exec.version}
                    </span>
                  </div>

                  {/* Solid WEAO Spec Tags */}
                  <div className="mt-3 flex flex-wrap items-center gap-1.5">
                    <span className="rounded-md bg-[#1E2742] px-2.5 py-1 text-[11px] font-bold text-[#34D399] tabular-nums">
                      {exec.suncPercentage}% sUNC
                    </span>
                    <span className="rounded-md bg-[#1E2742] px-2.5 py-1 text-[11px] font-semibold text-[#CBD5E1]">
                      {exec.cost}
                    </span>
                    <span className="rounded-md bg-[#1E2742] px-2.5 py-1 text-[11px] font-semibold text-[#93C5FD]">
                      {exec.keysystem ? 'Key System' : 'Keyless'}
                    </span>
                  </div>
                </div>
              </div>

              <div className="px-1.5 pt-3 pb-1">
                <Button3D
                  variant="primary"
                  size="md"
                  className="w-full"
                  onClick={() => setActiveExecutor(exec)}
                >
                  <span>View Executor</span>
                </Button3D>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Executor Detail Modal */}
      {activeExecutor && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#05070D]/85 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="exec-modal-title"
        >
          <div className="relative w-full max-w-lg rounded-2xl bg-[#141A29] p-6 shadow-2xl">
            <button
              type="button"
              onClick={() => setActiveExecutor(null)}
              aria-label="Close executor details"
              className="absolute top-4 right-4 inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#1E2742] text-[#94A3B8] transition-colors hover:bg-[#273254] hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-3">
              <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-b from-[#5472FF] to-[#3651D4] font-mono text-sm font-bold text-white shadow-[0_4px_0_#1E308A]">
                <Cpu className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <div className="flex items-center gap-2">
                  <h2 id="exec-modal-title" className="text-xl font-extrabold text-white">
                    {activeExecutor.title}
                  </h2>
                  <span className="rounded-md bg-[#1B2338] px-2 py-0.5 font-mono text-[11px] font-semibold text-[#93C5FD]">
                    {activeExecutor.version}
                  </span>
                </div>
                <p className="text-xs text-[#94A3B8]">
                  {activeExecutor.suncPercentage}% sUNC · {activeExecutor.cost} ·{' '}
                  {activeExecutor.updatedStatus ? 'Updated' : 'Not Updated'} ({activeExecutor.lastUpdated})
                </p>
              </div>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[#CBD5E1]">
              {activeExecutor.description}
            </p>

            <ul className="mt-4 space-y-2 rounded-xl bg-[#0F1422] p-4">
              {activeExecutor.features.map((feat) => (
                <li key={feat} className="flex items-start gap-2.5 text-xs text-[#E2E8F0]">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#10B981]" aria-hidden="true" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>

            <div className="mt-6 flex items-center justify-end gap-3">
              <Button3D
                variant="secondary"
                size="md"
                onClick={() => setActiveExecutor(null)}
              >
                Close
              </Button3D>
              <Button3D
                variant="primary"
                size="md"
                href={activeExecutor.websiteUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>Official Website</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </Button3D>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
}
