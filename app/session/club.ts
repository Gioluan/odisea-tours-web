// The coach's club details. They stay in this browser and are never uploaded.
export interface Club { logo: string; name: string; coach: string; date: string; color: string }
export const NO_CLUB: Club = { logo: "", name: "", coach: "", date: "", color: "#14202B" };

const lum = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const inkOn = (hex: string) => (lum(hex) > 0.3 ? "#14202B" : "#FFFFFF");

/** Shrinks the logo to a clean PNG and finds the club's main colour in it. */
export async function readLogo(file: File): Promise<{ logo: string; color: string | null }> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode();
    const w0 = img.naturalWidth || 600, h0 = img.naturalHeight || 600, k = Math.min(1, 600 / Math.max(w0, h0));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(w0 * k); canvas.height = Math.round(h0 * k);
    const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const bins = new Map<number, { n: number; r: number; g: number; b: number }>();
    for (let i = 0; i < data.length; i += 16) {
      const [r, g, b, a] = [data[i], data[i + 1], data[i + 2], data[i + 3]];
      const hi = Math.max(r, g, b), lo = Math.min(r, g, b);
      if (a < 200 || hi - lo < 50) continue; // skip see-through, white, grey and black
      const key = ((r >> 5) << 10) | ((g >> 5) << 5) | (b >> 5);
      const e = bins.get(key) ?? { n: 0, r: 0, g: 0, b: 0 };
      e.n++; e.r += r; e.g += g; e.b += b; bins.set(key, e);
    }
    const top = [...bins.values()].sort((a, b) => b.n - a.n)[0];
    const color = top ? "#" + [top.r, top.g, top.b].map((v) => Math.round(v / top.n).toString(16).padStart(2, "0")).join("") : null;
    return { logo: canvas.toDataURL("image/png"), color };
  } finally {
    URL.revokeObjectURL(url);
  }
}
