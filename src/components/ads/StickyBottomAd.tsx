import React from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { PROMO_CONFIG, shouldRenderPromoSlot } from '../../config/promoConfig';
import { AdPlaceholderBox } from './AdPlaceholderBox';

interface StickyBottomAdProps {
  expanded: boolean;
  onToggle: () => void;
}

export function StickyBottomAd({ expanded, onToggle }: StickyBottomAdProps) {
  const show728 = shouldRenderPromoSlot(PROMO_CONFIG.banner728);
  const show320 = shouldRenderPromoSlot(PROMO_CONFIG.banner320);

  if (!show728 && !show320) {
    return null;
  }

  return (
    <aside
      aria-label="Sticky bottom advertisement"
      data-testid="sticky-bottom-ad"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex flex-col items-center"
    >
      {/* Centered Collapsible Chevron Tab directly above the sticky bar */}
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={expanded}
        aria-label={expanded ? 'Collapse bottom ad' : 'Expand bottom ad'}
        data-testid="sticky-ad-toggle"
        className="pointer-events-auto inline-flex h-6 items-center justify-center rounded-t-lg border-x border-t border-[#1E263D] bg-[#111625] px-4 text-[#94A3B8] shadow-[0_-6px_16px_rgba(0,0,0,0.45)] transition-colors hover:bg-[#192136] hover:text-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#60A5FA]"
      >
        {expanded ? (
          <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
        ) : (
          <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
        )}
      </button>

      {expanded && (
        <div
          data-testid="sticky-bottom-ad-body"
          className="pointer-events-auto flex w-full justify-center border-t border-[#1E263D] bg-[#0B0F1A]/95 px-2 py-1.5 backdrop-blur-sm shadow-[0_-10px_28px_rgba(0,0,0,0.65)] md:py-2"
        >
          {/* Desktop (>= 768px): 728x90 */}
          {show728 && (
            <div className="hidden md:flex">
              <AdPlaceholderBox
                width={PROMO_CONFIG.banner728.width}
                height={PROMO_CONFIG.banner728.height}
                snippet={PROMO_CONFIG.banner728.snippet}
                adsterraKey={PROMO_CONFIG.banner728.adsterraKey}
                scriptSrc={PROMO_CONFIG.banner728.scriptSrc}
                slotName="Sticky Leaderboard"
              />
            </div>
          )}

          {/* Mobile (< 768px): 320x50 */}
          {show320 && (
            <div className="flex max-w-full md:hidden">
              <AdPlaceholderBox
                width={PROMO_CONFIG.banner320.width}
                height={PROMO_CONFIG.banner320.height}
                snippet={PROMO_CONFIG.banner320.snippet}
                adsterraKey={PROMO_CONFIG.banner320.adsterraKey}
                scriptSrc={PROMO_CONFIG.banner320.scriptSrc}
                slotName="Sticky Banner"
                compact
              />
            </div>
          )}
        </div>
      )}
    </aside>
  );
}
