// ===== OKLCH Color Utilities =====
// OKLCH is a perceptually uniform color space. These utilities convert
// OKLCH values to RGB/HEX for React Native (which doesn't natively support OKLCH).

/**
 * Convert OKLCH to sRGB.
 * Oklch values: L[0-1], C[0-0.4], H[0-360]
 * Returns [r, g, b] in 0-1 range.
 */
function oklchToLinearRGB(l: number, c: number, h: number): [number, number, number] {
  const a = c * Math.cos((h * Math.PI) / 180);
  const b = c * Math.sin((h * Math.PI) / 180);

  const l_ = l + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = l - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = l - 0.0894841775 * a - 1.291485548 * b;

  const l3 = l_ * l_ * l_;
  const m3 = m_ * m_ * m_;
  const s3 = s_ * s_ * s_;

  return [
    4.0767416621 * l3 - 3.3077115913 * m3 + 0.2309699292 * s3,
    -1.2684380046 * l3 + 2.6097574011 * m3 - 0.3413193965 * s3,
    -0.0041960863 * l3 - 0.7034186147 * m3 + 1.707614701 * s3,
  ];
}

function linearToSRGB(c: number): number {
  const abs = Math.abs(c);
  if (abs > 0.0031308) {
    return Math.sign(c) * (1.055 * Math.pow(abs, 1 / 2.4) - 0.055);
  }
  return 12.92 * c;
}

function srgbToLinear(c: number): number {
  const abs = Math.abs(c);
  if (abs > 0.04045) {
    return Math.sign(c) * Math.pow((abs + 0.055) / 1.055, 2.4);
  }
  return c / 12.92;
}

function srgbToOKLCH(r: number, g: number, b: number): [number, number, number] {
  const r_ = srgbToLinear(r);
  const g_ = srgbToLinear(g);
  const b_ = srgbToLinear(b);

  const l_ = 0.4122214708 * r_ + 0.5363325363 * g_ + 0.0514459929 * b_;
  const m_ = 0.2119034982 * r_ + 0.6806995451 * g_ + 0.1073969566 * b_;
  const s_ = 0.0883024619 * r_ + 0.2817188376 * g_ + 0.6299787005 * b_;

  const l3 = Math.cbrt(l_);
  const m3 = Math.cbrt(m_);
  const s3 = Math.cbrt(s_);

  const L = 0.2104542553 * l3 + 0.793617785 * m3 - 0.0040720468 * s3;
  const a = 1.9779984951 * l3 - 2.428592205 * m3 + 0.4505937099 * s3;
  const b_ok = 0.0259040371 * l3 + 0.7827717662 * m3 - 0.808675766 * s3;

  const C = Math.sqrt(a * a + b_ok * b_ok);
  const H = (Math.atan2(b_ok, a) * 180) / Math.PI;
  const H_norm = H < 0 ? H + 360 : H;

  return [L, C, H_norm];
}

/**
 * Convert OKLCH values to HEX color string.
 * @param L - Lightness (0-100 scale, e.g. 62)
 * @param C - Chroma (0-100 scale, e.g. 13)
 * @param H - Hue (0-360, e.g. 40)
 * @param alpha - Opacity 0-1 (optional)
 * @returns HEX color string like #D4784A
 */
export function oklch(L: number, C: number, H: number, alpha?: number): string {
  const l = L / 100;
  const c = C / 100;

  const [rL, gL, bL] = oklchToLinearRGB(l, c, H);

  const r = Math.round(linearToSRGB(rL) * 255);
  const g = Math.round(linearToSRGB(gL) * 255);
  const bl = Math.round(linearToSRGB(bL) * 255);

  const clamp = (v: number) => Math.max(0, Math.min(255, v));

  if (alpha !== undefined) {
    return `rgba(${clamp(r)}, ${clamp(g)}, ${clamp(bl)}, ${alpha})`;
  }

  return `#${[clamp(r), clamp(g), clamp(bl)]
    .map((v) => v.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase()}`;
}

/**
 * Convert a HEX color to OKLCH string for documentation.
 * Returns a human-readable string like "oklch(62% 0.13 40)"
 */
export function hexToOklch(hex: string): string {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.substring(0, 2), 16) / 255;
  const g = parseInt(clean.substring(2, 4), 16) / 255;
  const b = parseInt(clean.substring(4, 6), 16) / 255;

  const [L, C, H] = srgbToOKLCH(r, g, b);

  const Lpct = Math.round(L * 100);
  const Cpct = Math.round(C * 100);
  const Hround = Math.round(H);

  return `oklch(${Lpct}% ${(Cpct / 100).toFixed(2)} ${Hround})`;
}
