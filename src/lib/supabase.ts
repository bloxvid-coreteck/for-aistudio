import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type {
  AnalyticsLogEntry,
  AvatarFrameStyle,
  CreatorProfile,
  CreatorRank,
  NewScriptInput,
  PayoutMethod,
  ScriptBadgeType,
  ScriptItem,
  ScriptUnlockFlow,
  ScriptVoteType,
  SiteSettings,
  UnlockTaskItem,
  WithdrawalRequest,
  WithdrawalStatus,
} from '../types/haxscripts';
import {
  DEFAULT_DISCORD_INVITE_URL,
  formatCompactCount,
  getGameRobloxUrl,
  getGameSlug,
  normalizeTestedExecutors,
  parseSeoTagsInput,
  resolveScriptBadge,
  slugifyText,
} from '../utils/filters';

const supabaseUrl =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_SUPABASE_URL) || '';
const supabaseAnonKey =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_SUPABASE_ANON_KEY) || '';

export const isSupabaseConfigured = Boolean(
  supabaseUrl.trim() && supabaseAnonKey.trim()
);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl.trim(), supabaseAnonKey.trim(), {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    })
  : null;

export interface DbProfileRow {
  id: string;
  email?: string | null;
  slug: string;
  display_name: string;
  role: 'admin' | 'trusted_creator' | 'standard_creator' | 'pending' | 'suspended';
  bio?: string | null;
  banner_url?: string | null;
  avatar_url?: string | null;
  avatar_frame?: 'cyber-blue' | 'partner-gold' | 'emerald' | null;
  specialties?: string[] | null;
  youtube_url?: string | null;
  discord_url?: string | null;
  twitter_url?: string | null;
  locker_script_url?: string | null;
  payout_method?: string | null;
  payout_address?: string | null;
  available_balance?: number | string | null;
  total_paid?: number | string | null;
  followers_count?: number | null;
  created_at?: string | null;
}

export interface DbScriptRow {
  id: string;
  slug: string;
  title: string;
  game_name: string;
  game_slug: string;
  roblox_url?: string | null;
  creator_id?: string | null;
  thumbnail_url?: string | null;
  key_required: boolean;
  status_badge?: ScriptBadgeType | null;
  working_status: 'active' | 'patched' | 'pending_review';
  tested_executors?: string[] | null;
  unlock_flow: 'sub2unlock-monetization' | 'sub2unlock' | 'monetization' | 'direct';
  monetization_enabled?: boolean | null;
  sub2unlock_tasks?: UnlockTaskItem[] | null;
  description?: string | null;
  features?: string[] | null;
  tags?: string[] | null;
  lua_code: string;
  installs_count: number;
  get_script_clicks: number;
  likes_count: number;
  dislikes_count: number;
  created_at: string;
  updated_at?: string | null;
}

export interface DbDailyStatRow {
  script_id: string;
  stat_date: string;
  installs: number;
  get_script_clicks: number;
}

export interface DbAnalyticsLogRow {
  id: string;
  creator_id: string;
  log_date: string;
  views: number;
  clicks: number;
  payout_amount: number | string;
}

export interface DbWithdrawalRow {
  id: string;
  creator_id: string;
  amount: number | string;
  payout_method: string;
  payout_address: string;
  status: 'pending' | 'paid' | 'rejected';
  created_at: string;
}

export interface DbSiteSettingsRow {
  id: number;
  tutorial_youtube_embed_url: string;
  default_locker_script_url: string;
  default_discord_url: string;
  default_youtube_url: string;
  premium_discord_url: string;
  site_discord_url: string;
  site_youtube_url: string;
  site_x_url: string;
}

export function mapDbRoleToRank(role: DbProfileRow['role']): CreatorRank {
  switch (role) {
    case 'admin':
      return 'Admin';
    case 'trusted_creator':
      return 'Trusted Creator';
    case 'standard_creator':
      return 'Standard';
    case 'suspended':
      return 'Suspended';
    case 'pending':
    default:
      return 'Pending Approval';
  }
}

export function mapRankToDbRole(rank?: CreatorRank): DbProfileRow['role'] {
  switch (rank) {
    case 'Admin':
      return 'admin';
    case 'Trusted Creator':
      return 'trusted_creator';
    case 'Standard':
      return 'standard_creator';
    case 'Suspended':
      return 'suspended';
    case 'Pending Approval':
    default:
      return 'pending';
  }
}

export function mapDbFrameToStyle(
  frame?: DbProfileRow['avatar_frame']
): AvatarFrameStyle {
  switch (frame) {
    case 'partner-gold':
      return 'Partner Gold';
    case 'emerald':
      return 'Emerald';
    case 'cyber-blue':
    default:
      return 'Cyber Blue Glow';
  }
}

export function mapStyleToDbFrame(
  style?: AvatarFrameStyle
): DbProfileRow['avatar_frame'] {
  switch (style) {
    case 'Partner Gold':
      return 'partner-gold';
    case 'Emerald':
      return 'emerald';
    case 'Cyber Blue Glow':
    default:
      return 'cyber-blue';
  }
}

export function mapDbFlowToUi(
  flow: DbScriptRow['unlock_flow']
): ScriptUnlockFlow {
  switch (flow) {
    case 'sub2unlock':
      return 'sub2unlock';
    case 'monetization':
      return 'ogads';
    case 'direct':
      return 'direct';
    case 'sub2unlock-monetization':
    default:
      return 'sub2unlock-ogads';
  }
}

export function mapUiFlowToDb(
  flow?: ScriptUnlockFlow
): DbScriptRow['unlock_flow'] {
  switch (flow) {
    case 'sub2unlock':
      return 'sub2unlock';
    case 'ogads':
      return 'monetization';
    case 'direct':
      return 'direct';
    case 'sub2unlock-ogads':
    default:
      return 'sub2unlock-monetization';
  }
}

export function formatRelativeTimeAgo(isoDate?: string | null): string {
  if (!isoDate) return 'Just now';
  const ts = Date.parse(isoDate);
  if (Number.isNaN(ts)) return 'Just now';
  const diffMs = Math.max(0, Date.now() - ts);
  const mins = Math.floor(diffMs / 60_000);
  if (mins < 5) return 'Just now';
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

function getInitials(name: string): string {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() || '')
      .join('') || 'HX'
  );
}

export function mapDbProfileToCreator(
  row: DbProfileRow,
  totalInstallsNum = 0
): CreatorProfile {
  const rank = mapDbRoleToRank(row.role);
  const joinedLabel = row.created_at
    ? `Joined ${new Date(row.created_at).toLocaleString('en-US', {
        month: 'short',
        year: 'numeric',
      })}`
    : 'Verified Creator';

  return {
    id: row.id,
    slug: row.slug,
    name: row.display_name,
    email: row.email || undefined,
    roleLabel:
      rank === 'Admin'
        ? 'Founder & Lead Developer'
        : rank === 'Trusted Creator'
        ? 'Verified Partner Creator'
        : rank,
    joinedDate: joinedLabel,
    bio: row.bio || '',
    badgeTag: rank,
    totalInstalls: `${formatCompactCount(totalInstallsNum)} Installs`,
    avatarUrl: row.avatar_url || undefined,
    bannerUrl: row.banner_url || undefined,
    avatarFrame: mapDbFrameToStyle(row.avatar_frame),
    rank,
    lockerScriptUrl: row.locker_script_url || '',
    availableBalance: Number(row.available_balance ?? 0),
    totalPaid: Number(row.total_paid ?? 0),
    followersCount: row.followers_count ?? 0,
    payoutMethod:
      row.payout_method === 'GCash' || row.payout_method === 'USDT'
        ? row.payout_method
        : row.payout_method === 'PayPal'
        ? 'PayPal'
        : undefined,
    payoutAddress: row.payout_address || undefined,
    initials: getInitials(row.display_name),
    youtubeUrl: row.youtube_url || 'https://www.youtube.com/@HaxScripts',
    discordUrl: row.discord_url || DEFAULT_DISCORD_INVITE_URL,
    xUrl: row.twitter_url || 'https://x.com/haxscripts',
    specialties:
      row.specialties && row.specialties.length > 0
        ? row.specialties
        : ['Roblox Luau Scripts'],
  };
}

export function mapDbScriptToItem(
  row: DbScriptRow,
  creatorsById: Record<string, CreatorProfile>,
  dailyTotalsByScriptId: Record<string, { sevenDay: number; thirtyDay: number }>
): ScriptItem {
  const author = row.creator_id ? creatorsById[row.creator_id] : undefined;
  const authorRole: 'ADMIN' | 'Partner' =
    author?.rank === 'Admin' ? 'ADMIN' : 'Partner';
  const authorSlug = author?.slug || 'vyntrix';
  const authorName = author
    ? `${author.name} - ${authorRole}`
    : 'HaxScripts - ADMIN';

  const keyless = !row.key_required;
  const resolvedBadge = resolveScriptBadge(
    row.status_badge || 'NONE',
    keyless
  );
  const daily = dailyTotalsByScriptId[row.id];
  const installs = Math.max(0, row.installs_count ?? 0);

  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    gameName: row.game_name,
    robloxUrl: row.roblox_url || getGameRobloxUrl(row.game_name),
    timeAgo: formatRelativeTimeAgo(row.updated_at || row.created_at),
    createdAtEpoch: Date.parse(row.created_at) || Date.now(),
    badge: resolvedBadge,
    statusBadge: row.status_badge ?? null,
    patched: row.working_status === 'patched',
    keyless,
    verified: row.working_status !== 'pending_review',
    trending: resolvedBadge === 'TRENDING' || resolvedBadge === 'TOP',
    likes: Math.max(0, row.likes_count ?? 0),
    dislikes: Math.max(0, row.dislikes_count ?? 0),
    downloadsCount: installs,
    downloadsLabel: installs > 0 ? formatCompactCount(installs) : 'New',
    sevenDayInstalls: daily ? daily.sevenDay : installs,
    thirtyDayInstalls: daily ? daily.thirtyDay : installs,
    getScriptClicks: Math.max(0, row.get_script_clicks ?? 0),
    authorId: row.creator_id || undefined,
    authorName,
    authorSlug,
    authorRole,
    unlockFlow: mapDbFlowToUi(row.unlock_flow),
    unlockTasks: Array.isArray(row.sub2unlock_tasks) ? row.sub2unlock_tasks : [],
    seoTags: Array.isArray(row.tags) ? row.tags : [],
    thumbnailUrl: row.thumbnail_url || undefined,
    thumbnailTheme: 'blox-fruits',
    testedExecutors: normalizeTestedExecutors(row.tested_executors || []),
    features:
      row.features && row.features.length > 0
        ? row.features
        : ['Auto Farm & Quest Loop', 'Anti-AFK Protection', 'Clean Toggle UI'],
    description: row.description || '',
    luaCode: row.lua_code,
  };
}

export function mapDbSiteSettingsToUi(row: DbSiteSettingsRow): SiteSettings {
  return {
    tutorialYoutubeEmbedUrl: row.tutorial_youtube_embed_url,
    defaultLockerScriptUrl: row.default_locker_script_url,
    defaultYoutubeUrl: row.default_youtube_url,
    defaultDiscordUrl: row.default_discord_url,
    premiumDiscordUrl: row.premium_discord_url,
    siteYoutubeUrl: row.site_youtube_url,
    siteDiscordUrl: row.site_discord_url,
    siteXUrl: row.site_x_url,
  };
}

export interface LoadedSupabaseBundle {
  creators: Record<string, CreatorProfile>;
  scripts: ScriptItem[];
  analyticsLogs: AnalyticsLogEntry[];
  withdrawals: WithdrawalRequest[];
  siteSettings: SiteSettings | null;
  ownProfile: CreatorProfile | null;
}

export async function fetchSupabaseWorkspace(
  authUserId?: string | null
): Promise<LoadedSupabaseBundle | null> {
  if (!supabase) return null;

  const [
    publicCreatorsRes,
    scriptsRes,
    dailyRes,
    settingsRes,
    ownProfileRes,
    allProfilesRes,
    analyticsRes,
    withdrawalsRes,
  ] = await Promise.all([
    supabase.from('public_creators').select('*'),
    supabase.from('scripts').select('*').order('created_at', { ascending: false }),
    supabase
      .from('script_daily_stats')
      .select('script_id, stat_date, installs, get_script_clicks')
      .gte(
        'stat_date',
        new Date(Date.now() - 30 * 86_400_000).toISOString().slice(0, 10)
      ),
    supabase.from('site_settings').select('*').eq('id', 1).maybeSingle(),
    authUserId
      ? supabase.from('profiles').select('*').eq('id', authUserId).maybeSingle()
      : Promise.resolve({ data: null, error: null }),
    authUserId
      ? supabase.from('profiles').select('*')
      : Promise.resolve({ data: null, error: null }),
    authUserId
      ? supabase
          .from('creator_analytics_logs')
          .select('*')
          .order('log_date', { ascending: true })
      : Promise.resolve({ data: null, error: null }),
    authUserId
      ? supabase
          .from('withdrawals')
          .select('*')
          .order('created_at', { ascending: false })
      : Promise.resolve({ data: null, error: null }),
  ]);

  if (scriptsRes.error && publicCreatorsRes.error) {
    return null;
  }

  const rawScripts = (scriptsRes.data || []) as DbScriptRow[];
  const installsByCreatorId: Record<string, number> = {};
  for (const s of rawScripts) {
    if (s.creator_id) {
      installsByCreatorId[s.creator_id] =
        (installsByCreatorId[s.creator_id] || 0) + (s.installs_count || 0);
    }
  }

  const creatorsBySlug: Record<string, CreatorProfile> = {};
  const creatorsById: Record<string, CreatorProfile> = {};

  const mergeProfileRow = (row: DbProfileRow) => {
    const mapped = mapDbProfileToCreator(row, installsByCreatorId[row.id] || 0);
    const slugKey = mapped.slug.toLowerCase();
    const existing = creatorsBySlug[slugKey];
    const merged: CreatorProfile = existing ? { ...existing, ...mapped } : mapped;
    creatorsBySlug[slugKey] = merged;
    creatorsById[row.id] = merged;
  };

  for (const row of (publicCreatorsRes.data || []) as DbProfileRow[]) {
    mergeProfileRow(row);
  }
  for (const row of (allProfilesRes.data || []) as DbProfileRow[]) {
    mergeProfileRow(row);
  }
  if (ownProfileRes.data) {
    mergeProfileRow(ownProfileRes.data as DbProfileRow);
  }

  const sevenDayCutoff = new Date(Date.now() - 7 * 86_400_000)
    .toISOString()
    .slice(0, 10);
  const dailyTotalsByScriptId: Record<
    string,
    { sevenDay: number; thirtyDay: number }
  > = {};

  for (const row of (dailyRes.data || []) as DbDailyStatRow[]) {
    const cur = dailyTotalsByScriptId[row.script_id] || {
      sevenDay: 0,
      thirtyDay: 0,
    };
    cur.thirtyDay += row.installs || 0;
    if (row.stat_date >= sevenDayCutoff) {
      cur.sevenDay += row.installs || 0;
    }
    dailyTotalsByScriptId[row.script_id] = cur;
  }

  const mappedScripts = rawScripts.map((row) =>
    mapDbScriptToItem(row, creatorsById, dailyTotalsByScriptId)
  );

  const mappedAnalytics: AnalyticsLogEntry[] = (
    (analyticsRes.data || []) as DbAnalyticsLogRow[]
  ).map((row) => ({
    id: row.id,
    creatorSlug: creatorsById[row.creator_id]?.slug || 'vyntrix',
    date: row.log_date,
    views: row.views || 0,
    clicks: row.clicks || 0,
    payout: Number(row.payout_amount || 0),
  }));

  const mappedWithdrawals: WithdrawalRequest[] = (
    (withdrawalsRes.data || []) as DbWithdrawalRow[]
  ).map((row) => {
    const creator = creatorsById[row.creator_id];
    const statusMap: Record<DbWithdrawalRow['status'], WithdrawalStatus> = {
      pending: 'Pending',
      paid: 'Paid',
      rejected: 'Rejected',
    };
    const method: PayoutMethod =
      row.payout_method === 'GCash' || row.payout_method === 'USDT'
        ? row.payout_method
        : 'PayPal';
    return {
      id: row.id,
      creatorSlug: creator?.slug || 'vyntrix',
      creatorName: creator?.name || 'Creator',
      method,
      address: row.payout_address,
      amount: Number(row.amount || 0),
      date: row.created_at.slice(0, 10),
      status: statusMap[row.status] || 'Pending',
    };
  });

  const ownProfile = ownProfileRes.data
    ? creatorsById[(ownProfileRes.data as DbProfileRow).id] || null
    : null;

  return {
    creators: creatorsBySlug,
    scripts: mappedScripts,
    analyticsLogs: mappedAnalytics,
    withdrawals: mappedWithdrawals,
    siteSettings: settingsRes.data
      ? mapDbSiteSettingsToUi(settingsRes.data as DbSiteSettingsRow)
      : null,
    ownProfile,
  };
}

function sanitizeStatusBadgeForDb(
  badge?: string | null
): 'NEW' | 'TRENDING' | 'TOP' | 'UPDATED' | null {
  if (
    badge === 'NEW' ||
    badge === 'TRENDING' ||
    badge === 'TOP' ||
    badge === 'UPDATED'
  ) {
    return badge;
  }
  return null;
}

export async function insertScriptInSupabase(
  draft: NewScriptInput,
  slug: string,
  creatorId?: string | null
): Promise<DbScriptRow | null> {
  if (!supabase) return null;
  const parsedFeatures = (draft.featuresText || '')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
  const tags =
    draft.seoTags && draft.seoTags.length > 0
      ? draft.seoTags
      : parseSeoTagsInput(draft.seoTagsText, draft.gameName, draft.keyless);

  const flow = draft.unlockFlow || 'sub2unlock-ogads';
  const payload = {
    slug,
    title: draft.title.trim(),
    game_name: draft.gameName.trim(),
    game_slug: getGameSlug(draft.gameName),
    roblox_url: getGameRobloxUrl(draft.gameName),
    creator_id: creatorId || undefined,
    thumbnail_url: draft.thumbnailUrl.trim() || null,
    key_required: !draft.keyless,
    status_badge: sanitizeStatusBadgeForDb(draft.badge),
    working_status: draft.patched
      ? 'patched'
      : draft.verified === false
      ? 'pending_review'
      : 'active',
    tested_executors: normalizeTestedExecutors(draft.testedExecutors),
    unlock_flow: mapUiFlowToDb(flow),
    monetization_enabled: flow === 'sub2unlock-ogads' || flow === 'ogads',
    sub2unlock_tasks: draft.unlockTasks || [],
    description: draft.description?.trim() || '',
    features:
      parsedFeatures.length > 0
        ? parsedFeatures
        : ['Auto Farm & Quest Loop', 'Anti-AFK Protection', 'Clean Toggle UI'],
    tags,
    lua_code: draft.luaCode.trim(),
  };

  const { data, error } = await supabase
    .from('scripts')
    .insert(payload)
    .select('*')
    .single();
  if (error) {
    console.error('Supabase insert script error:', error.message);
    return null;
  }
  return data as DbScriptRow;
}

export async function updateScriptInSupabase(
  id: string,
  draft: NewScriptInput,
  creatorId?: string | null
): Promise<boolean> {
  if (!supabase) return false;
  const parsedFeatures = (draft.featuresText || '')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  const patch: Record<string, unknown> = {
    title: draft.title.trim(),
    game_name: draft.gameName.trim(),
    game_slug: getGameSlug(draft.gameName),
    roblox_url: getGameRobloxUrl(draft.gameName),
    thumbnail_url: draft.thumbnailUrl.trim() || null,
    key_required: !draft.keyless,
    status_badge: sanitizeStatusBadgeForDb(draft.badge),
    working_status: draft.patched
      ? 'patched'
      : draft.verified === false
      ? 'pending_review'
      : 'active',
    lua_code: draft.luaCode.trim(),
  };

  if (draft.testedExecutors !== undefined) {
    patch.tested_executors = normalizeTestedExecutors(draft.testedExecutors);
  }
  if (draft.unlockFlow !== undefined) {
    patch.unlock_flow = mapUiFlowToDb(draft.unlockFlow);
    patch.monetization_enabled =
      draft.unlockFlow === 'sub2unlock-ogads' || draft.unlockFlow === 'ogads';
  }
  if (draft.unlockTasks !== undefined) {
    patch.sub2unlock_tasks = draft.unlockTasks;
  }
  if (draft.description !== undefined) {
    patch.description = draft.description.trim();
  }
  if (draft.seoTags !== undefined || draft.seoTagsText !== undefined) {
    patch.tags =
      draft.seoTags && draft.seoTags.length > 0
        ? draft.seoTags
        : parseSeoTagsInput(draft.seoTagsText, draft.gameName, draft.keyless);
  }
  if (parsedFeatures.length > 0) {
    patch.features = parsedFeatures;
  }
  if (creatorId) {
    patch.creator_id = creatorId;
  }

  const { error } = await supabase.from('scripts').update(patch).eq('id', id);
  if (error) {
    console.error('Supabase update script error:', error.message);
    return false;
  }
  return true;
}

export async function updateScriptWorkingStatusInSupabase(
  id: string,
  workingStatus: 'active' | 'patched' | 'pending_review'
): Promise<boolean> {
  if (!supabase) return false;
  const { error } = await supabase
    .from('scripts')
    .update({ working_status: workingStatus })
    .eq('id', id);
  return !error;
}

export async function deleteScriptInSupabase(id: string): Promise<boolean> {
  if (!supabase) return false;
  const { error } = await supabase.from('scripts').delete().eq('id', id);
  return !error;
}

export async function updateCreatorProfileInSupabase(
  profileId: string,
  patch: Partial<CreatorProfile>,
  includeAdminFields = false
): Promise<boolean> {
  if (!supabase) return false;
  const dbPatch: Record<string, unknown> = {};
  if (patch.name !== undefined) dbPatch.display_name = patch.name;
  if (patch.slug !== undefined) dbPatch.slug = slugifyText(patch.slug);
  if (patch.bio !== undefined) dbPatch.bio = patch.bio;
  if (patch.bannerUrl !== undefined) dbPatch.banner_url = patch.bannerUrl || null;
  if (patch.avatarUrl !== undefined) dbPatch.avatar_url = patch.avatarUrl || null;
  if (patch.avatarFrame !== undefined) {
    dbPatch.avatar_frame = mapStyleToDbFrame(patch.avatarFrame);
  }
  if (patch.specialties !== undefined) dbPatch.specialties = patch.specialties;
  if (patch.youtubeUrl !== undefined) dbPatch.youtube_url = patch.youtubeUrl;
  if (patch.discordUrl !== undefined) dbPatch.discord_url = patch.discordUrl;
  if (patch.xUrl !== undefined) dbPatch.twitter_url = patch.xUrl;
  if (patch.payoutMethod !== undefined) dbPatch.payout_method = patch.payoutMethod;
  if (patch.payoutAddress !== undefined) dbPatch.payout_address = patch.payoutAddress;

  if (includeAdminFields) {
    if (patch.rank !== undefined) dbPatch.role = mapRankToDbRole(patch.rank);
    if (patch.lockerScriptUrl !== undefined) {
      dbPatch.locker_script_url = patch.lockerScriptUrl || null;
    }
  }

  if (Object.keys(dbPatch).length === 0) return true;
  const { error } = await supabase
    .from('profiles')
    .update(dbPatch)
    .eq('id', profileId);
  if (error) {
    console.error('Supabase profile update error:', error.message);
    return false;
  }
  return true;
}

export async function updateSiteSettingsInSupabase(
  patch: Partial<SiteSettings>
): Promise<boolean> {
  if (!supabase) return false;
  const dbPatch: Record<string, unknown> = {};
  if (patch.tutorialYoutubeEmbedUrl !== undefined) {
    dbPatch.tutorial_youtube_embed_url = patch.tutorialYoutubeEmbedUrl;
  }
  if (patch.defaultLockerScriptUrl !== undefined) {
    dbPatch.default_locker_script_url = patch.defaultLockerScriptUrl;
  }
  if (patch.defaultDiscordUrl !== undefined) {
    dbPatch.default_discord_url = patch.defaultDiscordUrl;
  }
  if (patch.defaultYoutubeUrl !== undefined) {
    dbPatch.default_youtube_url = patch.defaultYoutubeUrl;
  }
  if (patch.premiumDiscordUrl !== undefined) {
    dbPatch.premium_discord_url = patch.premiumDiscordUrl;
  }
  if (patch.siteDiscordUrl !== undefined) {
    dbPatch.site_discord_url = patch.siteDiscordUrl;
  }
  if (patch.siteYoutubeUrl !== undefined) {
    dbPatch.site_youtube_url = patch.siteYoutubeUrl;
  }
  if (patch.siteXUrl !== undefined) {
    dbPatch.site_x_url = patch.siteXUrl;
  }
  const { error } = await supabase
    .from('site_settings')
    .update(dbPatch)
    .eq('id', 1);
  return !error;
}

export async function rpcIncrementInstall(scriptId: string): Promise<void> {
  if (!supabase) return;
  await supabase.rpc('increment_script_install', { p_script_id: scriptId });
}

export async function rpcIncrementGetScriptClick(scriptId: string): Promise<void> {
  if (!supabase) return;
  await supabase.rpc('increment_get_script_click', { p_script_id: scriptId });
}

export async function rpcSubmitScriptVote(
  scriptId: string,
  vote: ScriptVoteType,
  prevVote: ScriptVoteType | null
): Promise<{ likes_count: number; dislikes_count: number } | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.rpc('submit_script_vote', {
    p_script_id: scriptId,
    p_vote: vote,
    p_prev_vote: prevVote,
  });
  if (error || !Array.isArray(data) || data.length === 0) return null;
  return data[0] as { likes_count: number; dislikes_count: number };
}

export async function rpcToggleCreatorFollow(
  creatorId: string,
  delta: 1 | -1
): Promise<number | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.rpc('toggle_creator_follow', {
    p_creator_id: creatorId,
    p_delta: delta,
  });
  if (error || typeof data !== 'number') return null;
  return data;
}

export async function rpcRequestWithdrawal(
  amount: number,
  method: PayoutMethod,
  address: string
): Promise<{ ok: boolean; id?: string; error?: string }> {
  if (!supabase) return { ok: false, error: 'Supabase not configured.' };
  const { data, error } = await supabase.rpc('request_withdrawal', {
    p_amount: amount,
    p_method: method,
    p_address: address,
  });
  if (error) {
    return { ok: false, error: error.message };
  }
  return { ok: true, id: String(data) };
}

export async function rpcAdminLog3DayStats(
  creatorId: string,
  logDate: string,
  views: number,
  clicks: number,
  payout: number
): Promise<string | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.rpc('admin_log_3day_stats', {
    p_creator_id: creatorId,
    p_log_date: logDate,
    p_views: views,
    p_clicks: clicks,
    p_payout: payout,
  });
  if (error) return null;
  return String(data);
}

export async function rpcAdminProcessWithdrawal(
  withdrawalId: string,
  action: 'paid' | 'rejected'
): Promise<boolean> {
  if (!supabase) return false;
  const { error } = await supabase.rpc('admin_process_withdrawal', {
    p_withdrawal_id: withdrawalId,
    p_action: action,
    p_note: null,
  });
  return !error;
}
