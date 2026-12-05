import {
  ALLOWED_IMAGE_MIME_TYPES,
  MAX_IMAGE_BYTES,
  getDecodedBase64ByteLength,
  type AllowedImageMimeType,
} from "./schema.ts";

export interface CompressedImageResult {
  base64: string;
  mimeType: AllowedImageMimeType;
  previewUrl: string;
  byteSize: number;
}

const MAX_DIMENSION = 1280;
const TARGET_COMPRESSED_BYTES = 1.5 * 1024 * 1024; // ~1.5 MB

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("Could not read file."));
      }
    };
    reader.onerror = () => reject(new Error("Could not read file."));
    reader.readAsDataURL(file);
  });
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not load image."));
    img.src = src;
  });
}

export async function compressImageFile(
  file: File
): Promise<CompressedImageResult> {
  if (!ALLOWED_IMAGE_MIME_TYPES.includes(file.type as AllowedImageMimeType)) {
    throw new Error("Please choose a PNG, JPG, or WebP screenshot or photo.");
  }

  const dataUrl = await readFileAsDataUrl(file);
  const img = await loadImage(dataUrl);

  const scale = Math.min(
    1,
    MAX_DIMENSION / Math.max(img.width || 1, img.height || 1)
  );
  const targetW = Math.max(1, Math.round(img.width * scale));
  const targetH = Math.max(1, Math.round(img.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Could not prepare image. Please try again.");
  }

  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, targetW, targetH);
  ctx.drawImage(img, 0, 0, targetW, targetH);

  const outputMime: AllowedImageMimeType =
    file.type === "image/webp" ? "image/webp" : "image/jpeg";

  let quality = 0.85;
  let compressedUrl = canvas.toDataURL(outputMime, quality);
  let base64 = compressedUrl.split(",")[1] ?? "";
  let byteSize = getDecodedBase64ByteLength(base64);

  while (byteSize > TARGET_COMPRESSED_BYTES && quality > 0.4) {
    quality = Number((quality - 0.15).toFixed(2));
    compressedUrl = canvas.toDataURL("image/jpeg", quality);
    base64 = compressedUrl.split(",")[1] ?? "";
    byteSize = getDecodedBase64ByteLength(base64);
  }

  if (byteSize > MAX_IMAGE_BYTES) {
    throw new Error(
      "This image is still over 4 MB. Please crop it or choose a smaller photo."
    );
  }

  const finalMime: AllowedImageMimeType = compressedUrl.startsWith("data:image/webp")
    ? "image/webp"
    : "image/jpeg";

  return {
    base64,
    mimeType: finalMime,
    previewUrl: compressedUrl,
    byteSize,
  };
}
