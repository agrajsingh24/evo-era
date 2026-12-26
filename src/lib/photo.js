// 256-bit difference hash from a 17x16 greyscale image. It survives resizing and
// recompression, and changes when the scene changes.
export function differenceHash(gray) {
  let hex = "";
  let nibble = 0;
  let count = 0;
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      nibble = (nibble << 1) | (gray[y * 17 + x] > gray[y * 17 + x + 1] ? 1 : 0);
      if (++count % 4 === 0) { hex += nibble.toString(16); nibble = 0; }
    }
  }
  return hex;
}

export function hashDistance(a, b) {
  if (!a || !b || a.length !== b.length) return Infinity;
  let bits = 0;
  for (let i = 0; i < a.length; i++) {
    let x = parseInt(a[i], 16) ^ parseInt(b[i], 16);
    while (x) { bits += x & 1; x >>= 1; }
  }
  return bits;
}

// brightness: mean 0-255. detail: spread of the Laplacian, near zero for blank or badly blurred photos.
export function measureQuality(gray, w, h) {
  let sum = 0;
  for (const v of gray) sum += v;
  let s = 0, sq = 0, n = 0;
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      const l = 4 * gray[i] - gray[i - 1] - gray[i + 1] - gray[i - w] - gray[i + w];
      s += l; sq += l * l; n++;
    }
  }
  return { brightness: sum / gray.length, detail: Math.sqrt(Math.max(0, sq / n - (s / n) ** 2)) };
}

function greyscale(source, w, h) {
  const canvas = document.createElement("canvas");
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(source, 0, 0, w, h);
  const { data } = ctx.getImageData(0, 0, w, h);
  const out = new Float32Array(w * h);
  for (let i = 0; i < out.length; i++) out[i] = 0.299 * data[i * 4] + 0.587 * data[i * 4 + 1] + 0.114 * data[i * 4 + 2];
  return out;
}

// Shrinks a photo and fingerprints it. Drawing to a canvas also drops EXIF data such as GPS.
export function processPhoto(source, sourceWidth, sourceHeight) {
  const scale = Math.min(1, 720 / Math.max(sourceWidth, sourceHeight));
  const w = Math.max(1, Math.round(sourceWidth * scale));
  const h = Math.max(1, Math.round(sourceHeight * scale));
  const canvas = document.createElement("canvas");
  canvas.width = w; canvas.height = h;
  canvas.getContext("2d").drawImage(source, 0, 0, w, h);
  const qw = 240;
  const qh = Math.max(3, Math.round((h / w) * qw));
  return {
    image: canvas.toDataURL("image/jpeg", 0.68),
    hash: differenceHash(greyscale(canvas, 17, 16)),
    quality: measureQuality(greyscale(canvas, qw, qh), qw, qh),
  };
}

export function photoFromFile(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => { resolve(processPhoto(img, img.naturalWidth, img.naturalHeight)); URL.revokeObjectURL(url); };
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("This file could not be opened as a photo.")); };
    img.src = url;
  });
}
