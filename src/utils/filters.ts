import type {
  AdminTimeframe,
  AnalyticsLogEntry,
  CreatorProfile,
  ExecutorItem,
  ExecutorPlatformFilter,
  NewScriptInput,
  ScriptBadgeType,
  ScriptFilterTab,
  ScriptItem,
  ScriptUnlockFlow,
  ScriptVoteType,
  UnlockTaskAction,
  UnlockTaskItem,
  UnlockTaskPlatform,
} from '../types/haxscripts';

export const UNLOCKED_SCRIPTS_STORAGE_KEY = 'hx_unlocked_scripts';
export const SCRIPT_VOTES_STORAGE_KEY = 'hx_script_votes';
export const INSTALL_DEDUP_STORAGE_KEY = 'hx_install_dedup';
export const CLICK_DEDUP_STORAGE_KEY = 'hx_click_dedup';
export const DEFAULT_DISCORD_INVITE_URL = 'https://discord.com/invite/DKRzMkHTkq';

export const PLATFORM_ACTIONS_MAP: Record<UnlockTaskPlatform, UnlockTaskAction[]> = {
  YouTube: ['Subscribe', 'Like Video', 'Like & Comment'],
  Discord: ['Join Server'],
  Roblox: ['Follow User', 'Join Group'],
  TikTok: ['Follow', 'Like Video'],
};

export function getDefaultUnlockTasks(script?: Pick<ScriptItem, 'sub2UnlockLinks'>): UnlockTaskItem[] {
  return [
    {
      id: 'task-yt-sub',
      platform: 'YouTube',
      action: 'Subscribe',
      url: script?.sub2UnlockLinks?.youtubeUrl || 'https://www.youtube.com/@HaxScripts',
    },
    {
      id: 'task-dc-join',
      platform: 'Discord',
      action: 'Join Server',
      url: script?.sub2UnlockLinks?.discordUrl || DEFAULT_DISCORD_INVITE_URL,
    },
    {
      id: 'task-yt-like',
      platform: 'YouTube',
      action: 'Like Video',
      url: script?.sub2UnlockLinks?.likeVideoUrl || 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    },
  ];
}

export function getEffectiveUnlockTasks(
  script: Pick<ScriptItem, 'unlockTasks' | 'sub2UnlockLinks'>
): UnlockTaskItem[] {
  if (script.unlockTasks && script.unlockTasks.length > 0) {
    return script.unlockTasks;
  }
  return getDefaultUnlockTasks(script);
}

export function getUnlockTaskButtonLabel(
  task: UnlockTaskItem,
  loading: boolean
): string {
  if (loading) {
    switch (task.platform) {
      case 'YouTube':
        return `Verifying YouTube ${task.action}...`;
      case 'Discord':
        return 'Checking Discord Membership...';
      case 'Roblox':
        return `Verifying Roblox ${task.action}...`;
      case 'TikTok':
        return `Verifying TikTok ${task.action}...`;
    }
  }

  switch (task.platform) {
    case 'YouTube':
      return task.action === 'Subscribe'
        ? 'Subscribe on YouTube'
        : task.action === 'Like Video'
        ? 'Like the Video'
        : 'Like & Comment on YouTube';
    case 'Discord':
      return 'Join Discord Server';
    case 'Roblox':
      return task.action === 'Join Group'
        ? 'Join Roblox Group'
        : 'Follow on Roblox';
    case 'TikTok':
      return task.action === 'Follow'
        ? 'Follow on TikTok'
        : 'Like TikTok Video';
  }
}

export function slugifyText(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function getGameSlug(gameName: string): string {
  return slugifyText(gameName) || 'roblox';
}

const KNOWN_GAME_ROBLOX_URLS: Record<string, string> = {
  'blox-fruits': 'https://www.roblox.com/games/2753915549/Blox-Fruits',
  '1-bow-forge': 'https://www.roblox.com/discover?Keyword=%2B1%20Bow%20Forge',
  'throw-food-for-animals': 'https://www.roblox.com/discover?Keyword=Throw%20Food%20For%20Animals',
  'expedition-antarctica': 'https://www.roblox.com/games/2693023319/Expedition-Antarctica',
  'ant-evolution': 'https://www.roblox.com/discover?Keyword=Ant%20Evolution',
  'emergency-hamburg': 'https://www.roblox.com/games/7711635737/Emergency-Hamburg',
  '99-nights-in-the-forest': 'https://www.roblox.com/discover?Keyword=99%20Nights%20in%20the%20Forest',
  'blade-ball': 'https://www.roblox.com/games/13772394625/Blade-Ball',
  'murder-mystery-2': 'https://www.roblox.com/games/142823291/Murder-Mystery-2',
  doors: 'https://www.roblox.com/games/6516141723/DOORS',
};

export function getGameRobloxUrl(gameName: string): string {
  const slug = getGameSlug(gameName);
  if (KNOWN_GAME_ROBLOX_URLS[slug]) {
    return KNOWN_GAME_ROBLOX_URLS[slug];
  }
  return `https://www.roblox.com/discover?Keyword=${encodeURIComponent(gameName.trim() || 'Roblox')}`;
}

export interface GameSummaryData {
  gameName: string;
  gameSlug: string;
  scripts: ScriptItem[];
  totalScripts: number;
  totalInstalls: number;
  totalInstallsLabel: string;
  keylessCount: number;
  heroScript: ScriptItem | null;
}

export function getGameScriptsSummary(
  scripts: ScriptItem[],
  gameSlug: string
): GameSummaryData | null {
  const normalizedTarget = slugifyText(gameSlug);
  const matching = scripts.filter(
    (s) => getGameSlug(s.gameName) === normalizedTarget
  );

  if (matching.length === 0) {
    return null;
  }

  const sortedByInstalls = [...matching].sort(
    (a, b) => b.downloadsCount - a.downloadsCount
  );
  const totalInstalls = matching.reduce((sum, s) => sum + s.downloadsCount, 0);
  const keylessCount = matching.filter((s) => s.keyless).length;
  const heroScript =
    sortedByInstalls.find((s) => Boolean(s.thumbnailUrl)) ?? sortedByInstalls[0];

  return {
    gameName: matching[0].gameName,
    gameSlug: getGameSlug(matching[0].gameName),
    scripts: matching,
    totalScripts: matching.length,
    totalInstalls,
    totalInstallsLabel: formatCompactCount(totalInstalls),
    keylessCount,
    heroScript,
  };
}

export function normalizeSeoTag(raw: string): string | null {
  const cleaned = raw
    .trim()
    .replace(/^#+/, '')
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/^-+|-+$/g, '');
  if (!cleaned) return null;
  return `#${cleaned}`;
}

export function isValidHttpUrl(value: string): boolean {
  const trimmed = value.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return (
      (parsed.protocol === 'http:' || parsed.protocol === 'https:') &&
      parsed.hostname.includes('.')
    );
  } catch {
    return false;
  }
}

export function getSafeHttpUrl(
  raw: string | undefined | null,
  fallback: string = DEFAULT_DISCORD_INVITE_URL
): string {
  if (raw && isValidHttpUrl(raw)) {
    return raw.trim();
  }
  return fallback;
}

function getSafeBrowserStorage(): Storage | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function shouldTrackActionWithinWindow(
  storageKey: string,
  itemKey: string,
  windowMs: number = 86_400_000,
  nowMs: number = Date.now(),
  storage?: Pick<Storage, 'getItem'> | null
): boolean {
  const resolved = storage === undefined ? getSafeBrowserStorage() : storage;
  if (!resolved) return true;
  try {
    const raw = resolved.getItem(storageKey);
    if (!raw) return true;
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object') return true;
    const lastTs = Number(parsed[itemKey]);
    if (!Number.isFinite(lastTs) || lastTs <= 0) return true;
    return nowMs - lastTs >= Math.max(1, windowMs);
  } catch {
    return true;
  }
}

export function recordTrackedAction(
  storageKey: string,
  itemKey: string,
  nowMs: number = Date.now(),
  storage?: Pick<Storage, 'getItem' | 'setItem'> | null
): void {
  const resolved = storage === undefined ? getSafeBrowserStorage() : storage;
  if (!resolved) return;
  try {
    const raw = resolved.getItem(storageKey);
    const parsed = raw ? (JSON.parse(raw) as Record<string, number>) : {};
    const map = parsed && typeof parsed === 'object' ? { ...parsed } : {};
    map[itemKey] = nowMs;
    resolved.setItem(storageKey, JSON.stringify(map));
  } catch {
    // Ignore storage quota or sandbox errors
  }
}

export function validateScriptStep1(title: string, gameName: string): {
  valid: boolean;
  errors: { title?: string; gameName?: string };
} {
  const errors: { title?: string; gameName?: string } = {};
  if (!title.trim()) {
    errors.title = 'Script Title is required before proceeding.';
  }
  if (!gameName.trim()) {
    errors.gameName = 'Roblox Game Name is required before proceeding.';
  }
  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateScriptStep2(luaCode: string, description: string): {
  valid: boolean;
  errors: { luaCode?: string; description?: string };
} {
  const errors: { luaCode?: string; description?: string } = {};
  if (!luaCode.trim()) {
    errors.luaCode = 'Lua Script Code is required before proceeding.';
  }
  if (!description.trim()) {
    errors.description = 'Overview & SEO Description is required before proceeding.';
  }
  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function validateScriptStep3(
  unlockFlow: ScriptUnlockFlow,
  unlockTasks: UnlockTaskItem[]
): {
  valid: boolean;
  error?: string;
} {
  const requiresSub2Unlock = unlockFlow === 'sub2unlock-ogads' || unlockFlow === 'sub2unlock';
  if (!requiresSub2Unlock) {
    return { valid: true };
  }
  if (unlockTasks.length === 0) {
    return {
      valid: false,
      error: 'Add at least 1 Sub2Unlock task with a valid URL before publishing.',
    };
  }
  const hasValidTask = unlockTasks.some((task) => isValidHttpUrl(task.url));
  const allValidUrls = unlockTasks.every((task) => isValidHttpUrl(task.url));
  if (!hasValidTask || !allValidUrls) {
    return {
      valid: false,
      error: 'Every Sub2Unlock task must have a valid https:// URL.',
    };
  }
  return { valid: true };
}

export function formatCompactCount(value: number): string {
  if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
  if (value >= 1000) return `${(value / 1000).toFixed(1)}k`;
  return String(Math.max(0, Math.round(value)));
}

export interface ScriptInstallMetric {
  installsCount: number;
  installsLabel: string;
  getScriptClicks: number;
  convPercent: number;
}

export function getScriptInstallMetric(
  script: Pick<ScriptItem, 'downloadsCount' | 'timeAgo' | 'unlockFlow' | 'likes' | 'dislikes'>,
  timeframe: AdminTimeframe
): ScriptInstallMetric {
  const base = Math.max(1, script.downloadsCount);
  const ageText = script.timeAgo.toLowerCase();
  const isVeryRecent =
    ageText.includes('just now') ||
    ageText.includes('updated') ||
    ageText.includes('h ago') ||
    /^[1-6]d ago/.test(ageText);

  const multiplier =
    timeframe === 'all'
      ? 1
      : timeframe === '30d'
      ? isVeryRecent
        ? 0.92
        : 0.68
      : isVeryRecent
      ? 0.56
      : 0.24;

  const installsCount = Math.max(1, Math.round(base * multiplier));

  const flow = script.unlockFlow || 'sub2unlock-ogads';
  const baseConv =
    flow === 'direct'
      ? 92
      : flow === 'sub2unlock'
      ? 74
      : flow === 'ogads'
      ? 58
      : 49;

  const approval = getApprovalStats(script.likes, script.dislikes).approvalPercent;
  const timeframeAdjust = timeframe === '7d' ? 2 : timeframe === '30d' ? 1 : 0;
  const convPercent = Math.min(
    98,
    Math.max(24, Math.round(baseConv + (approval - 90) * 0.6 + timeframeAdjust))
  );

  const getScriptClicks = Math.max(
    installsCount,
    Math.round(installsCount / (convPercent / 100))
  );

  return {
    installsCount,
    installsLabel: formatCompactCount(installsCount),
    getScriptClicks,
    convPercent,
  };
}

export function getTimeframeTotalInstalls(
  scripts: ScriptItem[],
  timeframe: AdminTimeframe
): number {
  return scripts.reduce(
    (sum, item) => sum + getScriptInstallMetric(item, timeframe).installsCount,
    0
  );
}

export function getApprovalStats(
  likes: number,
  dislikes: number
): { approvalPercent: number; totalVotes: number } {
  const safeLikes = Math.max(0, likes);
  const safeDislikes = Math.max(0, dislikes);
  const totalVotes = safeLikes + safeDislikes;
  const approvalPercent =
    totalVotes === 0 ? 100 : Math.round((safeLikes / totalVotes) * 100);
  return { approvalPercent, totalVotes };
}

export function filterAndSearchScripts(
  scripts: ScriptItem[],
  filter: ScriptFilterTab,
  query: string,
  creatorSlug?: string
): ScriptItem[] {
  const normalizedQuery = query.trim().toLowerCase();

  const filtered = scripts.filter((item) => {
    if (creatorSlug && item.authorSlug !== creatorSlug) {
      return false;
    }

    if (filter === 'No Key' && !item.keyless) {
      return false;
    }
    if (filter === 'Verified' && !item.verified) {
      return false;
    }

    if (normalizedQuery) {
      const hay = `${item.title} ${item.gameName} ${item.authorName} ${item.badge}`.toLowerCase();
      if (!hay.includes(normalizedQuery)) {
        return false;
      }
    }

    return true;
  });

  if (filter === 'Top Rated') {
    return [...filtered].sort((a, b) => {
      const aTop = a.badge === 'TOP' || a.statusBadge === 'TOP' ? 1 : 0;
      const bTop = b.badge === 'TOP' || b.statusBadge === 'TOP' ? 1 : 0;
      if (bTop !== aTop) return bTop - aTop;
      const aPct = getApprovalStats(a.likes, a.dislikes).approvalPercent;
      const bPct = getApprovalStats(b.likes, b.dislikes).approvalPercent;
      return bPct - aPct || b.likes - a.likes || b.downloadsCount - a.downloadsCount;
    });
  }

  if (filter === 'Trending') {
    return [...filtered].sort((a, b) => {
      const aPinned = a.badge === 'TRENDING' || a.statusBadge === 'TRENDING' ? 1 : 0;
      const bPinned = b.badge === 'TRENDING' || b.statusBadge === 'TRENDING' ? 1 : 0;
      if (bPinned !== aPinned) return bPinned - aPinned;
      const aRecent = a.sevenDayInstalls ?? a.downloadsCount;
      const bRecent = b.sevenDayInstalls ?? b.downloadsCount;
      return bRecent - aRecent || b.downloadsCount - a.downloadsCount;
    });
  }

  return [...filtered].sort((a, b) => b.createdAtEpoch - a.createdAtEpoch);
}

export function filterExecutors(
  executors: ExecutorItem[],
  platform: ExecutorPlatformFilter
): ExecutorItem[] {
  if (platform === 'All Platforms') {
    return executors;
  }
  if (platform === 'Keyless') {
    return executors.filter((exec) => exec.keyless);
  }
  return executors.filter((exec) => exec.platforms.includes(platform));
}

export function validateNewScriptInput(input: NewScriptInput): {
  valid: boolean;
  errors: Partial<Record<keyof NewScriptInput, string>>;
} {
  const errors: Partial<Record<keyof NewScriptInput, string>> = {};

  if (!input.title.trim() || input.title.trim().length < 4) {
    errors.title = 'Enter a descriptive script title (at least 4 characters).';
  }
  if (!input.gameName.trim() || input.gameName.trim().length < 2) {
    errors.gameName = 'Enter a Roblox game name.';
  }
  if (!input.luaCode.trim() || input.luaCode.trim().length < 10) {
    errors.luaCode = 'Provide valid Lua script code (at least 10 characters).';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function parseSeoTagsInput(
  seoTagsText: string | undefined,
  gameName: string,
  keyless: boolean
): string[] {
  const manual = (seoTagsText || '')
    .split(/[\s,]+/)
    .map((tag) => normalizeSeoTag(tag))
    .filter((tag): tag is string => Boolean(tag));

  if (manual.length > 0) {
    return Array.from(new Set(manual));
  }

  return [
    `#${slugifyText(gameName) || 'roblox'}`,
    keyless ? '#keyless' : '#key-system',
    '#verified',
  ];
}

export function resolveScriptBadge(
  badge: ScriptBadgeType | 'NONE',
  keyless: boolean
): ScriptBadgeType {
  if (badge === 'NONE') {
    return keyless ? 'NO KEY' : 'UPDATED';
  }
  return badge;
}

export function normalizeTestedExecutors(selected?: string[]): string[] {
  if (!selected || selected.length === 0) {
    return ['Untested'];
  }
  const clean = selected.map((item) => item.trim()).filter(Boolean);
  return clean.length > 0 ? clean : ['Untested'];
}

export function createScriptFromDraft(
  input: NewScriptInput,
  existingSlugs: string[]
): ScriptItem {
  const baseSlug = slugifyText(input.title) || `script-${Date.now()}`;
  let uniqueSlug = baseSlug;
  let counter = 2;
  while (existingSlugs.includes(uniqueSlug)) {
    uniqueSlug = `${baseSlug}-${counter}`;
    counter += 1;
  }

  const parsedFeatures = (input.featuresText || '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  const testedExecutors = normalizeTestedExecutors(input.testedExecutors);
  const resolvedBadge = resolveScriptBadge(input.badge, input.keyless);
  const resolvedSeoTags =
    input.seoTags && input.seoTags.length > 0
      ? input.seoTags
      : parseSeoTagsInput(input.seoTagsText, input.gameName, input.keyless);

  const testerSummary =
    testedExecutors[0] === 'Untested'
      ? 'verified community testing'
      : testedExecutors.slice(0, 2).join(' and ');

  return {
    id: `script-${Date.now()}`,
    slug: uniqueSlug,
    title: input.title.trim(),
    gameName: input.gameName.trim(),
    timeAgo: 'Just now',
    createdAtEpoch: Date.now(),
    badge: resolvedBadge,
    patched: Boolean(input.patched),
    keyless: input.keyless,
    verified: input.verified ?? true,
    trending: resolvedBadge === 'TRENDING' || resolvedBadge === 'TOP',
    likes: 1,
    dislikes: 0,
    downloadsCount: 1,
    downloadsLabel: 'New',
    authorName: input.authorName?.trim() || 'HaxScripts - ADMIN',
    authorSlug: input.authorSlug?.trim() || 'vyntrix',
    authorRole: input.authorRole || 'ADMIN',
    unlockFlow: input.unlockFlow || 'sub2unlock-ogads',
    unlockTasks: input.unlockTasks,
    sub2UnlockLinks: input.sub2UnlockLinks,
    seoTags: resolvedSeoTags,
    thumbnailUrl: input.thumbnailUrl.trim() || undefined,
    thumbnailTheme: 'blox-fruits',
    testedExecutors,
    features:
      parsedFeatures.length > 0
        ? parsedFeatures
        : ['Auto Farm & Quest Loop', 'Anti-AFK Protection', 'Clean Toggle UI'],
    description:
      input.description?.trim() ||
      `Verified community release for ${input.gameName.trim()}, packaged for ${testerSummary} with low memory overhead.`,
    luaCode: input.luaCode.trim(),
  };
}

export type UnlockModalStepId = 'sub2unlock' | 'ogads' | 'unlocked';

export function getUnlockStepsForFlow(flow: ScriptUnlockFlow = 'sub2unlock-ogads'): UnlockModalStepId[] {
  if (flow === 'direct') {
    return ['unlocked'];
  }
  if (flow === 'sub2unlock') {
    return ['sub2unlock', 'unlocked'];
  }
  if (flow === 'ogads') {
    return ['ogads', 'unlocked'];
  }
  return ['sub2unlock', 'ogads', 'unlocked'];
}

export function computeVoteTransition(
  likes: number,
  dislikes: number,
  currentVote: ScriptVoteType | null,
  nextVote: ScriptVoteType
): { likes: number; dislikes: number; vote: ScriptVoteType | null } {
  let nextLikes = Math.max(0, likes);
  let nextDislikes = Math.max(0, dislikes);

  if (currentVote === nextVote) {
    if (nextVote === 'like') {
      nextLikes = Math.max(0, nextLikes - 1);
    } else {
      nextDislikes = Math.max(0, nextDislikes - 1);
    }
    return { likes: nextLikes, dislikes: nextDislikes, vote: null };
  }

  if (currentVote === 'like') {
    nextLikes = Math.max(0, nextLikes - 1);
  } else if (currentVote === 'dislike') {
    nextDislikes = Math.max(0, nextDislikes - 1);
  }

  if (nextVote === 'like') {
    nextLikes += 1;
  } else {
    nextDislikes += 1;
  }

  return { likes: nextLikes, dislikes: nextDislikes, vote: nextVote };
}

const LEGACY_STATIC_PATH_MAP: Record<string, string> = {
  '/p/discover.html': '/discover',
  '/p/executor.html': '/executor',
  '/p/executors.html': '/executor',
  '/p/about-us.html': '/about-us',
  '/p/vyntrix.html': '/creator/vyntrix',
  '/p/morynno.html': '/creator/morynno',
};

export function mapLegacyStaticPath(pathname: string): string | null {
  const normalized = pathname.trim().toLowerCase().replace(/\/+$/, '');
  return LEGACY_STATIC_PATH_MAP[normalized] ?? null;
}

const STOP_SEGMENTS = new Set(['p', 'script', 'scripts', 'post', 'posts', 'blog', 'roblox']);

export function extractKeywordsFromLegacyPath(pathname: string): {
  displayTitle: string;
  keywords: string[];
} {
  const segments = pathname
    .split('/')
    .map((s) => s.trim())
    .filter(Boolean);

  const meaningfulSegments = segments.filter((seg, idx) => {
    const lower = seg.toLowerCase();
    if (/^\d{2,4}$/.test(lower) && idx < segments.length - 1) return false;
    if (STOP_SEGMENTS.has(lower) && idx < segments.length - 1) return false;
    return true;
  });

  const targetSegment =
    meaningfulSegments[meaningfulSegments.length - 1] || segments[segments.length - 1] || '';

  const cleaned = targetSegment
    .replace(/\.(html?|php|aspx)$/i, '')
    .replace(/[^a-zA-Z0-9]+/g, ' ')
    .trim();

  if (!cleaned) {
    return {
      displayTitle: 'Roblox Script Archive',
      keywords: [],
    };
  }

  const rawWords = cleaned
    .split(/\s+/)
    .map((w) => w.trim())
    .filter((w) => w.length >= 2);

  const keywords = Array.from(new Set(rawWords.map((w) => w.toLowerCase())));
  const displayTitle = rawWords
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(' ');

  return {
    displayTitle: displayTitle || 'Roblox Script Archive',
    keywords,
  };
}

export function findRescuedScripts(
  scripts: ScriptItem[],
  keywords: string[],
  limit = 4
): ScriptItem[] {
  if (scripts.length === 0) return [];

  if (keywords.length === 0) {
    return [...scripts]
      .sort((a, b) => b.downloadsCount - a.downloadsCount)
      .slice(0, limit);
  }

  const scored = scripts.map((script) => {
    const titleLower = script.title.toLowerCase();
    const gameLower = script.gameName.toLowerCase();
    const tagsLower = (script.seoTags || []).join(' ').toLowerCase();
    const descLower = script.description.toLowerCase();

    let score = 0;
    for (const kw of keywords) {
      if (gameLower.includes(kw)) score += 4;
      if (titleLower.includes(kw)) score += 3;
      if (tagsLower.includes(kw)) score += 2;
      if (descLower.includes(kw)) score += 1;
    }

    return { script, score };
  });

  const matched = scored
    .filter((item) => item.score > 0)
    .sort(
      (a, b) =>
        b.score - a.score || b.script.downloadsCount - a.script.downloadsCount
    )
    .map((item) => item.script);

  if (matched.length >= limit) {
    return matched.slice(0, limit);
  }

  const seenIds = new Set(matched.map((s) => s.id));
  const fallback = [...scripts]
    .filter((s) => !seenIds.has(s.id))
    .sort((a, b) => b.createdAtEpoch - a.createdAtEpoch);

  return [...matched, ...fallback].slice(0, limit);
}

export interface PaginationResult<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  startIndex: number;
  endIndex: number;
  rangeLabel: string;
}

export function paginateItems<T>(
  items: T[],
  requestedPage: number,
  pageSize: number
): PaginationResult<T> {
  const safePageSize = Math.max(1, Math.floor(pageSize) || 5);
  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / safePageSize));
  const page = Math.min(Math.max(1, Math.floor(requestedPage) || 1), totalPages);

  if (totalItems === 0) {
    return {
      items: [],
      page: 1,
      pageSize: safePageSize,
      totalItems: 0,
      totalPages: 1,
      startIndex: 0,
      endIndex: 0,
      rangeLabel: '0 of 0',
    };
  }

  const startIndex = (page - 1) * safePageSize;
  const endIndex = Math.min(startIndex + safePageSize, totalItems);
  return {
    items: items.slice(startIndex, endIndex),
    page,
    pageSize: safePageSize,
    totalItems,
    totalPages,
    startIndex,
    endIndex,
    rangeLabel: `${startIndex + 1} – ${endIndex} of ${totalItems}`,
  };
}

export interface AnalyticsSeriesPoint {
  date: string;
  label: string;
  views: number;
  clicks: number;
  payout: number;
}

export interface AnalyticsKpiSummary {
  totalViews: number;
  totalClicks: number;
  totalPayouts: number;
  unpaidBalances: number;
}

const MONTH_ABBR = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];

export function formatShortChartDate(isoDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) return isoDate;
  const monthIdx = Number(match[2]) - 1;
  const day = Number(match[3]);
  const monthLabel = MONTH_ABBR[monthIdx] || match[2];
  return `${monthLabel} ${day}`;
}

export function formatCurrencyUsd(value: number): string {
  const safe = Number.isFinite(value) ? Math.max(0, value) : 0;
  return `$${safe.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function filterAnalyticsLogs(
  logs: AnalyticsLogEntry[],
  creatorFilter: string,
  timeframe: AdminTimeframe,
  referenceNowMs: number = Date.now()
): AnalyticsLogEntry[] {
  const normalizedFilter = creatorFilter.trim().toLowerCase();
  const maxDays = timeframe === '7d' ? 7 : timeframe === '30d' ? 30 : null;
  const msPerDay = 86_400_000;

  return logs.filter((entry) => {
    if (
      normalizedFilter &&
      normalizedFilter !== 'all' &&
      entry.creatorSlug.toLowerCase() !== normalizedFilter
    ) {
      return false;
    }

    if (maxDays !== null) {
      const parsedMs = Date.parse(`${entry.date}T12:00:00Z`);
      if (Number.isNaN(parsedMs)) return false;
      const diffDays = (referenceNowMs - parsedMs) / msPerDay;
      if (diffDays > maxDays || diffDays < -2) {
        return false;
      }
    }

    return true;
  });
}

export function aggregateAnalyticsChartSeries(
  logs: AnalyticsLogEntry[]
): AnalyticsSeriesPoint[] {
  const byDate = new Map<string, { views: number; clicks: number; payout: number }>();

  for (const entry of logs) {
    const existing = byDate.get(entry.date) ?? { views: 0, clicks: 0, payout: 0 };
    byDate.set(entry.date, {
      views: existing.views + Math.max(0, entry.views),
      clicks: existing.clicks + Math.max(0, entry.clicks),
      payout: Number((existing.payout + Math.max(0, entry.payout)).toFixed(2)),
    });
  }

  return Array.from(byDate.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, totals]) => ({
      date,
      label: formatShortChartDate(date),
      views: totals.views,
      clicks: totals.clicks,
      payout: totals.payout,
    }));
}

export function computeAnalyticsKpis(
  filteredLogs: AnalyticsLogEntry[],
  creators: Record<string, Pick<CreatorProfile, 'slug' | 'availableBalance'>>,
  creatorFilter: string
): AnalyticsKpiSummary {
  let totalViews = 0;
  let totalClicks = 0;
  let totalPayouts = 0;

  for (const entry of filteredLogs) {
    totalViews += Math.max(0, entry.views);
    totalClicks += Math.max(0, entry.clicks);
    totalPayouts += Math.max(0, entry.payout);
  }

  const normalizedFilter = creatorFilter.trim().toLowerCase();
  let unpaidBalances = 0;

  if (!normalizedFilter || normalizedFilter === 'all' || normalizedFilter === 'haxscripts') {
    for (const c of Object.values(creators)) {
      unpaidBalances += Math.max(0, c.availableBalance || 0);
    }
  } else {
    const match = creators[normalizedFilter];
    if (match) {
      unpaidBalances = Math.max(0, match.availableBalance || 0);
    }
  }

  return {
    totalViews,
    totalClicks,
    totalPayouts: Number(totalPayouts.toFixed(2)),
    unpaidBalances: Number(unpaidBalances.toFixed(2)),
  };
}

export function canRequestWithdrawal(
  availableBalance: number,
  amount: number,
  address: string
): { valid: boolean; error?: string } {
  if (!address.trim() || address.trim().length < 3) {
    return {
      valid: false,
      error: 'Save a valid payout address (PayPal email, GCash number, or USDT wallet) first.',
    };
  }
  if (!Number.isFinite(amount) || amount <= 0) {
    return {
      valid: false,
      error: 'Enter a withdrawal amount greater than $0.00.',
    };
  }
  const amountCents = Math.round(amount * 100);
  const availableCents = Math.round(Math.max(0, availableBalance) * 100);
  if (amountCents > availableCents) {
    return {
      valid: false,
      error: `Amount exceeds your available balance of ${formatCurrencyUsd(availableBalance)}.`,
    };
  }
  return { valid: true };
}


