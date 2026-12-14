interface PagesContext {
  request: Request;
  env: Record<string, string | undefined>;
}

type ExecutorOS = 'Windows' | 'Android' | 'iOS' | 'Mac';

interface NormalizedExecutor {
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
  status: 'Working' | 'Updated' | 'Patched';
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

const ACCENT_PALETTE = [
  '#38BDF8',
  '#818CF8',
  '#22D3EE',
  '#F43F5E',
  '#10B981',
  '#C084FC',
];

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function mapPlatforms(rawPlatform: unknown, rawType: unknown): ExecutorOS[] {
  const str = `${typeof rawPlatform === 'string' ? rawPlatform : ''} ${
    typeof rawType === 'string' ? rawType : ''
  }`.toLowerCase();
  const list: ExecutorOS[] = [];
  if (str.includes('win')) list.push('Windows');
  if (str.includes('android')) list.push('Android');
  if (str.includes('ios') || str.includes('apple')) list.push('iOS');
  if (str.includes('mac') || str.includes('osx')) list.push('Mac');
  return list.length > 0 ? list : ['Windows'];
}

function mapCost(rawCost: unknown, freeFlag: unknown): 'Free' | 'Paid' | 'Freemium' {
  if (freeFlag === true) return 'Free';
  const str = typeof rawCost === 'string' ? rawCost.toLowerCase() : '';
  if (str.includes('freemium')) return 'Freemium';
  if (str.includes('free')) return 'Free';
  if (str.includes('$') || str.includes('paid') || freeFlag === false) return 'Paid';
  return 'Free';
}

function sanitizeHttpsUrl(raw: unknown): string {
  if (typeof raw !== 'string') return 'https://weao.xyz';
  const trimmed = raw.trim();
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    // Fallback
  }
  return 'https://weao.xyz';
}

export async function onRequestGet(_context: PagesContext): Promise<Response> {
  const headers = {
    'User-Agent': 'WEAO-3PService',
    Accept: 'application/json',
  };

  try {
    const [exploitsRes, versionsRes] = await Promise.all([
      fetch('https://weao.xyz/api/status/exploits', { headers }),
      fetch('https://weao.xyz/api/versions/current', { headers }),
    ]);

    if (!exploitsRes.ok) {
      return new Response(
        JSON.stringify({
          error: `WEAO API returned ${exploitsRes.status}`,
          executors: [],
        }),
        {
          status: 502,
          headers: {
            'Content-Type': 'application/json; charset=utf-8',
            'Cache-Control': 'no-store',
          },
        }
      );
    }

    const rawExploits = (await exploitsRes.json()) as Array<Record<string, unknown>>;
    const rawVersions = versionsRes.ok
      ? ((await versionsRes.json()) as Record<string, unknown>)
      : null;

    const mergedMap = new Map<string, NormalizedExecutor>();

    (Array.isArray(rawExploits) ? rawExploits : [])
      .filter((item) => item && typeof item === 'object' && !item.hidden)
      .forEach((item, idx) => {
        const title = String(item.title || item.name || `Executor ${idx + 1}`).trim();
        const slug = slugify(title) || `executor-${idx + 1}`;
        const updatedStatus = Boolean(item.updateStatus);
        const suncRaw = Number(item.suncPercentage ?? item.uncPercentage ?? 0);
        const suncPercentage = Number.isFinite(suncRaw)
          ? Math.max(0, Math.min(100, Math.round(suncRaw)))
          : 0;
        const keysystem = Boolean(item.keysystem);
        const cost = mapCost(item.cost, item.free);
        const isFreeKeyless = cost === 'Free' && !keysystem;
        const platforms = mapPlatforms(item.platform, item.type);
        const version = String(item.version || 'v1.0.0').trim();
        const websiteUrl = sanitizeHttpsUrl(item.websitelink || item.discordlink);
        const lastUpdated = String(
          item.updatedDate || (updatedStatus ? 'Synced via WEAO' : 'Pending Update')
        );

        const existing = mergedMap.get(slug);
        if (existing) {
          const combinedPlatforms = Array.from(
            new Set<ExecutorOS>([...existing.platforms, ...platforms])
          );
          const bestUpdated = existing.updatedStatus || updatedStatus;
          const bestSunc = Math.max(existing.suncPercentage, suncPercentage);
          const anyFreeKeyless = existing.keyless || isFreeKeyless;

          existing.platforms = combinedPlatforms;
          existing.updatedStatus = bestUpdated;
          existing.status = bestUpdated ? 'Updated' : 'Patched';
          existing.suncPercentage = bestSunc;
          existing.uncLevel = `${bestSunc}% sUNC`;
          existing.execRate = `${bestSunc}%`;
          existing.keyless = anyFreeKeyless;
          existing.keysystem = !anyFreeKeyless && existing.keysystem && keysystem;
          existing.description = `${title} (${existing.version}) tracked live via WEAO across ${combinedPlatforms.join(
            ' & '
          )} with ${bestSunc}% sUNC compatibility.`;
          existing.features = [
            `${bestSunc}% verified sUNC execution compatibility`,
            `${existing.cost} tier · ${anyFreeKeyless ? 'Keyless option available' : 'Key system / Paid'}`,
            `Supports ${combinedPlatforms.join(', ')}`,
          ];
          return;
        }

        mergedMap.set(slug, {
          id: `weao-${slug}`,
          slug,
          name: title,
          title,
          version,
          updatedStatus,
          suncPercentage,
          cost,
          keysystem,
          websiteUrl,
          status: updatedStatus ? 'Updated' : 'Patched',
          platforms,
          keyless: isFreeKeyless,
          uncLevel: `${suncPercentage}% sUNC`,
          execRate: `${suncPercentage}%`,
          highlightTag: updatedStatus
            ? isFreeKeyless
              ? 'Keyless Ready'
              : 'WEAO Verified'
            : 'Updating',
          description: `${title} (${version}) tracked live via WEAO across ${platforms.join(
            ' & '
          )} with ${suncPercentage}% sUNC compatibility.`,
          officialUrl: websiteUrl,
          lastUpdated,
          features: [
            `${suncPercentage}% verified sUNC execution compatibility`,
            `${cost} tier · ${isFreeKeyless ? 'Keyless injection' : keysystem ? 'Key system required' : 'Paid license'}`,
            `Supports ${platforms.join(', ')}`,
          ],
          accentColor: ACCENT_PALETTE[mergedMap.size % ACCENT_PALETTE.length],
        });
      });

    const executors = Array.from(mergedMap.values()).sort((a, b) => {
      if (a.updatedStatus !== b.updatedStatus) return a.updatedStatus ? -1 : 1;
      if (a.suncPercentage !== b.suncPercentage) return b.suncPercentage - a.suncPercentage;
      return a.title.localeCompare(b.title);
    });

    const robloxVersion = String(
      rawVersions?.Windows || rawVersions?.Android || 'version-tracked-live'
    );
    const robloxUpdated = String(
      rawVersions?.WindowsDate || rawVersions?.AndroidDate || 'Synced via WEAO API'
    );

    return new Response(
      JSON.stringify({
        source: 'weao',
        robloxClient: {
          version: robloxVersion,
          updatedAt: robloxUpdated,
        },
        executors,
      }),
      {
        status: 200,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'public, max-age=300',
        },
      }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Failed to reach WEAO API';
    return new Response(
      JSON.stringify({
        error: message,
        executors: [],
      }),
      {
        status: 502,
        headers: {
          'Content-Type': 'application/json; charset=utf-8',
          'Cache-Control': 'no-store',
        },
      }
    );
  }
}
