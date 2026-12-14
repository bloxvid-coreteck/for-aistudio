import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import {
  ENABLE_LIVE_PROMO,
  PROMO_CONFIG,
  ensureSocialBarLoaded,
  extractScriptSrc,
  isAdEnabledRoute,
  shouldRenderPromoSlot,
  tryTriggerPopunder,
} from '../config/promoConfig';
import { SideSkyscraperAds, StickyBottomAd } from './ads';
import { BackgroundGrid } from './BackgroundGrid';
import { Footer } from './Footer';
import { Navbar } from './Navbar';
import { PremiumModal } from './PremiumModal';

interface LayoutProps {
  children: React.ReactNode;
  showHeroMosaic?: boolean;
}

export function Layout({ children, showHeroMosaic = false }: LayoutProps) {
  const { pathname } = useLocation();
  const adsEnabled = isAdEnabledRoute(pathname);
  const [stickyAdExpanded, setStickyAdExpanded] = useState(true);

  useEffect(() => {
    if (!adsEnabled || !ENABLE_LIVE_PROMO) return;
    ensureSocialBarLoaded();

    if (!extractScriptSrc(PROMO_CONFIG.popunderSrc)) return;
    const handleFirstInteraction = () => {
      tryTriggerPopunder();
    };
    document.addEventListener('click', handleFirstInteraction, { passive: true });
    return () => {
      document.removeEventListener('click', handleFirstInteraction);
    };
  }, [adsEnabled]);

  const showStickyBar =
    adsEnabled &&
    (shouldRenderPromoSlot(PROMO_CONFIG.banner728) ||
      shouldRenderPromoSlot(PROMO_CONFIG.banner320));

  return (
    <div className="relative flex min-h-screen flex-col bg-[#090C14] text-[#F8FAFC]">
      <BackgroundGrid showHeroMosaic={showHeroMosaic} />
      <Navbar />
      {adsEnabled && <SideSkyscraperAds />}
      <main className="relative z-10 flex-1">{children}</main>
      <div
        className={
          showStickyBar
            ? stickyAdExpanded
              ? 'bg-[#0B0F1A] pb-[70px] md:pb-[112px]'
              : 'bg-[#0B0F1A] pb-6'
            : ''
        }
      >
        <Footer />
      </div>
      {adsEnabled && (
        <StickyBottomAd
          expanded={stickyAdExpanded}
          onToggle={() => setStickyAdExpanded((prev) => !prev)}
        />
      )}
      <PremiumModal />
    </div>
  );
}
