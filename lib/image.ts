"use client";

/**
 * Browser-side image compression. Turns a picked photo into a compact data URL
 * so it can live in the device store without blowing the localStorage quota.
 */

export type ImageErrorCode = "bad_type" | "too_large" | "decode";

export class ImageError extends Error {
  code: ImageErrorCode;
  constructor(code: ImageErrorCode) {
    super(code);
    this.code = code;
    this.name = "ImageError";
  }
}

const ALLOWED = ["image/png", "image/jpeg", "image/jpg", "image/webp", "image/gif"];
const MAX_INPUT_BYTES = 12_000_000;

interface Loaded {
  source: CanvasImageSource;
  width: number;
  height: number;
  cleanup: () => void;
}

async function loadImage(file: File): Promise<Loaded> {
  if (typeof createImageBitmap === "function") {
    try {
      const bmp = await createImageBitmap(file, { imageOrientation: "from-image" });
      return { source: bmp, width: bmp.width, height: bmp.height, cleanup: () => bmp.close() };
    } catch {
      // Fall through to the <img> path (older browsers, odd formats).
    }
  }
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    await new Promise<void>((resolve, reject) => {
      img.onload = () => resolve();
      img.onerror = () => reject(new ImageError("decode"));
      img.src = url;
    });
    return {
      source: img,
      width: img.naturalWidth,
      height: img.naturalHeight,
      cleanup: () => URL.revokeObjectURL(url),
    };
  } catch (err) {
    URL.revokeObjectURL(url);
    throw err instanceof ImageError ? err : new ImageError("decode");
  }
}

export async function compressImage(
  file: File,
  opts: { maxDim?: number; quality?: number; maxChars?: number } = {},
): Promise<string> {
  const maxDim = opts.maxDim ?? 1200;
  const quality = opts.quality ?? 0.82;
  const maxChars = opts.maxChars ?? 800_000;

  if (!ALLOWED.includes(file.type.toLowerCase())) throw new ImageError("bad_type");
  if (file.size > MAX_INPUT_BYTES) throw new ImageError("too_large");

  const { source, width, height, cleanup } = await loadImage(file);
  try {
    if (!width || !height) throw new ImageError("decode");
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new ImageError("decode");

    const supportsWebp = canvas.toDataURL("image/webp").startsWith("data:image/webp");
    const mime = supportsWebp ? "image/webp" : "image/jpeg";
    const baseScale = Math.min(1, maxDim / Math.max(width, height));
    const scales = [1, 0.82, 0.66, 0.52, 0.4, 0.3];
    const qualities = [quality, 0.72, 0.6, 0.5];
    let last = "";

    for (const factor of scales) {
      const s = baseScale * factor;
      const w = Math.max(1, Math.round(width * s));
      const h = Math.max(1, Math.round(height * s));
      canvas.width = w;
      canvas.height = h;
      ctx.clearRect(0, 0, w, h);
      if (mime === "image/jpeg") {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, w, h);
      }
      ctx.drawImage(source, 0, 0, w, h);
      for (const q of qualities) {
        const out = canvas.toDataURL(mime, q);
        last = out;
        if (out.length <= maxChars) return out;
      }
    }

    // Last resort: accept a slightly larger string if it still fits comfortably.
    if (last && last.length <= maxChars * 1.4) return last;
    throw new ImageError("too_large");
  } finally {
    cleanup();
  }
}
