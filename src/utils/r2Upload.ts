import { isMockMode, supabase } from '../services/supabaseClient';
import type { Result } from '../types/domain';
import type { CompressedImageResult } from './imageCompression';

interface PresignResponse {
  uploadUrl: string;
  publicUrl: string;
}

/**
 * Uploads an EXIF-stripped WebP photo via:
 * 1) Cloudflare R2 presigned URL helper (10 GB free, zero egress fees), OR
 * 2) Supabase Storage fallback (`dog-photos` bucket), OR
 * 3) Local Data URL in Mock Data Mode.
 */
export async function uploadCompressedPhoto(
  compressed: CompressedImageResult,
  filenameHint: string,
): Promise<Result<string, string>> {
  const safeBase = filenameHint
    .toLowerCase()
    .replace(/[^a-z0-9-_]/g, '-')
    .slice(0, 40);
  const objectKey = `dogs/${Date.now()}-${safeBase || 'photo'}.webp`;

  const presignEndpoint = import.meta.env.VITE_R2_PRESIGN_ENDPOINT?.trim();

  if (presignEndpoint) {
    try {
      const presignRes = await fetch(presignEndpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          key: objectKey,
          contentType: compressed.mimeType,
          sizeBytes: compressed.sizeBytes,
        }),
      });

      if (!presignRes.ok) {
        return {
          ok: false,
          error: `R2 presign failed (${presignRes.status})`,
        };
      }

      const { uploadUrl, publicUrl } =
        (await presignRes.json()) as PresignResponse;

      const putRes = await fetch(uploadUrl, {
        method: 'PUT',
        headers: { 'Content-Type': compressed.mimeType },
        body: compressed.blob,
      });

      if (!putRes.ok) {
        return {
          ok: false,
          error: `R2 upload failed (${putRes.status})`,
        };
      }

      return { ok: true, value: publicUrl };
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : 'R2 upload error',
      };
    }
  }

  if (!isMockMode() && supabase) {
    try {
      const { error } = await supabase.storage
        .from('dog-photos')
        .upload(objectKey, compressed.blob, {
          contentType: compressed.mimeType,
          upsert: false,
        });

      if (error) {
        return { ok: false, error: error.message };
      }

      const { data } = supabase.storage
        .from('dog-photos')
        .getPublicUrl(objectKey);

      return { ok: true, value: data.publicUrl };
    } catch (err) {
      return {
        ok: false,
        error: err instanceof Error ? err.message : 'Storage upload error',
      };
    }
  }

  return { ok: true, value: compressed.dataUrl };
}
