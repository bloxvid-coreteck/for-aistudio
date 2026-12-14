interface MiddlewareContext {
  request: Request;
  env: Record<string, string | undefined>;
  next: () => Promise<Response>;
}

const BASE_URL = 'https://www.haxscripts.com';
const DEFAULT_IMAGE = `${BASE_URL}/og-banner.png`;

interface PageMeta {
  title: string;
  description: string;
  canonical: string;
  image: string;
  ogType?: 'website' | 'article' | 'profile';
  robots?: string;
  jsonLd?: Record<string, unknown>;
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeHttpsImage(url: unknown): string {
  if (typeof url === 'string' && url.trim().startsWith('https://')) {
    return url.trim();
  }
  return DEFAULT_IMAGE;
}

function cleanText(raw: unknown, fallback: string, maxLen = 158): string {
  if (typeof raw !== 'string') return fallback;
  const normalized = raw.replace(/\s+/g, ' ').trim();
  if (!normalized) return fallback;
  return normalized.length > maxLen
    ? `${normalized.slice(0, maxLen - 3).trim()}...`
    : normalized;
}

function injectHeadMeta(html: string, meta: PageMeta): string {
  let cleaned = html
    .replace(/<title>[\s\S]*?<\/title>/gi, '')
    .replace(/<meta[^>]+name=["']description["'][^>]*>/gi, '')
    .replace(/<meta[^>]+name=["']robots["'][^>]*>/gi, '')
    .replace(/<link[^>]+rel=["']canonical["'][^>]*>/gi, '')
    .replace(/<meta[^>]+property=["']og:(type|title|description|url|image|image:width|image:height|image:alt)["'][^>]*>/gi, '')
    .replace(/<meta[^>]+name=["']twitter:(title|description|image)["'][^>]*>/gi, '');

  const robots = meta.robots || 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';
  const ogType = meta.ogType || 'website';

  const headBlock = [
    `<title>${escapeHtml(meta.title)}</title>`,
    `<meta name="description" content="${escapeHtml(meta.description)}" />`,
    `<meta name="robots" content="${escapeHtml(robots)}" />`,
    `<link rel="canonical" href="${escapeHtml(meta.canonical)}" />`,
    `<meta property="og:type" content="${ogType}" />`,
    `<meta property="og:url" content="${escapeHtml(meta.canonical)}" />`,
    `<meta property="og:title" content="${escapeHtml(meta.title)}" />`,
    `<meta property="og:description" content="${escapeHtml(meta.description)}" />`,
    `<meta property="og:image" content="${escapeHtml(meta.image)}" />`,
    `<meta property="og:image:alt" content="${escapeHtml(meta.title)}" />`,
    `<meta name="twitter:title" content="${escapeHtml(meta.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(meta.description)}" />`,
    `<meta name="twitter:image" content="${escapeHtml(meta.image)}" />`,
    meta.jsonLd
      ? `<script type="application/ld+json">${JSON.stringify(meta.jsonLd).replace(/</g, '\\u003c')}</script>`
      : '',
  ]
    .filter(Boolean)
    .join('\n    ');

  return cleaned.replace(/<\/head>/i, `    ${headBlock}\n  </head>`);
}

export async function onRequest(context: MiddlewareContext): Promise<Response> {
  const url = new URL(context.request.url);
  const path = url.pathname.replace(/\/+$/, '') || '/';

  // Skip APIs, sitemap, and static asset files immediately
  if (
    path.startsWith('/api/') ||
    path === '/sitemap.xml' ||
    path === '/robots.txt' ||
    /\.[a-z0-9]+$/i.test(path)
  ) {
    return context.next();
  }

  const response = await context.next();
  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('text/html')) {
    return response;
  }

  const supabaseUrl = context.env.SUPABASE_URL || context.env.VITE_SUPABASE_URL;
  const supabaseKey =
    context.env.SUPABASE_ANON_KEY || context.env.VITE_SUPABASE_ANON_KEY;

  let meta: PageMeta | null = null;

  if (path === '/admin' || path === '/studio') {
    meta = {
      title: `${path === '/admin' ? 'Admin CMS' : 'Creator Studio'} | HaxScripts`,
      description: 'HaxScripts private creator and management workspace.',
      canonical: `${BASE_URL}${path}`,
      image: DEFAULT_IMAGE,
      robots: 'noindex, nofollow',
    };
  } else if (path === '/discover') {
    meta = {
      title: 'Discover Free Roblox Scripts & Keyless Hubs | HaxScripts',
      description:
        'Search and filter verified Roblox Lua scripts by game, creator, trending installs, and keyless support. Copy tested scripts in one click.',
      canonical: `${BASE_URL}/discover`,
      image: DEFAULT_IMAGE,
    };
  } else if (path === '/executor') {
    meta = {
      title: 'Live Roblox Executors Status (Solara, Delta, Wave) | HaxScripts',
      description:
        'Check live Roblox client versions, sUNC scores, keyless support, and updated status for Solara, Delta, Wave, and more via WEAO sync.',
      canonical: `${BASE_URL}/executor`,
      image: DEFAULT_IMAGE,
    };
  } else if (path === '/about-us') {
    meta = {
      title: 'About HaxScripts — Verified Roblox Script Community',
      description:
        'Learn about HaxScripts, how community Roblox Lua scripts are verified before listing, supported executors, and responsible use guidelines.',
      canonical: `${BASE_URL}/about-us`,
      image: DEFAULT_IMAGE,
    };
  } else if (supabaseUrl && supabaseKey) {
    const headers = {
      apikey: supabaseKey,
      Authorization: `Bearer ${supabaseKey}`,
      Accept: 'application/json',
    };

    try {
      if (path.startsWith('/script/')) {
        const slug = decodeURIComponent(path.slice('/script/'.length));
        const res = await fetch(
          `${supabaseUrl}/rest/v1/scripts?slug=eq.${encodeURIComponent(
            slug
          )}&working_status=in.(active,patched)&select=slug,title,game_name,game_slug,thumbnail_url,description,key_required,working_status,tested_executors,updated_at,created_at&limit=1`,
          { headers, signal: AbortSignal.timeout(2500) }
        );
        if (res.ok) {
          const rows = (await res.json()) as Array<Record<string, unknown>>;
          const s = rows[0];
          if (s) {
            const title = String(s.title || 'Roblox Script');
            const game = String(s.game_name || 'Roblox');
            const keyLabel = s.key_required ? 'Key Required' : 'Keyless (No Key)';
            const execs = Array.isArray(s.tested_executors) && s.tested_executors.length > 0
              ? (s.tested_executors as string[]).join(', ')
              : 'Solara & Delta';
            const fallbackDesc = `${title} for ${game} (${keyLabel}). Tested on ${execs}. Copy verified Lua script on HaxScripts.`;
            const desc = cleanText(s.description, fallbackDesc);
            const canonical = `${BASE_URL}/script/${encodeURIComponent(String(s.slug))}`;
            const image = safeHttpsImage(s.thumbnail_url);

            meta = {
              title: `${title} (${game}) | HaxScripts`,
              description: desc,
              canonical,
              image,
              ogType: 'article',
              jsonLd: {
                '@context': 'https://schema.org',
                '@graph': [
                  {
                    '@type': 'Article',
                    headline: title,
                    description: desc,
                    image,
                    datePublished: s.created_at,
                    dateModified: s.updated_at || s.created_at,
                    mainEntityOfPage: canonical,
                    publisher: { '@id': `${BASE_URL}/#organization` },
                  },
                  {
                    '@type': 'BreadcrumbList',
                    itemListElement: [
                      { '@type': 'ListItem', position: 1, name: 'Home', item: `${BASE_URL}/` },
                      { '@type': 'ListItem', position: 2, name: 'Discover', item: `${BASE_URL}/discover` },
                      { '@type': 'ListItem', position: 3, name: title, item: canonical },
                    ],
                  },
                ],
              },
            };
          }
        }
      } else if (path.startsWith('/game/')) {
        const gameSlug = decodeURIComponent(path.slice('/game/'.length));
        const res = await fetch(
          `${supabaseUrl}/rest/v1/scripts?game_slug=eq.${encodeURIComponent(
            gameSlug
          )}&working_status=in.(active,patched)&select=game_name,game_slug,thumbnail_url,key_required&limit=50`,
          { headers, signal: AbortSignal.timeout(2500) }
        );
        if (res.ok) {
          const rows = (await res.json()) as Array<Record<string, unknown>>;
          if (rows.length > 0) {
            const gameName = String(rows[0].game_name || gameSlug);
            const keylessCount = rows.filter((r) => !r.key_required).length;
            const thumb = rows.find((r) => typeof r.thumbnail_url === 'string' && r.thumbnail_url.startsWith('https://'))?.thumbnail_url;
            meta = {
              title: `${gameName} Scripts (${rows.length} Free) | HaxScripts`,
              description: `Browse ${rows.length} verified ${gameName} Roblox Lua scripts (${keylessCount} keyless). Checked and tested for compatible executors on HaxScripts.`,
              canonical: `${BASE_URL}/game/${encodeURIComponent(gameSlug)}`,
              image: safeHttpsImage(thumb),
            };
          }
        }
      } else if (path.startsWith('/creator/')) {
        const slug = decodeURIComponent(path.slice('/creator/'.length));
        const res = await fetch(
          `${supabaseUrl}/rest/v1/public_creators?slug=eq.${encodeURIComponent(
            slug
          )}&select=slug,display_name,bio,banner_url,avatar_url&limit=1`,
          { headers, signal: AbortSignal.timeout(2500) }
        );
        if (res.ok) {
          const rows = (await res.json()) as Array<Record<string, unknown>>;
          const c = rows[0];
          if (c) {
            const name = String(c.display_name || slug);
            meta = {
              title: `${name} — Verified Roblox Script Creator | HaxScripts`,
              description: cleanText(
                c.bio,
                `Browse verified Roblox scripts and releases published by ${name} on HaxScripts.`
              ),
              canonical: `${BASE_URL}/creator/${encodeURIComponent(String(c.slug))}`,
              image: safeHttpsImage(c.banner_url || c.avatar_url),
              ogType: 'profile',
            };
          }
        }
      }
    } catch {
      // Fall back to default index.html meta if Supabase times out
    }
  }

  if (!meta) {
    return response;
  }

  const html = await response.text();
  const updatedHtml = injectHeadMeta(html, meta);

  const headers = new Headers(response.headers);
  headers.delete('content-length');

  return new Response(updatedHtml, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}
