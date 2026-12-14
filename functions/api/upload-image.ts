interface PagesEnv {
  GITHUB_TOKEN?: string;
  GITHUB_OWNER?: string;
  GITHUB_REPO?: string;
  SUPABASE_URL?: string;
  SUPABASE_ANON_KEY?: string;
}

interface PagesContext {
  request: Request;
  env: PagesEnv;
}

const ALLOWED_FOLDERS = new Set(['thumbnails', 'banners', 'avatars']);
const ALLOWED_EXTENSIONS = new Set(['png', 'jpg', 'jpeg', 'webp']);
const MAX_IMAGE_BYTES = 4 * 1024 * 1024; // 4 MB

function jsonResponse(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
    },
  });
}

function extractExtension(filename: string): string | null {
  const clean = filename.trim().toLowerCase();
  const lastDot = clean.lastIndexOf('.');
  if (lastDot < 0) return null;
  const ext = clean.slice(lastDot + 1);
  return ALLOWED_EXTENSIONS.has(ext) ? ext : null;
}

function sanitizeBaseName(filename: string): string {
  const withoutExt = filename.replace(/\.[^/.]+$/, '');
  const slug = withoutExt
    .toLowerCase()
    .replace(/[^a-z0-9-_]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return slug || 'upload';
}

function stripBase64Header(raw: string): string {
  const trimmed = raw.trim();
  const commaIdx = trimmed.indexOf(',');
  if (trimmed.startsWith('data:') && commaIdx !== -1) {
    return trimmed.slice(commaIdx + 1).replace(/\s+/g, '');
  }
  return trimmed.replace(/\s+/g, '');
}

function estimateDecodedBytes(base64: string): number {
  const len = base64.length;
  if (len === 0) return 0;
  let padding = 0;
  if (base64.endsWith('==')) padding = 2;
  else if (base64.endsWith('=')) padding = 1;
  return Math.floor((len * 3) / 4) - padding;
}

export async function onRequestPost(context: PagesContext): Promise<Response> {
  const { request, env } = context;

  const { GITHUB_TOKEN, GITHUB_OWNER, GITHUB_REPO, SUPABASE_URL, SUPABASE_ANON_KEY } = env;
  if (!GITHUB_TOKEN || !GITHUB_OWNER || !GITHUB_REPO || !SUPABASE_URL || !SUPABASE_ANON_KEY) {
    return jsonResponse(
      { error: 'Upload service environment variables are not configured on the server.' },
      500
    );
  }

  const authHeader = request.headers.get('Authorization') || '';
  const match = /^Bearer\s+(.+)$/i.exec(authHeader.trim());
  const accessToken = match?.[1]?.trim();
  if (!accessToken) {
    return jsonResponse({ error: 'Missing Authorization Bearer token.' }, 401);
  }

  // 1. Verify Supabase JWT
  const userRes = await fetch(`${SUPABASE_URL.replace(/\/+$/, '')}/auth/v1/user`, {
    method: 'GET',
    headers: {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!userRes.ok) {
    return jsonResponse({ error: 'Invalid or expired Supabase session.' }, 401);
  }

  const userData = (await userRes.json()) as { id?: string };
  const userId = userData?.id;
  if (!userId) {
    return jsonResponse({ error: 'Unable to resolve authenticated user.' }, 401);
  }

  // 2. Verify creator profile role (reject 'pending' and 'suspended')
  const profileUrl = `${SUPABASE_URL.replace(
    /\/+$/,
    ''
  )}/rest/v1/profiles?id=eq.${encodeURIComponent(userId)}&select=id,role,slug`;
  const profileRes = await fetch(profileUrl, {
    method: 'GET',
    headers: {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${accessToken}`,
      Accept: 'application/json',
    },
  });

  if (!profileRes.ok) {
    return jsonResponse({ error: 'Failed to verify creator profile permissions.' }, 403);
  }

  const profiles = (await profileRes.json()) as Array<{
    id?: string;
    role?: string;
    slug?: string;
  }>;
  const profile = profiles?.[0];
  if (
    !profile ||
    !profile.role ||
    profile.role === 'pending' ||
    profile.role === 'suspended'
  ) {
    return jsonResponse(
      { error: 'Creator account is pending approval or suspended and cannot upload assets.' },
      403
    );
  }

  // 3. Parse & validate request payload
  let payload: { filename?: unknown; base64Content?: unknown; folder?: unknown };
  try {
    payload = (await request.json()) as {
      filename?: unknown;
      base64Content?: unknown;
      folder?: unknown;
    };
  } catch {
    return jsonResponse({ error: 'Invalid JSON request body.' }, 400);
  }

  const filename = typeof payload.filename === 'string' ? payload.filename : '';
  const folder = typeof payload.folder === 'string' ? payload.folder.trim().toLowerCase() : 'thumbnails';
  const rawBase64 = typeof payload.base64Content === 'string' ? payload.base64Content : '';

  if (!ALLOWED_FOLDERS.has(folder)) {
    return jsonResponse({ error: 'Invalid upload folder.' }, 400);
  }

  const ext = extractExtension(filename);
  if (!ext) {
    return jsonResponse(
      { error: 'Unsupported file type. Allowed formats: .png, .jpg, .jpeg, .webp' },
      400
    );
  }

  const cleanBase64 = stripBase64Header(rawBase64);
  if (!cleanBase64 || !/^[A-Za-z0-9+/=]+$/.test(cleanBase64)) {
    return jsonResponse({ error: 'Invalid base64 image payload.' }, 400);
  }

  const byteSize = estimateDecodedBytes(cleanBase64);
  if (byteSize <= 0 || byteSize > MAX_IMAGE_BYTES) {
    return jsonResponse(
      { error: 'Image size exceeds the 4 MB limit.' },
      413
    );
  }

  // 4. Commit to GitHub CDN repository
  const safeCreatorSlug = (profile.slug || 'creator').replace(/[^a-z0-9-]/gi, '').toLowerCase();
  const safeName = sanitizeBaseName(filename);
  const targetPath = `${folder}/${safeCreatorSlug}-${Date.now()}-${safeName}.${ext}`;

  const githubApiUrl = `https://api.github.com/repos/${encodeURIComponent(
    GITHUB_OWNER
  )}/${encodeURIComponent(GITHUB_REPO)}/contents/${targetPath}`;

  const ghRes = await fetch(githubApiUrl, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${GITHUB_TOKEN}`,
      Accept: 'application/vnd.github+json',
      'User-Agent': 'HaxScripts-CDN-Uploader',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      message: `chore(cdn): upload ${targetPath}`,
      content: cleanBase64,
      branch: 'main',
    }),
  });

  if (!ghRes.ok) {
    const errText = await ghRes.text().catch(() => '');
    return jsonResponse(
      {
        error: `GitHub upload failed (${ghRes.status}). ${errText.slice(0, 180)}`.trim(),
      },
      502
    );
  }

  const cdnUrl = `https://cdn.jsdelivr.net/gh/${GITHUB_OWNER}/${GITHUB_REPO}@main/${targetPath}`;
  return jsonResponse({ url: cdnUrl, path: targetPath }, 200);
}
