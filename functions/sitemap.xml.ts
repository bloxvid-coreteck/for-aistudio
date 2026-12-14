interface PagesContext {
  request: Request;
  env: Record<string, string | undefined>;
}

const BASE_URL = 'https://www.haxscripts.com';

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function toIsoDate(raw: unknown): string {
  if (typeof raw === 'string' && raw) {
    const d = new Date(raw);
    if (!Number.isNaN(d.getTime())) return d.toISOString().split('T')[0];
  }
  return new Date().toISOString().split('T')[0];
}

function urlNode(
  loc: string,
  lastmod?: string,
  changefreq: 'daily' | 'weekly' | 'monthly' = 'daily',
  priority = '0.8'
): string {
  return [
    '  <url>',
    `    <loc>${escapeXml(loc)}</loc>`,
    lastmod ? `    <lastmod>${escapeXml(lastmod)}</lastmod>` : '',
    `    <changefreq>${changefreq}</changefreq>`,
    `    <priority>${priority}</priority>`,
    '  </url>',
  ]
    .filter(Boolean)
    .join('\n');
}

export async function onRequestGet(context: PagesContext): Promise<Response> {
  const supabaseUrl = context.env.SUPABASE_URL || context.env.VITE_SUPABASE_URL;
  const supabaseKey =
    context.env.SUPABASE_ANON_KEY || context.env.VITE_SUPABASE_ANON_KEY;

  const nodes: string[] = [
    urlNode(`${BASE_URL}/`, undefined, 'daily', '1.0'),
    urlNode(`${BASE_URL}/discover`, undefined, 'daily', '0.9'),
    urlNode(`${BASE_URL}/executor`, undefined, 'daily', '0.9'),
    urlNode(`${BASE_URL}/about-us`, undefined, 'monthly', '0.6'),
  ];

  if (supabaseUrl && supabaseKey) {
    const headers = {
      apikey: supabaseKey,
      Authorization: `Bearer ${supabaseKey}`,
      Accept: 'application/json',
    };

    try {
      const [scriptsRes, creatorsRes] = await Promise.all([
        fetch(
          `${supabaseUrl}/rest/v1/scripts?working_status=in.(active,patched)&select=slug,game_slug,updated_at,created_at&order=updated_at.desc&limit=1000`,
          { headers, signal: AbortSignal.timeout(4000) }
        ),
        fetch(
          `${supabaseUrl}/rest/v1/public_creators?select=slug,created_at&limit=500`,
          { headers, signal: AbortSignal.timeout(4000) }
        ),
      ]);

      const gameLastMod = new Map<string, string>();

      if (scriptsRes.ok) {
        const scripts = (await scriptsRes.json()) as Array<{
          slug?: string;
          game_slug?: string;
          updated_at?: string;
          created_at?: string;
        }>;

        for (const s of scripts) {
          if (!s.slug) continue;
          const mod = toIsoDate(s.updated_at || s.created_at);
          nodes.push(urlNode(`${BASE_URL}/script/${encodeURIComponent(s.slug)}`, mod, 'weekly', '0.85'));

          if (s.game_slug) {
            const prev = gameLastMod.get(s.game_slug);
            if (!prev || mod > prev) gameLastMod.set(s.game_slug, mod);
          }
        }

        for (const [gameSlug, mod] of gameLastMod.entries()) {
          nodes.push(urlNode(`${BASE_URL}/game/${encodeURIComponent(gameSlug)}`, mod, 'daily', '0.8'));
        }
      }

      if (creatorsRes.ok) {
        const creators = (await creatorsRes.json()) as Array<{
          slug?: string;
          created_at?: string;
        }>;
        for (const c of creators) {
          if (!c.slug) continue;
          nodes.push(
            urlNode(
              `${BASE_URL}/creator/${encodeURIComponent(c.slug)}`,
              toIsoDate(c.created_at),
              'weekly',
              '0.7'
            )
          );
        }
      }
    } catch {
      // Fall back to core static URLs if Supabase times out
    }
  }

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${nodes.join(
    '\n'
  )}\n</urlset>`;

  return new Response(xml, {
    status: 200,
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
      'Cache-Control': 'public, max-age=300',
    },
  });
}
