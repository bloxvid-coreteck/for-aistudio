import { isSupabaseConfigured } from './supabase';

export type UploadImageFolder = 'thumbnails' | 'banners' | 'avatars';

const ALLOWED_EXTENSIONS = new Set(['png', 'jpg', 'jpeg', 'webp']);
export const MAX_UPLOAD_IMAGE_BYTES = 4 * 1024 * 1024;

export interface ImageUploadResult {
  ok: boolean;
  url?: string;
  isLocalPreview?: boolean;
  error?: string;
}

function getFileExtension(name: string): string | null {
  const idx = name.lastIndexOf('.');
  if (idx < 0) return null;
  const ext = name.slice(idx + 1).toLowerCase();
  return ALLOWED_EXTENSIONS.has(ext) ? ext : null;
}

function readFileAsBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = result.indexOf(',');
      resolve(commaIdx !== -1 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });
}

export async function uploadImageAsset(
  file: File,
  folder: UploadImageFolder,
  accessToken?: string | null
): Promise<ImageUploadResult> {
  const ext = getFileExtension(file.name);
  if (!ext && !file.type.startsWith('image/')) {
    return {
      ok: false,
      error: 'Unsupported file format. Please upload .png, .jpg, or .webp.',
    };
  }
  if (file.size > MAX_UPLOAD_IMAGE_BYTES) {
    return {
      ok: false,
      error: 'Image exceeds the 4 MB upload limit.',
    };
  }

  if (isSupabaseConfigured && accessToken) {
    try {
      const base64Content = await readFileAsBase64(file);
      const res = await fetch('/api/upload-image', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          filename: file.name || `image.${ext || 'png'}`,
          base64Content,
          folder,
        }),
      });

      const contentType = res.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const data = (await res.json()) as { url?: string; error?: string };
        if (res.ok && data.url) {
          return { ok: true, url: data.url, isLocalPreview: false };
        }
        return {
          ok: false,
          error: data.error || `Image upload failed (${res.status}).`,
        };
      }
    } catch {
      // Fall back to local object URL when Cloudflare Pages Function is unavailable (local preview)
    }
  }

  const previewUrl = URL.createObjectURL(file);
  return { ok: true, url: previewUrl, isLocalPreview: true };
}
