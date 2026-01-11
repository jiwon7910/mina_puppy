export async function fileToDataUrl(file: File): Promise<string> {
  return await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("파일을 읽지 못했어요."));
    reader.onload = () => resolve(String(reader.result));
    reader.readAsDataURL(file);
  });
}

export async function loadImageFromDataUrl(dataUrl: string): Promise<HTMLImageElement> {
  return await new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("이미지를 불러오지 못했어요."));
    img.src = dataUrl;
  });
}

export function clamp(n: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, n));
}

/**
 * Resize/compress to reduce storage usage.
 * - maxSide: default 1600px
 * - quality: default 0.86 (jpeg/webp)
 */
export async function compressImageFile(
  file: File,
  opts?: { maxSide?: number; quality?: number; preferType?: "image/webp" | "image/jpeg" }
): Promise<{ dataUrl: string; filename: string }> {
  const maxSide = opts?.maxSide ?? 1600;
  const quality = clamp(opts?.quality ?? 0.86, 0.5, 0.95);
  const preferType = opts?.preferType ?? "image/webp";

  const original = await fileToDataUrl(file);
  const img = await loadImageFromDataUrl(original);

  const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
  const w = Math.max(1, Math.round(img.width * scale));
  const h = Math.max(1, Math.round(img.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("캔버스를 사용할 수 없어요.");

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, 0, 0, w, h);

  const type = preferType;
  const out = canvas.toDataURL(type, quality);
  const ext = type === "image/webp" ? "webp" : "jpg";
  const base = file.name.replace(/\.[^/.]+$/, "");
  const filename = `${base}.${ext}`;

  return { dataUrl: out, filename };
}

