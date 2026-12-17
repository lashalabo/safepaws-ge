export interface CompressedImageResult {
  blob: Blob;
  dataUrl: string;
  width: number;
  height: number;
  sizeBytes: number;
  originalSizeBytes: number;
  mimeType: 'image/webp';
}

export interface ImageCompressionOptions {
  maxWidth?: number;
  maxBytes?: number;
}

const DEFAULT_MAX_WIDTH = 1080;
const DEFAULT_MAX_BYTES = 150 * 1024; // 150 KB

export function calculateScaledDimensions(
  srcWidth: number,
  srcHeight: number,
  maxWidth: number,
): { width: number; height: number } {
  if (srcWidth <= 0 || srcHeight <= 0) {
    throw new Error('Image dimensions must be positive');
  }
  if (srcWidth <= maxWidth) {
    return { width: Math.round(srcWidth), height: Math.round(srcHeight) };
  }
  const scale = maxWidth / srcWidth;
  return {
    width: Math.round(maxWidth),
    height: Math.max(1, Math.round(srcHeight * scale)),
  };
}

function loadImageElement(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('Failed to decode image'));
    };
    img.src = objectUrl;
  });
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality: number,
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Canvas encoding returned empty blob'));
          return;
        }
        resolve(blob);
      },
      mimeType,
      quality,
    );
  });
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result !== 'string') {
        reject(new Error('Failed to convert compressed blob to data URL'));
        return;
      }
      resolve(reader.result);
    };
    reader.onerror = () => reject(new Error('FileReader failed'));
    reader.readAsDataURL(blob);
  });
}

/**
 * Redraws an uploaded image onto an HTML5 Canvas (stripping all EXIF/GPS metadata),
 * resizes to <= 1080px wide, and compresses to WebP targeting under 150 KB.
 * Explicitly rejects video files.
 */
export async function compressImageToWebP(
  file: File,
  options: ImageCompressionOptions = {},
): Promise<CompressedImageResult> {
  if (file.type.startsWith('video/')) {
    throw new Error(
      'Video uploads are not supported. Paste an external Telegram/TikTok/Instagram/YouTube link instead.',
    );
  }
  if (!file.type.startsWith('image/')) {
    throw new Error('Only image files (JPG, PNG, WebP) are allowed.');
  }

  const maxWidth = options.maxWidth ?? DEFAULT_MAX_WIDTH;
  const maxBytes = options.maxBytes ?? DEFAULT_MAX_BYTES;
  const img = await loadImageElement(file);

  let target = calculateScaledDimensions(
    img.naturalWidth || img.width,
    img.naturalHeight || img.height,
    maxWidth,
  );

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('2D canvas context unavailable');
  }

  let bestBlob: Blob | null = null;
  let bestWidth = target.width;
  let bestHeight = target.height;

  for (let dimensionAttempt = 0; dimensionAttempt < 3; dimensionAttempt += 1) {
    canvas.width = target.width;
    canvas.height = target.height;
    ctx.clearRect(0, 0, target.width, target.height);
    // Redrawing via canvas creates clean pixel data with zero EXIF/camera metadata
    ctx.drawImage(img, 0, 0, target.width, target.height);

    const qualities = [0.84, 0.72, 0.58, 0.44, 0.32];
    for (const quality of qualities) {
      const candidate = await canvasToBlob(canvas, 'image/webp', quality);
      bestBlob = candidate;
      bestWidth = target.width;
      bestHeight = target.height;
      if (candidate.size <= maxBytes) {
        const dataUrl = await blobToDataUrl(candidate);
        return {
          blob: candidate,
          dataUrl,
          width: bestWidth,
          height: bestHeight,
          sizeBytes: candidate.size,
          originalSizeBytes: file.size,
          mimeType: 'image/webp',
        };
      }
    }

    target = {
      width: Math.max(320, Math.round(target.width * 0.75)),
      height: Math.max(240, Math.round(target.height * 0.75)),
    };
  }

  if (!bestBlob) {
    throw new Error('Image compression failed');
  }

  const dataUrl = await blobToDataUrl(bestBlob);
  return {
    blob: bestBlob,
    dataUrl,
    width: bestWidth,
    height: bestHeight,
    sizeBytes: bestBlob.size,
    originalSizeBytes: file.size,
    mimeType: 'image/webp',
  };
}
