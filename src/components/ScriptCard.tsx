import React from 'react';
import { Link } from 'react-router-dom';
import { BadgeCheck, Clock, Download, KeyRound, ThumbsUp } from 'lucide-react';
import type { ScriptBadgeType, ScriptItem } from '../types/haxscripts';
import { getApprovalStats, getGameSlug } from '../utils/filters';
import { ScriptThumbnail } from './ScriptThumbnail';

interface ScriptCardProps {
  script: ScriptItem;
  index?: number;
  ctaLabel?: string;
  previewOnly?: boolean;
}

const BADGE_STYLES: Record<ScriptBadgeType, string> = {
  'NO KEY': 'bg-[#10B981] text-[#052E1E]',
  NEW: 'bg-[#4361EE] text-white',
  TRENDING: 'bg-[#F59E0B] text-[#2B1700]',
  TOP: 'bg-[#6366F1] text-white',
  UPDATED: 'bg-[#0EA5E9] text-[#04243B]',
};

export function ScriptCard({
  script,
  index = 0,
  previewOnly = false,
}: ScriptCardProps) {
  const preventIfPreview = previewOnly
    ? (e: React.MouseEvent) => e.preventDefault()
    : undefined;

  const displayAuthorName = script.authorName
    .replace(/\s*-\s*(ADMIN|Partner)$/i, '')
    .trim();

  const { approvalPercent } = getApprovalStats(script.likes, script.dislikes);
  const gameSlug = getGameSlug(script.gameName);

  return (
    <article
      className="group animate-card-in flex flex-col rounded-2xl bg-[#141A29] p-2.5 shadow-[0_12px_28px_rgba(0,0,0,0.48)] transition-all duration-200 ease-out hover:-translate-y-1.5 hover:bg-[#192136] hover:shadow-[0_16px_36px_rgba(0,0,0,0.62)]"
      style={{ animationDelay: `${Math.min(index, 7) * 45}ms` }}
    >
      {/* 16:9 Thumbnail Frame */}
      <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-[#0B101D]">
        <Link
          to={`/script/${script.slug}`}
          onClick={preventIfPreview}
          className="block h-full w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA]"
          aria-label={`Open ${script.title}`}
        >
          <ScriptThumbnail
            script={script}
            className="transition-transform duration-300 ease-out group-hover:scale-105"
          />

          {/* Solid Borderless Top-Left Timestamp Pill */}
          <span className="absolute top-2.5 left-2.5 inline-flex items-center gap-1 rounded-full bg-[#0B0F19] px-2.5 py-0.5 text-[11px] font-medium text-[#E2E8F0] tabular-nums shadow-sm">
            <Clock className="h-3 w-3 text-[#60A5FA]" aria-hidden="true" />
            <span>{script.timeAgo}</span>
          </span>

          {/* Solid Borderless Top-Right Key / Status Pill */}
          {!script.keyless ? (
            <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-[#0B0F19] px-2.5 py-0.5 text-[11px] font-bold text-white shadow-sm">
              <KeyRound className="h-3 w-3 text-[#FACC15]" aria-hidden="true" />
              <span>Key</span>
            </span>
          ) : (
            <span
              className={`absolute top-2.5 right-2.5 inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold tracking-wide shadow-sm ${BADGE_STYLES[script.badge]}`}
            >
              {script.badge}
            </span>
          )}
        </Link>

        {/* Seamless Connected Bottom-Left Game Tab */}
        <Link
          to={`/game/${gameSlug}`}
          onClick={(e) => {
            if (previewOnly) {
              e.preventDefault();
              return;
            }
            e.stopPropagation();
          }}
          className="absolute bottom-0 left-0 z-10 inline-flex max-w-[85%] items-center truncate rounded-tr-xl bg-[#141A29] px-2.5 py-1 text-[11px] font-semibold text-white transition-colors duration-200 hover:text-[#60A5FA] group-hover:bg-[#192136] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA]"
        >
          {script.gameName}
        </Link>
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col justify-between px-1.5 pt-3 pb-1.5">
        <Link
          to={`/script/${script.slug}`}
          onClick={preventIfPreview}
          className="line-clamp-2 min-h-[2.75rem] text-[15px] font-bold leading-snug text-[#F8FAFC] transition-colors group-hover:text-[#93C5FD] focus-visible:outline-none focus-visible:underline"
        >
          {script.title}
        </Link>

        {/* Author + Inline Stats Row (no divider line) */}
        <div className="mt-3 flex items-center justify-between gap-2">
          <Link
            to={`/creator/${script.authorSlug}`}
            onClick={preventIfPreview}
            className="inline-flex min-w-0 flex-1 items-center gap-1.5 text-xs font-medium text-[#94A3B8] transition-colors hover:text-white"
          >
            <span className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#1E263D] text-[10px] font-bold text-[#60A5FA]">
              {script.authorRole === 'ADMIN' ? 'HS' : displayAuthorName.slice(0, 2).toUpperCase()}
            </span>
            <span className="truncate">{displayAuthorName}</span>
            <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-[#3B82F6]" aria-hidden="true" />
          </Link>

          <div className="flex shrink-0 items-center gap-2.5 text-xs font-medium text-[#94A3B8] tabular-nums">
            <span className="inline-flex items-center gap-1">
              <Download className="h-3.5 w-3.5 text-[#60A5FA]" aria-hidden="true" />
              <span>{script.downloadsLabel}</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <ThumbsUp className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
              <span>{approvalPercent}%</span>
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}
