const IMAGE_EXT_REGEX = /\.(jpg|jpeg|png|webp|heic|heif)$/i;
const HEIC_REGEX = /\.(heic|heif)$/i;
const MAX_DIMENSION = 2000;
const SKIP_COMPRESSION_BYTES = 1_200_000;
const TARGET_INLINE_BYTES = 2_200_000;

function isCompressibleImage(file: File): boolean {
  if (file.type === "image/svg+xml" || file.type === "image/gif") return false;
  return file.type.startsWith("image/") || IMAGE_EXT_REGEX.test(file.name);
}

function isHeicFile(file: File): boolean {
  const mime = file.type.toLowerCase();
  return mime === "image/heic" || mime === "image/heif" || HEIC_REGEX.test(file.name);
}

async function decodeImageElement(file: File): Promise<{
  width: number;
  height: number;
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void;
  cleanup: () => void;
}> {
  if (typeof createImageBitmap === "function") {
    try {
      const bitmap = await createImageBitmap(file);
      return {
        width: bitmap.width,
        height: bitmap.height,
        draw: (ctx, w, h) => ctx.drawImage(bitmap, 0, 0, w, h),
        cleanup: () => bitmap.close(),
      };
    } catch {
      // Fallback to HTMLImageElement below
    }
  }

  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      resolve({
        width: img.naturalWidth || img.width,
        height: img.naturalHeight || img.height,
        draw: (ctx, w, h) => ctx.drawImage(img, 0, 0, w, h),
        cleanup: () => URL.revokeObjectURL(objectUrl),
      });
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Image decoding failed"));
    };
    img.src = objectUrl;
  });
}

function canvasToBlob(canvas: HTMLCanvasElement, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
}

/**
 * Downscales and compresses large phone camera images (or HEIC photos) into a JPEG File
 * safely below the serverless inline payload threshold without losing handwriting legibility.
 */
export async function compressImageForUpload(file: File): Promise<File> {
  if (typeof window === "undefined" || !isCompressibleImage(file)) {
    return file;
  }

  const heic = isHeicFile(file);
  if (!heic && file.size <= SKIP_COMPRESSION_BYTES) {
    return file;
  }

  let decoded;
  try {
    decoded = await decodeImageElement(file);
  } catch {
    if (heic) {
      throw new Error("This browser cannot convert HEIC photos. Please save/share as JPG or PDF and try again.");
    }
    return file;
  }

  try {
    const longestSide = Math.max(decoded.width, decoded.height);
    const scale = longestSide > MAX_DIMENSION ? MAX_DIMENSION / longestSide : 1;
    const targetWidth = Math.max(1, Math.round(decoded.width * scale));
    const targetHeight = Math.max(1, Math.round(decoded.height * scale));

    const canvas = document.createElement("canvas");
    canvas.width = targetWidth;
    canvas.height = targetHeight;

    const ctx = canvas.getContext("2d");
    if (!ctx) return file;

    // White background prevents transparent PNG regions turning black in JPEG
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, targetWidth, targetHeight);
    decoded.draw(ctx, targetWidth, targetHeight);

    let blob = await canvasToBlob(canvas, 0.85);
    if (blob && blob.size > TARGET_INLINE_BYTES) {
      blob = await canvasToBlob(canvas, 0.72);
    }
    if (blob && blob.size > TARGET_INLINE_BYTES) {
      blob = await canvasToBlob(canvas, 0.58);
    }

    if (!blob || (!heic && blob.size >= file.size && file.size <= TARGET_INLINE_BYTES)) {
      return file;
    }

    const baseName = file.name.replace(/\.[^.]+$/, "") || "answer-sheet";
    return new File([blob], `${baseName}.jpg`, {
      type: "image/jpeg",
      lastModified: Date.now(),
    });
  } finally {
    decoded.cleanup();
  }
}
