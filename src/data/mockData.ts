import type {
  AnalyticsLogEntry,
  CreatorProfile,
  ExecutorItem,
  FaqItem,
  ScriptItem,
  WithdrawalRequest,
} from '../types/haxscripts';

export const GENERATED_ASSETS = {
  bowForge: '/src/assets/images/thumb_bow_forge_1796958302632.jpg',
  throwFood: '/src/assets/images/thumb_throw_food_1796958303159.jpg',
  antarctica: '/src/assets/images/thumb_antarctica_1796958301028.jpg',
  antEvolution: '/src/assets/images/thumb_ant_evolution_1796958302971.jpg',
  bloxFruits: '/src/assets/images/thumb_blox_fruits_1796958301907.jpg',
  vyntrixAvatar: '/src/assets/images/avatar_vyntrix_1796958301512.jpg',
};

export const INITIAL_SCRIPTS: ScriptItem[] = [
  {
    id: 'scr-1',
    slug: 'bow-forge-auto-farm-infinite-speed',
    title: 'Bow Forge Auto-Farm & Infinite Speed Hub',
    gameName: '+1 Bow Forge',
    timeAgo: '15d ago',
    createdAtEpoch: 1796950000000,
    badge: 'NO KEY',
    keyless: true,
    verified: true,
    trending: true,
    likes: 498,
    dislikes: 21,
    downloadsCount: 14800,
    downloadsLabel: '14.8k',
    authorName: 'HaxScripts - ADMIN',
    authorSlug: 'vyntrix',
    authorRole: 'ADMIN',
    unlockFlow: 'sub2unlock-ogads',
    seoTags: ['#bow-forge', '#keyless', '#auto-farm'],
    thumbnailUrl: GENERATED_ASSETS.bowForge,
    thumbnailTheme: 'bow-forge',
    testedExecutors: ['Solara', 'Delta', 'Wave'],
    features: [
      'Auto Farm Power & Bow Forging Loop',
      'Instant Auto Rebirth Without Teleport Lag',
      'Infinite WalkSpeed & JumpPower Slider',
      'Built-in Anti-AFK & Server Hop',
    ],
    description:
      'Complete automation hub for Master +1 Bow Forge. Automates target shooting, bow anvil forging, and milestone rebirths with zero key system required.',
    luaCode: `-- HaxScripts Verified Release: Master +1 Bow Forge
local Players = game:GetService("Players")
local ReplicatedStorage = game:GetService("ReplicatedStorage")
local LocalPlayer = Players.LocalPlayer

getgenv().HaxBowConfig = {
    AutoForge = true,
    AutoShoot = true,
    AutoRebirth = true,
    WalkSpeed = 48
}

loadstring(game:HttpGet("https://cdn.haxscripts.dev/releases/bow-forge-v2.lua"))()
print("[HaxScripts] Bow Forge Hub Loaded Successfully")`,
  },
  {
    id: 'scr-2',
    slug: 'throw-food-auto-feeder-esp',
    title: 'Throw Food Auto-Feeder & ESP Script v2.1',
    gameName: 'Throw Food For Animals',
    timeAgo: '12d ago',
    createdAtEpoch: 1796945000000,
    badge: 'NEW',
    keyless: true,
    verified: true,
    trending: false,
    likes: 234,
    dislikes: 12,
    downloadsCount: 9200,
    downloadsLabel: '9.2k',
    authorName: 'HaxScripts - ADMIN',
    authorSlug: 'vyntrix',
    authorRole: 'ADMIN',
    unlockFlow: 'sub2unlock',
    seoTags: ['#throw-food', '#keyless', '#auto-feeder'],
    thumbnailUrl: GENERATED_ASSETS.throwFood,
    thumbnailTheme: 'throw-food',
    testedExecutors: ['Solara', 'Delta', 'Codex'],
    features: [
      'Auto Perfect Throw & Animal Target Lock',
      'Rare Animal & Golden Treat ESP',
      'Auto Collect Coins & Upgrade Basket',
      'Mobile & Touch Executor Friendly UI',
    ],
    description:
      'Lightweight, keyless script for Throw Food For Animals. Automatically aims food arcs directly to high-value animals and collects bonus drops across the meadow.',
    luaCode: `-- HaxScripts Verified Release: Throw Food For Animals v2.1
local Workspace = game:GetService("Workspace")
local RunService = game:GetService("RunService")

getgenv().ThrowFoodSettings = {
    PerfectArc = true,
    AutoCollectCoins = true,
    AnimalESP = true,
    AutoTrain = true
}

loadstring(game:HttpGet("https://cdn.haxscripts.dev/releases/throw-food-v21.lua"))()`,
  },
  {
    id: 'scr-3',
    slug: 'antarctica-infinite-heat-teleporter',
    title: 'Antarctica Infinite Heat & Speed Teleporter',
    gameName: 'Expedition Antarctica',
    timeAgo: '15d ago',
    createdAtEpoch: 1796940000000,
    badge: 'NO KEY',
    keyless: true,
    verified: true,
    trending: true,
    likes: 318,
    dislikes: 14,
    downloadsCount: 11500,
    downloadsLabel: '11.5k',
    authorName: 'HaxScripts - ADMIN',
    authorSlug: 'morynno',
    authorRole: 'ADMIN',
    unlockFlow: 'ogads',
    seoTags: ['#expedition-antarctica', '#keyless', '#teleporter'],
    thumbnailUrl: GENERATED_ASSETS.antarctica,
    thumbnailTheme: 'antarctica',
    testedExecutors: ['Solara', 'Delta', 'Synapse Z'],
    features: [
      'Camp 1 to South Pole Instant Waypoint Teleporter',
      'Infinite Body Heat & Stamina Freeze',
      'No Fall Damage & Blizzard Visibility Toggle',
      'Coin & Medkit ESP Overlay',
    ],
    description:
      'Summit Expedition Antarctica effortlessly with safe tweened camp teleports, infinite warmth lock, and full visibility through snowstorms.',
    luaCode: `-- HaxScripts Verified Release: Expedition Antarctica
local TweenService = game:GetService("TweenService")
local LocalPlayer = game:GetService("Players").LocalPlayer

getgenv().AntarcticaHub = {
    InfiniteHeat = true,
    InfiniteStamina = true,
    NoFallDamage = true,
    TargetCamp = "SouthPole"
}

loadstring(game:HttpGet("https://cdn.haxscripts.dev/releases/antarctica-summit.lua"))()`,
  },
  {
    id: 'scr-4',
    slug: 'ant-evolution-auto-gather-queen-farm',
    title: 'Ant Evolution Auto-Gather & Queen Farm',
    gameName: 'Ant Evolution',
    timeAgo: '15d ago',
    createdAtEpoch: 1796935000000,
    badge: 'NEW',
    keyless: true,
    verified: true,
    trending: false,
    likes: 186,
    dislikes: 15,
    downloadsCount: 8400,
    downloadsLabel: '8.4k',
    authorName: 'HaxScripts - ADMIN',
    authorSlug: 'morynno',
    authorRole: 'ADMIN',
    unlockFlow: 'sub2unlock-ogads',
    seoTags: ['#ant-evolution', '#keyless', '#auto-gather'],
    thumbnailUrl: GENERATED_ASSETS.antEvolution,
    thumbnailTheme: 'ant-evolution',
    testedExecutors: ['Solara', 'Delta', 'Arceus X'],
    features: [
      'Auto Gather Sugar, Berries & Biomass',
      'Smart Kill Aura for Enemy Colony Waves',
      'Auto Evolve Queen & Worker Ants',
      'Zero Key Required & Low CPU Footprint',
    ],
    description:
      'Automate colony expansion in Ant Evolution with pathing-safe resource collection, automatic queen upgrades, and configurable combat aura.',
    luaCode: `-- HaxScripts Verified Release: Ant Evolution
local ReplicatedStorage = game:GetService("ReplicatedStorage")

getgenv().AntEvo = {
    AutoGather = true,
    AutoEvolve = true,
    KillAuraRadius = 28,
    SafeTeleport = true
}

loadstring(game:HttpGet("https://cdn.haxscripts.dev/releases/ant-evolution.lua"))()`,
  },
  {
    id: 'scr-5',
    slug: 'vyntrix-hub-blox-fruits-raid-masters',
    title: 'Blox Fruits - Auto Farm & Raid Masters v4.8',
    gameName: 'Blox Fruits',
    timeAgo: '1h ago',
    createdAtEpoch: 1796960000000,
    badge: 'TRENDING',
    keyless: false,
    verified: true,
    trending: true,
    likes: 842,
    dislikes: 28,
    downloadsCount: 48200,
    downloadsLabel: '48.2k',
    authorName: 'Vyntrix - Partner',
    authorSlug: 'vyntrix',
    authorRole: 'Partner',
    unlockFlow: 'sub2unlock-ogads',
    seoTags: ['#blox-fruits', '#auto-farm', '#raid-masters'],
    thumbnailUrl: GENERATED_ASSETS.bloxFruits,
    thumbnailTheme: 'blox-fruits',
    testedExecutors: ['Wave', 'Delta', 'Synapse Z', 'Solara'],
    features: [
      'Level 1 to Max Auto Quest & Mastery Farm',
      'Auto Sea Events, Mirage Island & Kitsune Shrine',
      'Instant Fruit Sniper & Devil Fruit ESP',
      'Fast Raid Clear & Awakening Helper',
    ],
    description:
      'Flagship Blox Fruits hub built by Vyntrix. Includes smooth fast-attack farming, automated boss raids, sea beast hunting, and fruit radar.',
    luaCode: `-- Vyntrix Partner Release: Blox Fruits v4.8
getgenv().VyntrixHub = {
    Mode = "AutoFarmLevel",
    FastAttack = true,
    AutoRaid = true,
    FruitESP = true,
    BringMobs = true
}

loadstring(game:HttpGet("https://cdn.haxscripts.dev/partners/vyntrix-bf-v48.lua"))()`,
  },
  {
    id: 'scr-6',
    slug: 'emergency-hamburg-infinite-money-job-farm',
    title: 'Emergency Hamburg - Infinite Money & Job Farm',
    gameName: 'Emergency Hamburg',
    timeAgo: '3h ago',
    createdAtEpoch: 1796959000000,
    badge: 'NEW',
    keyless: true,
    verified: true,
    trending: true,
    likes: 274,
    dislikes: 16,
    downloadsCount: 13000,
    downloadsLabel: '13.0k',
    authorName: 'HaxScripts - ADMIN',
    authorSlug: 'vyntrix',
    authorRole: 'ADMIN',
    unlockFlow: 'sub2unlock',
    seoTags: ['#emergency-hamburg', '#keyless', '#money-farm'],
    thumbnailTheme: 'emergency-hamburg',
    testedExecutors: ['Solara', 'Delta', 'Wave'],
    features: [
      'Automated Trucker & Bus Job Route Farming',
      'Vehicle Speed Tune & Infinite Fuel',
      'Police, Criminal & ATM Status ESP',
      'Silent Aimbot with Adjustable FOV Circle',
    ],
    description:
      'Complete Emergency Hamburg utility suite with safe job route automation, clean vehicle physics modifiers, and crisp player ESP.',
    luaCode: `-- HaxScripts Verified Release: Emergency Hamburg
getgenv().HamburgConfig = {
    AutoTruckJob = true,
    VehicleBoost = 1.45,
    PlayerESP = true,
    ShowFOV = false
}

loadstring(game:HttpGet("https://cdn.haxscripts.dev/releases/emergency-hamburg.lua"))()`,
  },
  {
    id: 'scr-7',
    slug: '99-nights-in-the-forest-esp-survival',
    title: '99 Nights in the Forest - ESP & Bring Items',
    gameName: '99 Nights in the Forest',
    timeAgo: '5h ago',
    createdAtEpoch: 1796958000000,
    badge: 'NO KEY',
    keyless: true,
    verified: true,
    trending: true,
    likes: 452,
    dislikes: 19,
    downloadsCount: 21500,
    downloadsLabel: '21.5k',
    authorName: 'Morynno - Partner',
    authorSlug: 'morynno',
    authorRole: 'Partner',
    unlockFlow: 'ogads',
    seoTags: ['#99-nights', '#keyless', '#esp-hub'],
    thumbnailTheme: 'forest-99',
    testedExecutors: ['Solara', 'Delta', 'Codex'],
    features: [
      'Entity & Deer Monster Distance ESP',
      'Bring Scrap, Fuel & Campfire Wood to Base',
      'Auto Rescue Missing Kids & Safe Zone Teleport',
      'Fullbright Night Vision Toggle',
    ],
    description:
      'Survive all 99 nights easily. Highlights dangerous forest entities through fog and lets you gather campfire fuel and scrap directly to your camp.',
    luaCode: `-- Morynno Partner Release: 99 Nights in the Forest
getgenv().ForestSurvival = {
    MonsterESP = true,
    Fullbright = true,
    AutoCampfire = true,
    BringScrap = true
}

loadstring(game:HttpGet("https://cdn.haxscripts.dev/partners/morynno-99nights.lua"))()`,
  },
  {
    id: 'scr-8',
    slug: 'duck-duck-tag-auto-tag-speed-boost',
    title: 'Duck Duck Tag - Auto Tag & Speed Boost',
    gameName: 'Duck Duck Tag',
    timeAgo: '5h ago',
    createdAtEpoch: 1796957000000,
    badge: 'NEW',
    keyless: true,
    verified: true,
    trending: false,
    likes: 138,
    dislikes: 14,
    downloadsCount: 5230,
    downloadsLabel: '5.2k',
    authorName: 'HaxScripts - ADMIN',
    authorSlug: 'vyntrix',
    authorRole: 'ADMIN',
    unlockFlow: 'sub2unlock',
    seoTags: ['#duck-duck-tag', '#keyless', '#speed-boost'],
    thumbnailTheme: 'duck-tag',
    testedExecutors: ['Delta', 'Codex', 'Arceus X'],
    features: [
      'Auto Tag Nearest Runner',
      'Coin & Feather Magnet Collector',
      'Configurable Sprint Multiplier',
      'Role & Distance ESP Tags',
    ],
    description:
      'Fast keyless helper for Duck Duck Tag with smooth sprint boost, automatic feather collection, and runner highlights.',
    luaCode: `-- HaxScripts Verified Release: Duck Duck Tag
getgenv().DuckTag = {
    AutoCollect = true,
    SpeedMultiplier = 1.6,
    RunnerESP = true
}

loadstring(game:HttpGet("https://cdn.haxscripts.dev/releases/duck-duck-tag.lua"))()`,
  },
  {
    id: 'scr-9',
    slug: 'secure-the-airport-infinite-cash-unlocker',
    title: 'Secure the Airport - Infinite Cash & Weapon Unlocker',
    gameName: 'Secure the Airport',
    timeAgo: '12h ago',
    createdAtEpoch: 1796956000000,
    badge: 'NEW',
    keyless: true,
    verified: true,
    trending: false,
    likes: 174,
    dislikes: 12,
    downloadsCount: 6990,
    downloadsLabel: '7.0k',
    authorName: 'HaxScripts - ADMIN',
    authorSlug: 'morynno',
    authorRole: 'ADMIN',
    unlockFlow: 'ogads',
    seoTags: ['#secure-airport', '#keyless', '#weapon-unlocker'],
    thumbnailTheme: 'secure-airport',
    testedExecutors: ['Solara', 'Delta', 'Wave'],
    features: [
      'Auto Arrest & Checkpoint Scanner Farm',
      'Unlock Armory Gear & Tactical Tools',
      'Terminal Passenger Role ESP',
      'Anti-Ragdoll & Stamina Lock',
    ],
    description:
      'Automates airport checkpoint earnings and unlocks full armory loadouts with clean ESP indicators for security and intruder roles.',
    luaCode: `-- HaxScripts Verified Release: Secure the Airport
getgenv().AirportSec = {
    AutoCheckpoint = true,
    RoleESP = true,
    InfiniteStamina = true
}

loadstring(game:HttpGet("https://cdn.haxscripts.dev/releases/secure-airport.lua"))()`,
  },
  {
    id: 'scr-10',
    slug: 'speed-monkey-escape-auto-win-infinite-speed',
    title: '+1 Speed Monkey Escape - Auto Win & Infinite Speed',
    gameName: '+1 Speed Monkey Escape',
    timeAgo: '14h ago',
    createdAtEpoch: 1796955000000,
    badge: 'NO KEY',
    keyless: true,
    verified: true,
    trending: true,
    likes: 218,
    dislikes: 11,
    downloadsCount: 8299,
    downloadsLabel: '8.3k',
    authorName: 'HaxScripts - ADMIN',
    authorSlug: 'vyntrix',
    authorRole: 'ADMIN',
    unlockFlow: 'sub2unlock-ogads',
    seoTags: ['#monkey-escape', '#keyless', '#auto-win'],
    thumbnailTheme: 'monkey-escape',
    testedExecutors: ['Solara', 'Delta', 'Arceus X'],
    features: [
      'Instant Auto Win Stage Clear Loop',
      'Auto Rebirth & Trail Multiplier',
      'Safe Banana Token Collector',
      'Keyless Execution on All Platforms',
    ],
    description:
      'Grind wins and speed multipliers automatically in +1 Speed Monkey Escape with zero key checkpoints and instant stage completion.',
    luaCode: `-- HaxScripts Verified Release: +1 Speed Monkey Escape
getgenv().MonkeyEscape = {
    AutoWin = true,
    AutoRebirth = true,
    CollectTokens = true
}

loadstring(game:HttpGet("https://cdn.haxscripts.dev/releases/monkey-escape.lua"))()`,
  },
  {
    id: 'scr-11',
    slug: 'blade-ball-auto-parry-curve-aim-v32',
    title: 'Blade Ball - Auto-Parry & Curve Aim v3.2',
    gameName: 'Blade Ball',
    timeAgo: '4h ago',
    createdAtEpoch: 1796958500000,
    badge: 'UPDATED',
    keyless: true,
    verified: true,
    trending: true,
    likes: 512,
    dislikes: 16,
    downloadsCount: 19800,
    downloadsLabel: '19.8k',
    authorName: 'Vyntrix - Partner',
    authorSlug: 'vyntrix',
    authorRole: 'Partner',
    unlockFlow: 'sub2unlock-ogads',
    seoTags: ['#blade-ball', '#keyless', '#auto-parry'],
    thumbnailTheme: 'blade-ball',
    testedExecutors: ['Wave', 'Synapse Z', 'Solara', 'Delta'],
    features: [
      'Ping-Compensated Auto Parry & Clash Spam',
      'Smart Ball Curve & Target Redirect',
      'Visualizer Sphere Toggle',
      'Zero Frame Drop Combat Loop',
    ],
    description:
      'Ultra-responsive Blade Ball parry engine by Vyntrix featuring ping-aware timing prediction and seamless clash spam defense.',
    luaCode: `-- Vyntrix Partner Release: Blade Ball v3.2
getgenv().BladeParry = {
    AutoParry = true,
    PingCompensation = true,
    ClashSpam = true,
    CurveMode = "TargetClosest"
}

loadstring(game:HttpGet("https://cdn.haxscripts.dev/partners/vyntrix-bladeball.lua"))()`,
  },
  {
    id: 'scr-12',
    slug: 'mm2-silent-aim-esp-exploit-v24',
    title: 'MM2 - Silent Aim & ESP Exploit v2.4',
    gameName: 'Murder Mystery 2',
    timeAgo: '1d ago',
    createdAtEpoch: 1796953000000,
    badge: 'TRENDING',
    keyless: true,
    verified: true,
    trending: true,
    likes: 540,
    dislikes: 28,
    downloadsCount: 31300,
    downloadsLabel: '31.3k',
    authorName: 'Vyntrix - Partner',
    authorSlug: 'vyntrix',
    authorRole: 'Partner',
    unlockFlow: 'sub2unlock',
    seoTags: ['#mm2', '#keyless', '#silent-aim'],
    thumbnailTheme: 'mm2',
    testedExecutors: ['Solara', 'Delta', 'Wave', 'Codex'],
    features: [
      'Color-Coded Murderer, Sheriff & Innocent ESP',
      'Auto Grab Dropped Gun & Coin Farm',
      'Sheriff Silent Aim & Murderer Kill Aura',
      'Fling & Safe Lobby Teleport',
    ],
    description:
      'Clean Murder Mystery 2 tactical overlay with instant role detection, auto coin farming, and fast dropped-gun grabber.',
    luaCode: `-- Vyntrix Partner Release: MM2 v2.4
getgenv().MM2Suite = {
    RoleESP = true,
    AutoCoinFarm = true,
    GrabGun = true,
    SilentAim = false
}

loadstring(game:HttpGet("https://cdn.haxscripts.dev/partners/vyntrix-mm2-v24.lua"))()`,
  },
  {
    id: 'scr-13',
    slug: 'doors-complete-room-esp-auto-escape',
    title: 'Doors - Complete Room ESP & Auto-Escape',
    gameName: 'Doors',
    timeAgo: '2d ago',
    createdAtEpoch: 1796952000000,
    badge: 'NO KEY',
    keyless: true,
    verified: true,
    trending: false,
    likes: 472,
    dislikes: 15,
    downloadsCount: 27100,
    downloadsLabel: '27.1k',
    authorName: 'Morynno - Partner',
    authorSlug: 'morynno',
    authorRole: 'Partner',
    unlockFlow: 'ogads',
    seoTags: ['#doors', '#keyless', '#room-esp'],
    thumbnailTheme: 'doors',
    testedExecutors: ['Solara', 'Delta', 'Wave'],
    features: [
      'Door Number, Key & Lever Instant Highlight',
      'Rush, Ambush, Screech & Eyes Entity Alerts',
      'Auto Solve Library Padlock & Breaker Box',
      'No Seek Arms & Fullbright Hotel Vision',
    ],
    description:
      'Navigate Floor 1 and The Mines with complete room ESP, automatic entity sound/visual warnings, and padlock solver.',
    luaCode: `-- Morynno Partner Release: Doors Auto-Escape
getgenv().DoorsAssist = {
    DoorESP = true,
    KeyESP = true,
    EntityNotifier = true,
    Fullbright = true
}

loadstring(game:HttpGet("https://cdn.haxscripts.dev/partners/morynno-doors.lua"))()`,
  },
  {
    id: 'scr-14',
    slug: 'kukurin-life-auto-farm-delivery-wheelie',
    title: 'Kukurin Life - Auto Farm, Delivery & Wheelie',
    gameName: 'Kukurin Life',
    timeAgo: '3d ago',
    createdAtEpoch: 1796951000000,
    badge: 'TOP',
    keyless: true,
    verified: true,
    trending: false,
    likes: 312,
    dislikes: 18,
    downloadsCount: 16400,
    downloadsLabel: '16.4k',
    authorName: 'Morynno - Partner',
    authorSlug: 'morynno',
    authorRole: 'Partner',
    unlockFlow: 'sub2unlock-ogads',
    seoTags: ['#kukurin-life', '#keyless', '#auto-delivery'],
    thumbnailTheme: 'kukurin-life',
    testedExecutors: ['Delta', 'Codex', 'Solara'],
    features: [
      'Auto Scooter Delivery Route & Cash Farm',
      'Infinite Wheelie Balance & Boost Unlock',
      'Anti-Police Pursuit Teleport',
      'Custom Scooter Top Speed Slider',
    ],
    description:
      'Maximize cash per hour in Kukurin Life with automated delivery runs, infinite wheelie combo lock, and police evade utilities.',
    luaCode: `-- Morynno Partner Release: Kukurin Life
getgenv().KukurinHub = {
    AutoDelivery = true,
    AutoWheelie = true,
    AntiPolice = true,
    BoostPower = 1.5
}

loadstring(game:HttpGet("https://cdn.haxscripts.dev/partners/morynno-kukurin.lua"))()`,
  },
];

export const WEAO_ROBLOX_CLIENT_INFO = {
  version: 'version-2b4e9c1a',
  updatedAt: 'Auto-Synced via WEAO',
};

export const KNOWN_ROBLOX_GAMES: string[] = [
  'Blox Fruits',
  '+1 Bow Forge',
  'Throw Food For Animals',
  'Expedition Antarctica',
  'Ant Evolution',
  'Emergency Hamburg',
  '99 Nights in the Forest',
  'Duck Tag',
  'Secure the Airport',
  'Monkey Escape',
  'Blade Ball',
  'Murder Mystery 2',
  'Doors',
  'Kukurin Life',
  'Fisch',
  'Dress To Impress',
  'Brookhaven RP',
  'Pet Simulator 99',
  'Anime Defenders',
];

export const INITIAL_EXECUTORS: ExecutorItem[] = [
  {
    id: 'exec-solara',
    slug: 'solara',
    name: 'Solara',
    title: 'Solara',
    version: 'v3.14.2',
    updatedStatus: true,
    suncPercentage: 84,
    cost: 'Free',
    keysystem: false,
    websiteUrl: 'https://getsolara.dev',
    status: 'Working',
    platforms: ['Windows'],
    keyless: true,
    uncLevel: '84% sUNC',
    execRate: '82% Exec Rate',
    highlightTag: 'Keyless',
    description:
      'Fast, lightweight Windows external-style script executor known for instant injection, clean editor tabs, and zero key-system friction.',
    officialUrl: 'https://getsolara.dev',
    lastUpdated: 'Synced 4m ago',
    features: [
      '100% Keyless launch with zero link-locker steps',
      '84% sUNC compatibility tested across HaxScripts hubs',
      'Multi-tab Monaco Luau editor & script hub browser',
      'Auto-attach & crash-safe execution sandbox',
    ],
    accentColor: '#3B82F6',
  },
  {
    id: 'exec-delta',
    slug: 'delta',
    name: 'Delta',
    title: 'Delta',
    version: 'v2.654.0',
    updatedStatus: true,
    suncPercentage: 92,
    cost: 'Free',
    keysystem: true,
    websiteUrl: 'https://deltaexploits.gg',
    status: 'Updated',
    platforms: ['Android', 'Windows'],
    keyless: false,
    uncLevel: '92% sUNC',
    execRate: 'Fast Inject',
    highlightTag: 'Key System',
    description:
      'High-stability mobile and desktop Roblox executor featuring an intuitive floating overlay, integrated script library, and reliable Luau support.',
    officialUrl: 'https://deltaexploits.gg',
    lastUpdated: 'Synced 4m ago',
    features: [
      'Optimized for Android APK and Windows desktop',
      'Built-in floating GUI and instant clipboard loader',
      'Consistent anti-cheat bypass updates after Roblox patches',
      'Supports 95% of HaxScripts mobile hubs',
    ],
    accentColor: '#60A5FA',
  },
  {
    id: 'exec-wave',
    slug: 'wave',
    name: 'Wave',
    title: 'Wave',
    version: 'v1.9.8',
    updatedStatus: true,
    suncPercentage: 99,
    cost: 'Freemium',
    keysystem: true,
    websiteUrl: 'https://getwave.gg',
    status: 'Working',
    platforms: ['Windows'],
    keyless: false,
    uncLevel: '99% sUNC',
    execRate: 'High Stability',
    highlightTag: 'Freemium',
    description:
      'Performance-focused Windows executor built for heavy multi-threaded script hubs, offering near-complete sUNC API coverage and smooth frame pacing.',
    officialUrl: 'https://getwave.gg',
    lastUpdated: 'Synced 4m ago',
    features: [
      '99% sUNC API coverage for advanced combat & ESP hubs',
      'Clean local script workspace & auto-execute folder',
      'Dedicated decompiler & remote spy compatibility',
      'Hardware-accelerated overlay UI',
    ],
    accentColor: '#4361EE',
  },
  {
    id: 'exec-synapse-z',
    slug: 'synapse-z',
    name: 'Synapse Z',
    title: 'Synapse Z',
    version: 'v2.4.1',
    updatedStatus: true,
    suncPercentage: 97,
    cost: 'Paid',
    keysystem: false,
    websiteUrl: 'https://synapsez.net',
    status: 'Updated',
    platforms: ['Windows'],
    keyless: true,
    uncLevel: '97% sUNC',
    execRate: 'Full Luau',
    highlightTag: 'Paid · Keyless',
    description:
      'Flagship Windows execution engine engineered for complex Luau scripts, custom drawing libraries, and long unattended AFK farming sessions.',
    officialUrl: 'https://synapsez.net',
    lastUpdated: 'Synced 4m ago',
    features: [
      'Full Luau bytecode compiler & Drawing API support',
      'Zero memory leak design for overnight farming',
      'Custom internal UI with hotkey toggle',
      'Rapid patch turnaround every Wednesday update',
    ],
    accentColor: '#818CF8',
  },
  {
    id: 'exec-codex',
    slug: 'codex',
    name: 'Codex',
    title: 'Codex',
    version: 'v2.652.3',
    updatedStatus: true,
    suncPercentage: 88,
    cost: 'Free',
    keysystem: false,
    websiteUrl: 'https://codex.lol',
    status: 'Working',
    platforms: ['Android', 'iOS'],
    keyless: true,
    uncLevel: '88% sUNC',
    execRate: 'Auto-Update',
    highlightTag: 'Keyless',
    description:
      'Cross-mobile executor for Android and iOS devices featuring automatic version detection, clean touch controls, and global script search.',
    officialUrl: 'https://codex.lol',
    lastUpdated: 'Synced 4m ago',
    features: [
      'Native Android & iOS IPA builds with auto-update',
      'Keyless option available for verified partners',
      'Built-in script favorites & instant execute button',
      'Touch-friendly floating dock',
    ],
    accentColor: '#38BDF8',
  },
  {
    id: 'exec-arceus-x',
    slug: 'arceus-x',
    name: 'Arceus X',
    title: 'Arceus X',
    version: 'v1.4.9',
    updatedStatus: false,
    suncPercentage: 81,
    cost: 'Free',
    keysystem: true,
    websiteUrl: 'https://spdmteam.com',
    status: 'Patched',
    platforms: ['Android', 'iOS'],
    keyless: false,
    uncLevel: '81% sUNC',
    execRate: 'Updating',
    highlightTag: 'Patch Pending',
    description:
      'Long-running mobile executor suite for Android and iOS featuring an integrated script hub, quick FPS unlocker, and built-in player utilities.',
    officialUrl: 'https://spdmteam.com',
    lastUpdated: 'Awaiting client patch',
    features: [
      'Integrated mobile script hub & instant pastebox',
      'FPS unlocker & graphics optimizer for mobile',
      'Regular compatibility patches for major experiences',
      'Lightweight memory footprint on mid-range phones',
    ],
    accentColor: '#6366F1',
  },
];

export const CREATORS: Record<string, CreatorProfile> = {
  vyntrix: {
    slug: 'vyntrix',
    name: 'Vyntrix',
    roleLabel: 'Official Creator & Script Developer',
    joinedDate: 'Joined Jan 2024',
    bio: 'Lead Luau systems developer and verified HaxScripts partner focused on ultra-clean Blox Fruits, Blade Ball, and combat automation hubs with zero FPS stutter.',
    badgeTag: 'Top Contributor',
    totalInstalls: '240k+ Installs',
    avatarUrl: GENERATED_ASSETS.vyntrixAvatar,
    initials: 'VX',
    youtubeUrl: 'https://youtube.com',
    discordUrl: 'https://discord.com',
    xUrl: 'https://x.com',
    specialties: ['Blox Fruits Hubs', 'Ping-Aware Auto Parry', 'Low-Overhead ESP'],
  },
  morynno: {
    slug: 'morynno',
    name: 'Morynno',
    roleLabel: 'Verified Partner & Expedition Scripter',
    joinedDate: 'Joined Mar 2024',
    bio: 'Roblox survival, tycoon, and exploration scripter specializing in Doors, 99 Nights in the Forest, and clean keyless tween-teleport utilities.',
    badgeTag: 'Verified Partner',
    totalInstalls: '165k+ Installs',
    initials: 'MR',
    youtubeUrl: 'https://youtube.com',
    discordUrl: 'https://discord.com',
    xUrl: 'https://x.com',
    specialties: ['Survival ESP', 'Keyless Automation', 'Safe Pathing Teleports'],
  },
};

export const HOME_FAQS: FaqItem[] = [
  {
    id: 'faq-free',
    question: 'Are scripts on HaxScripts free to use?',
    answer:
      'Yes. Every community release listed on HaxScripts can be copied and executed for free. Scripts tagged with the emerald NO KEY badge run immediately without any external key verification steps.',
  },
  {
    id: 'faq-executors',
    question: 'Which Roblox executors are tested and supported?',
    answer:
      'Our team tests new uploads primarily on Solara (Windows) and Delta (Android/Windows), alongside Wave, Synapse Z, Codex, and Arceus X. Check the Tested Executors line on any script detail page before injecting.',
  },
  {
    id: 'faq-how-to-use',
    question: 'How do I run a script from HaxScripts?',
    answer:
      'Open any script card, review the verified features, click the Copy Script button in the code terminal, paste the Lua loader into your preferred Roblox executor, attach to the game client, and press Execute.',
  },
  {
    id: 'faq-updates',
    question: 'How often are scripts checked and updated?',
    answer:
      'HaxScripts releases are checked every week and rapidly patched after Wednesday Roblox client updates. Outdated hubs are flagged or replaced immediately to keep the directory reliable.',
  },
];

function daysAgoIso(daysAgo: number): string {
  const date = new Date(Date.now() - daysAgo * 86_400_000);
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const INITIAL_ANALYTICS_LOGS: AnalyticsLogEntry[] = [
  { id: 'alog-1', creatorSlug: 'vyntrix', date: daysAgoIso(45), views: 4820, clicks: 1220, payout: 20.5 },
  { id: 'alog-2', creatorSlug: 'morynno', date: daysAgoIso(45), views: 2510, clicks: 640, payout: 10.9 },
  { id: 'alog-3', creatorSlug: 'haxscripts', date: daysAgoIso(45), views: 2080, clicks: 510, payout: 8.6 },

  { id: 'alog-4', creatorSlug: 'vyntrix', date: daysAgoIso(36), views: 6450, clicks: 1680, payout: 29.4 },
  { id: 'alog-5', creatorSlug: 'morynno', date: daysAgoIso(36), views: 3810, clicks: 980, payout: 16.9 },
  { id: 'alog-6', creatorSlug: 'novalua', date: daysAgoIso(36), views: 1490, clicks: 375, payout: 6.4 },
  { id: 'alog-7', creatorSlug: 'haxscripts', date: daysAgoIso(36), views: 3100, clicks: 810, payout: 13.7 },

  { id: 'alog-8', creatorSlug: 'vyntrix', date: daysAgoIso(23), views: 5120, clicks: 1310, payout: 21.9 },
  { id: 'alog-9', creatorSlug: 'morynno', date: daysAgoIso(23), views: 2780, clicks: 710, payout: 12.1 },
  { id: 'alog-10', creatorSlug: 'haxscripts', date: daysAgoIso(23), views: 2320, clicks: 580, payout: 9.6 },

  { id: 'alog-11', creatorSlug: 'vyntrix', date: daysAgoIso(17), views: 5890, clicks: 1520, payout: 26.3 },
  { id: 'alog-12', creatorSlug: 'morynno', date: daysAgoIso(17), views: 3290, clicks: 850, payout: 14.6 },
  { id: 'alog-13', creatorSlug: 'novalua', date: daysAgoIso(17), views: 1250, clicks: 310, payout: 5.2 },
  { id: 'alog-14', creatorSlug: 'haxscripts', date: daysAgoIso(17), views: 2740, clicks: 690, payout: 11.8 },

  { id: 'alog-15', creatorSlug: 'vyntrix', date: daysAgoIso(11), views: 4650, clicks: 1190, payout: 19.8 },
  { id: 'alog-16', creatorSlug: 'morynno', date: daysAgoIso(11), views: 2640, clicks: 680, payout: 11.5 },
  { id: 'alog-17', creatorSlug: 'haxscripts', date: daysAgoIso(11), views: 2150, clicks: 540, payout: 9.1 },

  { id: 'alog-18', creatorSlug: 'vyntrix', date: daysAgoIso(8), views: 6120, clicks: 1580, payout: 27.4 },
  { id: 'alog-19', creatorSlug: 'morynno', date: daysAgoIso(8), views: 3420, clicks: 910, payout: 15.8 },
  { id: 'alog-20', creatorSlug: 'novalua', date: daysAgoIso(8), views: 1340, clicks: 340, payout: 5.75 },
  { id: 'alog-21', creatorSlug: 'haxscripts', date: daysAgoIso(8), views: 2890, clicks: 740, payout: 12.9 },

  { id: 'alog-22', creatorSlug: 'vyntrix', date: daysAgoIso(5), views: 4980, clicks: 1290, payout: 22.1 },
  { id: 'alog-23', creatorSlug: 'morynno', date: daysAgoIso(5), views: 2890, clicks: 760, payout: 12.6 },
  { id: 'alog-24', creatorSlug: 'novalua', date: daysAgoIso(5), views: 980, clicks: 240, payout: 4.1 },
  { id: 'alog-25', creatorSlug: 'haxscripts', date: daysAgoIso(5), views: 2410, clicks: 610, payout: 10.2 },

  { id: 'alog-26', creatorSlug: 'vyntrix', date: daysAgoIso(2), views: 5420, clicks: 1410, payout: 24.8 },
  { id: 'alog-27', creatorSlug: 'morynno', date: daysAgoIso(2), views: 3180, clicks: 840, payout: 14.2 },
  { id: 'alog-28', creatorSlug: 'novalua', date: daysAgoIso(2), views: 1120, clicks: 290, payout: 4.85 },
  { id: 'alog-29', creatorSlug: 'haxscripts', date: daysAgoIso(2), views: 2650, clicks: 680, payout: 11.4 },
];

export const INITIAL_WITHDRAWALS: WithdrawalRequest[] = [
  {
    id: 'wd-1',
    creatorSlug: 'vyntrix',
    creatorName: 'Vyntrix',
    method: 'PayPal',
    address: 'vyntrix.dev@gmail.com',
    amount: 85.0,
    date: daysAgoIso(1),
    status: 'Pending',
  },
  {
    id: 'wd-2',
    creatorSlug: 'morynno',
    creatorName: 'Morynno',
    method: 'USDT',
    address: 'TRC20-TX9m8K7vR2nQ4pQv',
    amount: 60.0,
    date: daysAgoIso(3),
    status: 'Pending',
  },
  {
    id: 'wd-3',
    creatorSlug: 'novalua',
    creatorName: 'NovaLua',
    method: 'GCash',
    address: '0917-555-0194',
    amount: 25.0,
    date: daysAgoIso(10),
    status: 'Paid',
  },
  {
    id: 'wd-4',
    creatorSlug: 'vyntrix',
    creatorName: 'Vyntrix',
    method: 'PayPal',
    address: 'vyntrix.dev@gmail.com',
    amount: 140.0,
    date: daysAgoIso(19),
    status: 'Paid',
  },
  {
    id: 'wd-5',
    creatorSlug: 'novalua',
    creatorName: 'NovaLua',
    method: 'PayPal',
    address: 'old.novalua@example.com',
    amount: 18.0,
    date: daysAgoIso(26),
    status: 'Rejected',
  },
];

