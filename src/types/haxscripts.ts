export type ScriptBadgeType = 'NO KEY' | 'NEW' | 'TRENDING' | 'TOP' | 'UPDATED';

export type ScriptStatusBadgeOption = 'NONE' | 'NEW' | 'TRENDING' | 'TOP' | 'UPDATED';

export type ScriptUnlockFlow = 'sub2unlock-ogads' | 'sub2unlock' | 'ogads' | 'direct';

export type AdminTimeframe = '7d' | '30d' | 'all';

export type ScriptFilterTab = 'All' | 'New' | 'Top Rated' | 'Trending' | 'No Key' | 'Verified';

export type ExecutorOS = 'Windows' | 'Android' | 'iOS';

export type ExecutorPlatformFilter = 'All Platforms' | 'Windows' | 'Android' | 'iOS' | 'Keyless';

export type ExecutorStatus = 'Working' | 'Updated' | 'Patched';

export type ScriptVoteType = 'like' | 'dislike';

export type CreatorRank =
  | 'Admin'
  | 'Trusted Creator'
  | 'Standard'
  | 'Pending Approval'
  | 'Suspended';

export type AvatarFrameStyle = 'Cyber Blue Glow' | 'Partner Gold' | 'Emerald';

export type PayoutMethod = 'PayPal' | 'GCash' | 'USDT';

export type WithdrawalStatus = 'Pending' | 'Paid' | 'Rejected';

export interface AnalyticsLogEntry {
  id: string;
  creatorSlug: string;
  date: string; // YYYY-MM-DD
  views: number;
  clicks: number;
  payout: number;
}

export interface WithdrawalRequest {
  id: string;
  creatorSlug: string;
  creatorName: string;
  method: PayoutMethod;
  address: string;
  amount: number;
  date: string; // YYYY-MM-DD
  status: WithdrawalStatus;
}

export type UnlockTaskPlatform = 'YouTube' | 'Discord' | 'Roblox' | 'TikTok';

export type UnlockTaskAction =
  | 'Subscribe'
  | 'Like Video'
  | 'Like & Comment'
  | 'Join Server'
  | 'Follow User'
  | 'Join Group'
  | 'Follow';

export interface UnlockTaskItem {
  id: string;
  platform: UnlockTaskPlatform;
  action: UnlockTaskAction;
  url: string;
}

export interface Sub2UnlockLinks {
  youtubeUrl?: string;
  discordUrl?: string;
  likeVideoUrl?: string;
}

export interface SiteSettings {
  tutorialYoutubeEmbedUrl: string;
  defaultLockerScriptUrl?: string;
  defaultYoutubeUrl: string;
  defaultDiscordUrl: string;
  premiumDiscordUrl?: string;
  siteYoutubeUrl: string;
  siteDiscordUrl: string;
  siteXUrl: string;
}

export interface ScriptItem {
  id: string;
  slug: string;
  title: string;
  gameName: string;
  robloxUrl?: string;
  timeAgo: string;
  createdAtEpoch: number;
  badge: ScriptBadgeType;
  statusBadge?: ScriptBadgeType | null;
  patched?: boolean;
  keyless: boolean;
  verified: boolean;
  trending: boolean;
  likes: number;
  dislikes: number;
  downloadsCount: number;
  downloadsLabel: string;
  sevenDayInstalls?: number;
  thirtyDayInstalls?: number;
  getScriptClicks?: number;
  authorId?: string;
  authorName: string;
  authorSlug: string;
  authorRole: 'ADMIN' | 'Partner';
  unlockFlow?: ScriptUnlockFlow;
  unlockTasks?: UnlockTaskItem[];
  sub2UnlockLinks?: Sub2UnlockLinks;
  seoTags?: string[];
  thumbnailUrl?: string;
  thumbnailTheme:
    | 'bow-forge'
    | 'throw-food'
    | 'antarctica'
    | 'ant-evolution'
    | 'blox-fruits'
    | 'emergency-hamburg'
    | 'forest-99'
    | 'duck-tag'
    | 'secure-airport'
    | 'monkey-escape'
    | 'blade-ball'
    | 'mm2'
    | 'doors'
    | 'kukurin-life';
  testedExecutors: string[];
  features: string[];
  description: string;
  luaCode: string;
}

export interface ExecutorItem {
  id: string;
  slug: string;
  name: string;
  title: string;
  version: string;
  updatedStatus: boolean;
  suncPercentage: number;
  cost: 'Free' | 'Paid' | 'Freemium';
  keysystem: boolean;
  websiteUrl: string;
  status: ExecutorStatus;
  platforms: ExecutorOS[];
  keyless: boolean;
  uncLevel: string;
  execRate: string;
  highlightTag: string;
  description: string;
  officialUrl: string;
  lastUpdated: string;
  features: string[];
  accentColor: string;
}

export interface CreatorProfile {
  id?: string;
  slug: string;
  name: string;
  roleLabel: string;
  joinedDate: string;
  bio: string;
  badgeTag: string;
  totalInstalls: string;
  avatarUrl?: string;
  bannerUrl?: string;
  avatarFrame?: AvatarFrameStyle;
  rank?: CreatorRank;
  lockerScriptUrl?: string;
  availableBalance?: number;
  totalPaid?: number;
  followersCount?: number;
  payoutMethod?: PayoutMethod;
  payoutAddress?: string;
  email?: string;
  initials: string;
  youtubeUrl: string;
  discordUrl: string;
  xUrl: string;
  specialties: string[];
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface NewScriptInput {
  title: string;
  gameName: string;
  keyless: boolean;
  badge: ScriptBadgeType | 'NONE';
  patched?: boolean;
  verified?: boolean;
  thumbnailUrl: string;
  luaCode: string;
  featuresText?: string;
  description?: string;
  seoTags?: string[];
  seoTagsText?: string;
  authorSlug?: string;
  authorName?: string;
  authorRole?: 'ADMIN' | 'Partner';
  testedExecutors?: string[];
  unlockFlow?: ScriptUnlockFlow;
  unlockTasks?: UnlockTaskItem[];
  sub2UnlockLinks?: Sub2UnlockLinks;
}
