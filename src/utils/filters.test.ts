import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_DISCORD_INVITE_URL,
  PLATFORM_ACTIONS_MAP,
  aggregateAnalyticsChartSeries,
  canRequestWithdrawal,
  computeAnalyticsKpis,
  computeVoteTransition,
  createScriptFromDraft,
  extractKeywordsFromLegacyPath,
  filterAnalyticsLogs,
  filterAndSearchScripts,
  filterExecutors,
  findRescuedScripts,
  formatCurrencyUsd,
  formatShortChartDate,
  getApprovalStats,
  getEffectiveUnlockTasks,
  getGameRobloxUrl,
  getGameScriptsSummary,
  getGameSlug,
  getSafeHttpUrl,
  getScriptInstallMetric,
  getTimeframeTotalInstalls,
  getUnlockStepsForFlow,
  getUnlockTaskButtonLabel,
  isValidHttpUrl,
  mapLegacyStaticPath,
  normalizeSeoTag,
  normalizeTestedExecutors,
  paginateItems,
  recordTrackedAction,
  resolveScriptBadge,
  shouldTrackActionWithinWindow,
  slugifyText,
  validateNewScriptInput,
  validateScriptStep1,
  validateScriptStep2,
  validateScriptStep3,
} from './filters';
import type { AnalyticsLogEntry, ExecutorItem, ScriptItem } from '../types/haxscripts';

const sampleScripts: ScriptItem[] = [
  {
    id: '1',
    slug: 'bow-forge',
    title: 'Bow Forge Auto-Farm Hub',
    gameName: '+1 Bow Forge',
    timeAgo: '15d ago',
    createdAtEpoch: 1000,
    badge: 'NO KEY',
    keyless: true,
    verified: true,
    trending: false,
    likes: 498,
    dislikes: 21,
    downloadsCount: 14800,
    downloadsLabel: '14.8k',
    authorName: 'HaxScripts - ADMIN',
    authorSlug: 'vyntrix',
    authorRole: 'ADMIN',
    thumbnailTheme: 'bow-forge',
    testedExecutors: ['Solara', 'Delta'],
    features: ['Auto Farm'],
    description: 'Bow Forge helper.',
    luaCode: 'print("ok")',
  },
  {
    id: '2',
    slug: 'blox-fruits-raid',
    title: 'Blox Fruits Raid Hub',
    gameName: 'Blox Fruits',
    timeAgo: '1h ago',
    createdAtEpoch: 3000,
    badge: 'TRENDING',
    keyless: false,
    verified: true,
    trending: true,
    likes: 90,
    dislikes: 10,
    downloadsCount: 48200,
    downloadsLabel: '48.2k',
    authorName: 'Vyntrix - Partner',
    authorSlug: 'vyntrix',
    authorRole: 'Partner',
    thumbnailTheme: 'blox-fruits',
    testedExecutors: ['Wave'],
    features: ['Auto Raid'],
    description: 'Blox Fruits raid.',
    luaCode: 'print("raid")',
  },
  {
    id: '3',
    slug: 'mm2-esp',
    title: 'MM2 Silent Aim',
    gameName: 'Murder Mystery 2',
    timeAgo: '2h ago',
    createdAtEpoch: 2000,
    badge: 'TOP',
    keyless: true,
    verified: true,
    trending: true,
    likes: 99,
    dislikes: 1,
    downloadsCount: 31300,
    downloadsLabel: '31.3k',
    authorName: 'Morynno - Partner',
    authorSlug: 'morynno',
    authorRole: 'Partner',
    thumbnailTheme: 'mm2',
    testedExecutors: ['Solara'],
    features: ['Role ESP'],
    description: 'MM2 ESP.',
    luaCode: 'print("mm2")',
  },
];

const sampleExecutors: ExecutorItem[] = [
  {
    id: 'e1',
    slug: 'solara',
    name: 'Solara',
    title: 'Solara',
    version: 'v3.14.2',
    updatedStatus: true,
    suncPercentage: 84,
    cost: 'Free',
    keysystem: false,
    websiteUrl: 'https://example.com',
    status: 'Working',
    platforms: ['Windows'],
    keyless: true,
    uncLevel: '84% sUNC',
    execRate: '82% Exec Rate',
    highlightTag: 'Keyless',
    description: 'Fast Windows executor.',
    officialUrl: 'https://example.com',
    lastUpdated: 'Today',
    features: ['Keyless'],
    accentColor: '#3B82F6',
  },
  {
    id: 'e2',
    slug: 'delta',
    name: 'Delta',
    title: 'Delta',
    version: 'v2.654.0',
    updatedStatus: true,
    suncPercentage: 92,
    cost: 'Free',
    keysystem: true,
    websiteUrl: 'https://example.com',
    status: 'Updated',
    platforms: ['Android', 'Windows'],
    keyless: false,
    uncLevel: '92% sUNC',
    execRate: 'Fast Inject',
    highlightTag: 'Mobile Ready',
    description: 'Cross-platform executor.',
    officialUrl: 'https://example.com',
    lastUpdated: 'Today',
    features: ['Fast Inject'],
    accentColor: '#60A5FA',
  },
];

test('slugifyText normalizes spaces and special characters', () => {
  assert.equal(slugifyText('  Blox Fruits v4.8 - Raid!  '), 'blox-fruits-v4-8-raid');
});

test('filterAndSearchScripts filters by No Key and sorts newest first', () => {
  const result = filterAndSearchScripts(sampleScripts, 'No Key', '');
  assert.equal(result.length, 2);
  assert.equal(result[0].slug, 'mm2-esp');
  assert.equal(result[1].slug, 'bow-forge');
});

test('filterAndSearchScripts sorts Top Rated by approval percentage descending', () => {
  const result = filterAndSearchScripts(sampleScripts, 'Top Rated', '');
  assert.equal(result[0].slug, 'mm2-esp');
  assert.equal(result[1].slug, 'bow-forge');
  assert.equal(result[2].slug, 'blox-fruits-raid');
});

test('filterAndSearchScripts filters by search query and creator slug', () => {
  const queryMatch = filterAndSearchScripts(sampleScripts, 'All', 'murder');
  assert.equal(queryMatch.length, 1);
  assert.equal(queryMatch[0].slug, 'mm2-esp');

  const creatorMatch = filterAndSearchScripts(sampleScripts, 'All', '', 'vyntrix');
  assert.equal(creatorMatch.length, 2);
});

test('filterExecutors filters by OS and Keyless', () => {
  assert.equal(filterExecutors(sampleExecutors, 'All Platforms').length, 2);
  assert.equal(filterExecutors(sampleExecutors, 'Android').length, 1);
  assert.equal(filterExecutors(sampleExecutors, 'Keyless')[0].slug, 'solara');
});

test('validateNewScriptInput catches missing required fields', () => {
  const bad = validateNewScriptInput({
    title: 'ab',
    gameName: '',
    keyless: true,
    badge: 'NEW',
    thumbnailUrl: '',
    luaCode: 'short',
  });
  assert.equal(bad.valid, false);
  assert.ok(bad.errors.title);
  assert.ok(bad.errors.gameName);
  assert.ok(bad.errors.luaCode);
});

test('sequential step validators enforce Step 1, Step 2, and Step 3 rules', () => {
  assert.equal(validateScriptStep1('', 'Blox Fruits').valid, false);
  assert.equal(validateScriptStep1('Blox Hub', '').valid, false);
  assert.equal(validateScriptStep1('Blox Hub', 'Blox Fruits').valid, true);

  assert.equal(validateScriptStep2('', 'Valid description').valid, false);
  assert.equal(validateScriptStep2('print(1)', '').valid, false);
  assert.equal(validateScriptStep2('print(1)', 'Valid description').valid, true);

  assert.equal(validateScriptStep3('sub2unlock-ogads', []).valid, false);
  assert.equal(
    validateScriptStep3('sub2unlock-ogads', [
      { id: '1', platform: 'YouTube', action: 'Subscribe', url: 'not-a-url' },
    ]).valid,
    false
  );
  assert.equal(
    validateScriptStep3('sub2unlock-ogads', [
      { id: '1', platform: 'YouTube', action: 'Subscribe', url: 'https://youtube.com/@HaxScripts' },
    ]).valid,
    true
  );
  assert.equal(validateScriptStep3('ogads', []).valid, true);
  assert.equal(validateScriptStep3('direct', []).valid, true);
  assert.equal(isValidHttpUrl('https://discord.com/invite/hax'), true);
  assert.equal(isValidHttpUrl('ftp://invalid'), false);
});

test('getTimeframeTotalInstalls and getScriptInstallMetric scale across 7d, 30d, and all', () => {
  const allTotal = getTimeframeTotalInstalls(sampleScripts, 'all');
  const d30Total = getTimeframeTotalInstalls(sampleScripts, '30d');
  const d7Total = getTimeframeTotalInstalls(sampleScripts, '7d');

  assert.ok(d7Total < d30Total);
  assert.ok(d30Total < allTotal);

  const metric = getScriptInstallMetric(sampleScripts[1], 'all');
  assert.equal(metric.installsCount, 48200);
  assert.ok(metric.convPercent >= 24 && metric.convPercent <= 98);
  assert.ok(metric.getScriptClicks >= metric.installsCount);
});

test('createScriptFromDraft defaults empty testedExecutors to Untested and preserves patched', () => {
  const item = createScriptFromDraft(
    {
      title: 'Bow Forge',
      gameName: '+1 Bow Forge',
      keyless: true,
      badge: 'NONE',
      patched: true,
      thumbnailUrl: '',
      luaCode: 'loadstring(game:HttpGet("https://haxscripts.dev/raw/bow.lua"))()',
      authorSlug: 'morynno',
      authorName: 'Morynno - Partner',
      authorRole: 'Partner',
      unlockFlow: 'direct',
      testedExecutors: [],
      seoTags: ['#bow', '#auto'],
    },
    ['bow-forge']
  );
  assert.equal(item.slug, 'bow-forge-2');
  assert.equal(item.keyless, true);
  assert.equal(item.badge, 'NO KEY');
  assert.equal(item.patched, true);
  assert.equal(item.authorSlug, 'morynno');
  assert.equal(item.authorRole, 'Partner');
  assert.equal(item.unlockFlow, 'direct');
  assert.deepEqual(item.testedExecutors, ['Untested']);
  assert.deepEqual(item.seoTags, ['#bow', '#auto']);
});

test('normalizeTestedExecutors and resolveScriptBadge cover edge cases', () => {
  assert.deepEqual(normalizeTestedExecutors(undefined), ['Untested']);
  assert.deepEqual(normalizeTestedExecutors([]), ['Untested']);
  assert.deepEqual(normalizeTestedExecutors(['Solara']), ['Solara']);
  assert.equal(resolveScriptBadge('NONE', true), 'NO KEY');
  assert.equal(resolveScriptBadge('NONE', false), 'UPDATED');
  assert.equal(resolveScriptBadge('TRENDING', true), 'TRENDING');
});

test('normalizeSeoTag cleans and prefixes hashtags', () => {
  assert.equal(normalizeSeoTag('  Blox Fruits! '), '#blox-fruits');
  assert.equal(normalizeSeoTag('##keyless'), '#keyless');
  assert.equal(normalizeSeoTag('   '), null);
});

test('getEffectiveUnlockTasks and getUnlockTaskButtonLabel support dynamic platforms', () => {
  const fallback = getEffectiveUnlockTasks({});
  assert.equal(fallback.length, 3);
  assert.equal(fallback[0].platform, 'YouTube');

  const custom = getEffectiveUnlockTasks({
    unlockTasks: [
      { id: 't1', platform: 'Roblox', action: 'Join Group', url: 'https://roblox.com/groups/1' },
      { id: 't2', platform: 'TikTok', action: 'Follow', url: 'https://tiktok.com/@hax' },
    ],
  });
  assert.equal(custom.length, 2);
  assert.equal(getUnlockTaskButtonLabel(custom[0], false), 'Join Roblox Group');
  assert.equal(getUnlockTaskButtonLabel(custom[1], false), 'Follow on TikTok');
  assert.deepEqual(PLATFORM_ACTIONS_MAP.Roblox, ['Follow User', 'Join Group']);
});

test('getUnlockStepsForFlow maps configurable flows including direct', () => {
  assert.deepEqual(getUnlockStepsForFlow('sub2unlock-ogads'), ['sub2unlock', 'ogads', 'unlocked']);
  assert.deepEqual(getUnlockStepsForFlow('sub2unlock'), ['sub2unlock', 'unlocked']);
  assert.deepEqual(getUnlockStepsForFlow('ogads'), ['ogads', 'unlocked']);
  assert.deepEqual(getUnlockStepsForFlow('direct'), ['unlocked']);
});

test('getApprovalStats calculates approval percentage and total votes', () => {
  const stats = getApprovalStats(498, 21);
  assert.equal(stats.totalVotes, 519);
  assert.equal(stats.approvalPercent, 96);
  assert.equal(getApprovalStats(0, 0).approvalPercent, 100);
});

test('computeVoteTransition handles new vote, toggle off, and switch', () => {
  const first = computeVoteTransition(498, 21, null, 'like');
  assert.deepEqual(first, { likes: 499, dislikes: 21, vote: 'like' });

  const toggledOff = computeVoteTransition(first.likes, first.dislikes, first.vote, 'like');
  assert.deepEqual(toggledOff, { likes: 498, dislikes: 21, vote: null });

  const switched = computeVoteTransition(499, 21, 'like', 'dislike');
  assert.deepEqual(switched, { likes: 498, dislikes: 22, vote: 'dislike' });
});

test('mapLegacyStaticPath maps Blogger /p/ pages cleanly', () => {
  assert.equal(mapLegacyStaticPath('/p/discover.html'), '/discover');
  assert.equal(mapLegacyStaticPath('/p/executor.html'), '/executor');
  assert.equal(mapLegacyStaticPath('/p/about-us.html'), '/about-us');
  assert.equal(mapLegacyStaticPath('/p/vyntrix.html'), '/creator/vyntrix');
  assert.equal(mapLegacyStaticPath('/p/morynno.html'), '/creator/morynno');
  assert.equal(mapLegacyStaticPath('/2026/05/blox-fruits-auto-farm.html'), null);
});

test('extractKeywordsFromLegacyPath extracts readable title and keywords', () => {
  const parsed = extractKeywordsFromLegacyPath('/2026/05/blox-fruits-auto-farm.html');
  assert.equal(parsed.displayTitle, 'Blox Fruits Auto Farm');
  assert.deepEqual(parsed.keywords, ['blox', 'fruits', 'auto', 'farm']);
});

test('findRescuedScripts prioritizes matching keywords and fills up to limit', () => {
  const results = findRescuedScripts(sampleScripts, ['blox', 'fruits'], 2);
  assert.equal(results.length, 2);
  assert.equal(results[0].slug, 'blox-fruits-raid');
});

test('getGameSlug, getGameRobloxUrl, and getGameScriptsSummary aggregate game stats', () => {
  assert.equal(getGameSlug('+1 Bow Forge'), '1-bow-forge');
  assert.equal(getGameSlug('Blox Fruits'), 'blox-fruits');
  assert.ok(getGameRobloxUrl('Blox Fruits').includes('roblox.com'));
  assert.ok(getGameRobloxUrl('Custom Obby').includes('Keyword=Custom%20Obby'));

  const summary = getGameScriptsSummary(sampleScripts, '1-bow-forge');
  assert.ok(summary);
  assert.equal(summary.gameName, '+1 Bow Forge');
  assert.equal(summary.totalScripts, 1);
  assert.equal(summary.totalInstalls, 14800);
  assert.equal(summary.totalInstallsLabel, '14.8k');
  assert.equal(summary.keylessCount, 1);
  assert.equal(getGameScriptsSummary(sampleScripts, 'unknown-game'), null);
});

test('paginateItems slices items, builds rangeLabel, and clamps out-of-range pages', () => {
  const list = Array.from({ length: 14 }, (_, i) => i + 1);

  const p1 = paginateItems(list, 1, 5);
  assert.deepEqual(p1.items, [1, 2, 3, 4, 5]);
  assert.equal(p1.totalPages, 3);
  assert.equal(p1.rangeLabel, '1 – 5 of 14');

  const p3 = paginateItems(list, 3, 5);
  assert.deepEqual(p3.items, [11, 12, 13, 14]);
  assert.equal(p3.rangeLabel, '11 – 14 of 14');

  const clamped = paginateItems(list, 99, 10);
  assert.equal(clamped.page, 2);
  assert.deepEqual(clamped.items, [11, 12, 13, 14]);
  assert.equal(clamped.rangeLabel, '11 – 14 of 14');

  const empty = paginateItems([], 2, 5);
  assert.deepEqual(empty.items, []);
  assert.equal(empty.totalPages, 1);
  assert.equal(empty.rangeLabel, '0 of 0');
});

test('createScriptFromDraft respects verified=false for Standard Creator pending review', () => {
  const pending = createScriptFromDraft(
    {
      title: 'Nova Hub',
      gameName: 'Blox Fruits',
      keyless: true,
      badge: 'NEW',
      verified: false,
      thumbnailUrl: '',
      luaCode: 'loadstring(game:HttpGet("https://haxscripts.dev/raw/nova.lua"))()',
      authorSlug: 'novalua',
      authorName: 'NovaLua - Partner',
      authorRole: 'Partner',
    },
    []
  );
  assert.equal(pending.verified, false);
});

test('filterAnalyticsLogs, aggregateAnalyticsChartSeries, and computeAnalyticsKpis handle timeframes and creators', () => {
  const refNow = Date.parse('2026-12-10T12:00:00Z');
  const logs: AnalyticsLogEntry[] = [
    { id: '1', creatorSlug: 'vyntrix', date: '2026-12-09', views: 4200, clicks: 1100, payout: 18.4 },
    { id: '2', creatorSlug: 'morynno', date: '2026-12-09', views: 1800, clicks: 450, payout: 7.1 },
    { id: '3', creatorSlug: 'vyntrix', date: '2026-11-28', views: 5000, clicks: 1300, payout: 21.5 },
    { id: '4', creatorSlug: 'vyntrix', date: '2026-10-15', views: 3000, clicks: 700, payout: 10.0 },
  ];

  const d7All = filterAnalyticsLogs(logs, 'all', '7d', refNow);
  assert.equal(d7All.length, 2);

  const d30Vyn = filterAnalyticsLogs(logs, 'vyntrix', '30d', refNow);
  assert.equal(d30Vyn.length, 2);

  const allSeries = aggregateAnalyticsChartSeries(filterAnalyticsLogs(logs, 'all', 'all', refNow));
  assert.equal(allSeries.length, 3);
  assert.equal(allSeries[0].date, '2026-10-15');
  assert.equal(allSeries[2].date, '2026-12-09');
  assert.equal(allSeries[2].views, 6000);
  assert.equal(allSeries[2].clicks, 1550);
  assert.equal(allSeries[2].payout, 25.5);

  const kpis = computeAnalyticsKpis(
    d7All,
    {
      vyntrix: { slug: 'vyntrix', availableBalance: 100.5 },
      morynno: { slug: 'morynno', availableBalance: 49.5 },
    },
    'all'
  );
  assert.equal(kpis.totalViews, 6000);
  assert.equal(kpis.totalClicks, 1550);
  assert.equal(kpis.totalPayouts, 25.5);
  assert.equal(kpis.unpaidBalances, 150);

  const vynKpis = computeAnalyticsKpis(
    filterAnalyticsLogs(logs, 'vyntrix', '7d', refNow),
    {
      vyntrix: { slug: 'vyntrix', availableBalance: 100.5 },
      morynno: { slug: 'morynno', availableBalance: 49.5 },
    },
    'vyntrix'
  );
  assert.equal(vynKpis.unpaidBalances, 100.5);
  assert.equal(formatShortChartDate('2026-12-09'), 'Dec 9');
  assert.equal(formatCurrencyUsd(184.5), '$184.50');
});

test('canRequestWithdrawal validates address, positive amount, and balance ceiling', () => {
  assert.equal(canRequestWithdrawal(100, 50, '').valid, false);
  assert.equal(canRequestWithdrawal(100, 0, 'vyn@paypal.com').valid, false);
  assert.equal(canRequestWithdrawal(100, 100.01, 'vyn@paypal.com').valid, false);
  assert.equal(canRequestWithdrawal(100, 100, 'vyn@paypal.com').valid, true);
  assert.equal(canRequestWithdrawal(42.5, 42.5, 'vyn@paypal.com').valid, true);
});

test('filterAndSearchScripts pins TRENDING/TOP overrides and sorts Trending by sevenDayInstalls', () => {
  const weighted: ScriptItem[] = [
    {
      ...sampleScripts[0],
      id: 'a',
      slug: 'normal-high-alltime',
      badge: 'NO KEY',
      statusBadge: null,
      downloadsCount: 99999,
      sevenDayInstalls: 100,
    },
    {
      ...sampleScripts[1],
      id: 'b',
      slug: 'pinned-trending',
      badge: 'TRENDING',
      statusBadge: 'TRENDING',
      downloadsCount: 5000,
      sevenDayInstalls: 200,
    },
    {
      ...sampleScripts[2],
      id: 'c',
      slug: 'hot-7d',
      badge: 'NEW',
      statusBadge: 'NEW',
      downloadsCount: 8000,
      sevenDayInstalls: 4500,
    },
  ];

  const trendingSorted = filterAndSearchScripts(weighted, 'Trending', '');
  assert.equal(trendingSorted[0].slug, 'pinned-trending');
  assert.equal(trendingSorted[1].slug, 'hot-7d');
  assert.equal(trendingSorted[2].slug, 'normal-high-alltime');
});

test('getSafeHttpUrl accepts valid http/https links and blocks javascript: or invalid URLs', () => {
  assert.equal(
    getSafeHttpUrl('https://discord.com/invite/DKRzMkHTkq'),
    DEFAULT_DISCORD_INVITE_URL
  );
  assert.equal(
    getSafeHttpUrl('https://youtube.com/@haxscripts'),
    'https://youtube.com/@haxscripts'
  );
  assert.equal(
    getSafeHttpUrl('javascript:alert(1)', DEFAULT_DISCORD_INVITE_URL),
    DEFAULT_DISCORD_INVITE_URL
  );
  assert.equal(
    getSafeHttpUrl('data:text/html,xss', DEFAULT_DISCORD_INVITE_URL),
    DEFAULT_DISCORD_INVITE_URL
  );
});

test('shouldTrackActionWithinWindow and recordTrackedAction deduplicate actions within 24h', () => {
  const mem = new Map<string, string>();
  const storage = {
    getItem: (k: string) => mem.get(k) ?? null,
    setItem: (k: string, v: string) => {
      mem.set(k, v);
    },
  };
  const key = 'hx_test_dedup';
  const t0 = 1_700_000_000_000;

  assert.equal(shouldTrackActionWithinWindow(key, 'script-1', 24 * 3600_000, t0, storage), true);
  recordTrackedAction(key, 'script-1', t0, storage);
  assert.equal(
    shouldTrackActionWithinWindow(key, 'script-1', 24 * 3600_000, t0 + 3600_000, storage),
    false
  );
  assert.equal(
    shouldTrackActionWithinWindow(key, 'script-2', 24 * 3600_000, t0 + 3600_000, storage),
    true
  );
  assert.equal(
    shouldTrackActionWithinWindow(key, 'script-1', 24 * 3600_000, t0 + 25 * 3600_000, storage),
    true
  );
});


