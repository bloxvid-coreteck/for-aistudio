export const ENABLE_LIVE_PROMO =
  typeof import.meta !== 'undefined' &&
  import.meta.env?.VITE_ENABLE_LIVE_PROMO === 'true';

export const ENABLE_LIVE_LOCKER =
  typeof import.meta !== 'undefined' &&
  import.meta.env?.VITE_ENABLE_LIVE_LOCKER === 'true';

export const SHOW_AD_PLACEHOLDERS = false;

export const POPUNDER_LAST_SHOWN_KEY = 'hx_popunder_last_shown_at';

export interface PromoSlotConfig {
  width: number;
  height: number;
  label: string;
  /** Paste the full Adsterra <script>...</script> snippet directly inside backticks */
  snippet?: string;
  /** Or paste just the 32-character Adsterra key */
  adsterraKey: string;
  /** Optional custom Adsterra invoke domain URL (e.g. https://bauval.org/22/<key>) */
  scriptSrc?: string;
}

export type AdBannerSlotConfig = PromoSlotConfig;

export interface PromoConfig {
  ENABLE_LIVE_PROMO: boolean;
  SHOW_AD_PLACEHOLDERS: boolean;
  banner728: PromoSlotConfig;
  banner468: PromoSlotConfig;
  banner320: PromoSlotConfig;
  skyscraper600: PromoSlotConfig;
  skyscraper300: PromoSlotConfig;
  skyscraper160x600: PromoSlotConfig;
  skyscraper160x300: PromoSlotConfig;
  /** Paste either the raw https:// URL OR the full <script src="..."></script> tag */
  socialBarSrc: string;
  /** Paste either the raw https:// URL OR the full <script src="..."></script> tag */
  popunderSrc: string;
  popunderCooldownMinutes: number;
}

const skyscraper600Slot: PromoSlotConfig = {
  width: 160,
  height: 600,
  label: '160 × 600 Skyscraper',
  snippet: '',
  adsterraKey: '2a46427aa5194c2372ba06295f0a5e0e',
  scriptSrc: 'https://bauval.org/22/2a46427aa5194c2372ba06295f0a5e0e',
};

const skyscraper300Slot: PromoSlotConfig = {
  width: 160,
  height: 300,
  label: '160 × 300 Compact Skyscraper',
  snippet: '',
  adsterraKey: '4608ba0488ab8cc598a89627cd0e6f51',
  scriptSrc: 'https://bauval.org/22/4608ba0488ab8cc598a89627cd0e6f51',
};

export const PROMO_CONFIG: PromoConfig = {
  ENABLE_LIVE_PROMO,
  SHOW_AD_PLACEHOLDERS,
  banner728: {
    width: 728,
    height: 90,
    label: '728 × 90 Leaderboard',
    snippet: '',
    adsterraKey: 'cef68e8b48d12616b363ffe1dfb1e6e5',
    scriptSrc: 'https://bauval.org/22/cef68e8b48d12616b363ffe1dfb1e6e5',
  },
  banner468: {
    width: 468,
    height: 60,
    label: '468 × 60 Tablet Banner',
    snippet: '',
    adsterraKey: 'a86898cc40543f5d076158d95083c3f2',
    scriptSrc: 'https://bauval.org/22/a86898cc40543f5d076158d95083c3f2',
  },
  banner320: {
    width: 320,
    height: 50,
    label: '320 × 50 Mobile Banner',
    snippet: '',
    adsterraKey: 'f0f2d3bac558025803c08f753ec46f86',
    scriptSrc: 'https://bauval.org/22/f0f2d3bac558025803c08f753ec46f86',
  },
  skyscraper600: skyscraper600Slot,
  skyscraper300: skyscraper300Slot,
  skyscraper160x600: skyscraper600Slot,
  skyscraper160x300: skyscraper300Slot,
  socialBarSrc: 'https://bauval.org/14/9958885970ce6fcc37b137aef73f8d4f',
  popunderSrc: 'https://abscloud.org/1/d9452777443cc0ce83edc1fab0ba0d48',
  popunderCooldownMinutes: 30,
};

export const ADS_CONFIG = PROMO_CONFIG;

export function isValidAdsterraKey(key: string): boolean {
  return /^[a-zA-Z0-9_-]{8,64}$/.test(key.trim());
}

export function isValidPromoScriptSrc(src: string): boolean {
  const trimmed = src.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

/**
 * Extracts and validates an http(s) script URL whether the user pasted
 * a raw URL or a full `<script ... src="https://..."></script>` tag.
 */
export function extractScriptSrc(input?: string): string {
  const trimmed = (input || '').trim();
  if (!trimmed) return '';
  const srcMatch = trimmed.match(/\bsrc\s*=\s*['"]([^'"]+)['"]/i);
  const candidate = (srcMatch ? srcMatch[1] : trimmed).trim();
  return isValidPromoScriptSrc(candidate) ? candidate : '';
}

export interface ResolvedAdsterraSlot {
  key: string;
  scriptSrc: string;
  isConfigured: boolean;
}

/**
 * Resolves an Adsterra banner slot from either:
 * 1) Full pasted HTML `snippet`, or
 * 2) Explicit `adsterraKey` + optional custom `scriptSrc`
 */
export function resolveAdsterraSlot(
  slot: Pick<PromoSlotConfig, 'snippet' | 'adsterraKey' | 'scriptSrc'>
): ResolvedAdsterraSlot {
  const snippet = (slot.snippet || '').trim();
  const snippetKeyMatch = snippet.match(
    /['"]?key['"]?\s*:\s*['"]([a-zA-Z0-9_-]{8,64})['"]/i
  );
  const snippetSrc = snippet ? extractScriptSrc(snippet) : '';

  const rawKey = (slot.adsterraKey || '').trim() || (snippetKeyMatch?.[1] || '').trim();
  const key = isValidAdsterraKey(rawKey) ? rawKey : '';

  const explicitSrc = extractScriptSrc(slot.scriptSrc);
  const scriptSrc =
    explicitSrc ||
    snippetSrc ||
    (key ? `https://www.highperformanceformat.com/${encodeURIComponent(key)}/invoke.js` : '');

  return {
    key,
    scriptSrc,
    isConfigured: Boolean(scriptSrc),
  };
}

export function shouldRenderPromoSlot(
  slot: PromoSlotConfig,
  livePromo: boolean = ENABLE_LIVE_PROMO,
  showPlaceholders: boolean = PROMO_CONFIG.SHOW_AD_PLACEHOLDERS
): boolean {
  if (showPlaceholders) return true;
  if (!livePromo) return false;
  return resolveAdsterraSlot(slot).isConfigured;
}

/**
 * Ads are strictly restricted to /discover, /script/:slug, and /executor.
 * Never shown on Home (/), About Us, /admin, /studio, or Creator Profiles.
 */
export function isAdEnabledRoute(pathname: string): boolean {
  const normalized = pathname.trim().toLowerCase().replace(/\/+$/, '') || '/';
  if (normalized === '/discover' || normalized === '/executor') {
    return true;
  }
  return /^\/script\/[^/]+$/.test(normalized);
}

export function getSafeLocalStorage(): Storage | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function canTriggerPopunder(
  nowMs: number = Date.now(),
  cooldownMinutes: number = PROMO_CONFIG.popunderCooldownMinutes,
  storage?: Pick<Storage, 'getItem'> | null
): boolean {
  const resolvedStorage = storage === undefined ? getSafeLocalStorage() : storage;
  if (!resolvedStorage) return false;
  const safeCooldownMs = Math.max(1, cooldownMinutes) * 60_000;
  try {
    const raw = resolvedStorage.getItem(POPUNDER_LAST_SHOWN_KEY);
    if (!raw) return true;
    const lastTs = Number(raw);
    if (!Number.isFinite(lastTs) || lastTs <= 0) return true;
    return nowMs - lastTs >= safeCooldownMs;
  } catch {
    return false;
  }
}

export function recordPopunderTriggered(
  nowMs: number = Date.now(),
  storage?: Pick<Storage, 'setItem'> | null
): void {
  const resolvedStorage = storage === undefined ? getSafeLocalStorage() : storage;
  if (!resolvedStorage) return;
  try {
    resolvedStorage.setItem(POPUNDER_LAST_SHOWN_KEY, String(nowMs));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export function tryTriggerPopunder(nowMs: number = Date.now()): boolean {
  const resolvedSrc = extractScriptSrc(PROMO_CONFIG.popunderSrc);
  if (!ENABLE_LIVE_PROMO || typeof document === 'undefined' || !resolvedSrc) {
    return false;
  }
  if (!canTriggerPopunder(nowMs, PROMO_CONFIG.popunderCooldownMinutes)) {
    return false;
  }

  recordPopunderTriggered(nowMs);
  const existing = document.querySelector<HTMLScriptElement>('script[data-hx-ad="popunder"]');
  if (!existing) {
    const script = document.createElement('script');
    script.src = resolvedSrc;
    script.async = true;
    script.dataset.hxAd = 'popunder';
    document.body.appendChild(script);
  }
  return true;
}

export function ensureSocialBarLoaded(): boolean {
  const resolvedSrc = extractScriptSrc(PROMO_CONFIG.socialBarSrc);
  if (!ENABLE_LIVE_PROMO || typeof document === 'undefined' || !resolvedSrc) {
    return false;
  }
  if (document.querySelector('script[data-hx-ad="social-bar"]')) {
    return true;
  }
  const script = document.createElement('script');
  script.src = resolvedSrc;
  script.async = true;
  script.dataset.hxAd = 'social-bar';
  document.body.appendChild(script);
  return true;
}
