import React from 'react';
import { useLocation } from 'react-router-dom';
import {
  PROMO_CONFIG,
  isAdEnabledRoute,
  shouldRenderPromoSlot,
} from '../../config/promoConfig';
import { AdPlaceholderBox } from './AdPlaceholderBox';

interface InlineAdBannerProps {
  slotId?: string;
  className?: string;
}

export function InlineAdBanner({ slotId = 'inline-banner', className = '' }: InlineAdBannerProps) {
  const { pathname } = useLocation();

  if (!isAdEnabledRoute(pathname)) {
    return null;
  }

  const show728 = shouldRenderPromoSlot(PROMO_CONFIG.banner728);
  const show468 = shouldRenderPromoSlot(PROMO_CONFIG.banner468);
  const show320 = shouldRenderPromoSlot(PROMO_CONFIG.banner320);

  if (!show728 && !show468 && !show320) {
    return null;
  }

  return (
    <aside
      aria-label="Sponsored banner"
      data-testid={`inline-ad-${slotId}`}
      className={`mx-auto flex w-full max-w-full justify-center overflow-hidden ${className}`}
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
            slotName="Sponsored Banner"
          />
        </div>
      )}

      {/* Tablet (640px - 767px): 468x60 */}
      {show468 && (
        <div className="hidden sm:flex md:hidden">
          <AdPlaceholderBox
            width={PROMO_CONFIG.banner468.width}
            height={PROMO_CONFIG.banner468.height}
            snippet={PROMO_CONFIG.banner468.snippet}
            adsterraKey={PROMO_CONFIG.banner468.adsterraKey}
            scriptSrc={PROMO_CONFIG.banner468.scriptSrc}
            slotName="Sponsored Banner"
            compact
          />
        </div>
      )}

      {/* Mobile (< 640px): 320x50 */}
      {show320 && (
        <div className="flex max-w-full sm:hidden">
          <AdPlaceholderBox
            width={PROMO_CONFIG.banner320.width}
            height={PROMO_CONFIG.banner320.height}
            snippet={PROMO_CONFIG.banner320.snippet}
            adsterraKey={PROMO_CONFIG.banner320.adsterraKey}
            scriptSrc={PROMO_CONFIG.banner320.scriptSrc}
            slotName="Sponsored"
            compact
          />
        </div>
      )}
    </aside>
  );
}
