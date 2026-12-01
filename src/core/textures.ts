/**
 * [INPUT]: none (uses Canvas 2D procedural drawing primitives)
 * [OUTPUT]: exports createPaperNoisePattern, createDotGridPattern, drawAuraMeshBackground, drawInkWashCorner, drawBookSpineShadow, drawRadialVignette, drawCornerCrosses, drawCornerBrackets, drawHollowSealMark
 * [POS]: procedural texture, tactile shadow, and geometric ornament helper inside core/
 * [PROTOCOL]: Update this header on change, then check GEMINI.md
 */

const noisePatternCache = new Map<string, CanvasPattern>();
const dotPatternCache = new Map<string, CanvasPattern>();

/** Generates a subtle procedural paper/film grain pattern without external image requests. */
export function createPaperNoisePattern(
  ctx: CanvasRenderingContext2D,
  dark = false,
  alpha = 0.032,
): CanvasPattern | null {
  const key = `${dark ? 'd' : 'l'}:${alpha}`;
  const cached = noisePatternCache.get(key);
  if (cached) return cached;

  const tile = document.createElement('canvas');
  tile.width = 160;
  tile.height = 160;
  const tctx = tile.getContext('2d');
  if (!tctx) return null;

  const img = tctx.createImageData(160, 160);
  const data = img.data;
  let seed = 42197;
  const nextRand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };

  for (let i = 0; i < data.length; i += 4) {
    const v = nextRand();
    if (v > 0.54) {
      const shade = dark ? 255 : 22;
      data[i] = shade;
      data[i + 1] = shade - 3;
      data[i + 2] = shade - 6;
      data[i + 3] = Math.round((v - 0.54) * 2.15 * alpha * 255);
    } else {
      data[i + 3] = 0;
    }
  }
  tctx.putImageData(img, 0, 0);

  const pattern = ctx.createPattern(tile, 'repeat');
  if (pattern) noisePatternCache.set(key, pattern);
  return pattern;
}

/** Generates a fine architectural dot-grid pattern for notebook layouts. */
export function createDotGridPattern(
  ctx: CanvasRenderingContext2D,
  color = 'rgba(47, 93, 138, 0.14)',
  spacing = 32,
): CanvasPattern | null {
  const key = `${color}:${spacing}`;
  const cached = dotPatternCache.get(key);
  if (cached) return cached;

  const tile = document.createElement('canvas');
  tile.width = spacing;
  tile.height = spacing;
  const tctx = tile.getContext('2d');
  if (!tctx) return null;

  tctx.fillStyle = color;
  tctx.beginPath();
  tctx.arc(spacing / 2, spacing / 2, 1.35, 0, Math.PI * 2);
  tctx.fill();

  const pattern = ctx.createPattern(tile, 'repeat');
  if (pattern) dotPatternCache.set(key, pattern);
  return pattern;
}

/** Draws multi-center radial aurora mesh blobs with subtle film dither to avoid banding. */
export function drawAuraMeshBackground(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  baseBg: string,
  meshColors: [string, string, string],
  dark = false,
): void {
  ctx.fillStyle = baseBg;
  ctx.fillRect(0, 0, w, h);

  const blobs: [number, number, number, string][] = [
    [w * 0.14, h * 0.16, Math.max(w, h) * 0.62, meshColors[0]],
    [w * 0.86, h * 0.24, Math.max(w, h) * 0.56, meshColors[1]],
    [w * 0.48, h * 0.88, Math.max(w, h) * 0.66, meshColors[2]],
  ];

  for (const [cx, cy, radius, color] of blobs) {
    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
    grad.addColorStop(0, color);
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.save();
    ctx.globalAlpha = dark ? 0.55 : 0.9;
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  const grain = createPaperNoisePattern(ctx, dark, dark ? 0.032 : 0.02);
  if (grain) {
    ctx.save();
    ctx.fillStyle = grain;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }
}

/** Draws faint sumi-ink atmospheric wash gradients in opposite corners for washi paper. */
export function drawInkWashCorner(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
): void {
  const topRight = ctx.createRadialGradient(
    w * 0.94,
    h * 0.06,
    8,
    w * 0.94,
    h * 0.06,
    w * 0.56,
  );
  topRight.addColorStop(0, 'rgba(40, 37, 32, 0.07)');
  topRight.addColorStop(0.5, 'rgba(40, 37, 32, 0.022)');
  topRight.addColorStop(1, 'rgba(40, 37, 32, 0)');
  ctx.fillStyle = topRight;
  ctx.fillRect(0, 0, w, h);

  const bottomLeft = ctx.createRadialGradient(
    w * 0.04,
    h * 0.95,
    8,
    w * 0.04,
    h * 0.95,
    w * 0.46,
  );
  bottomLeft.addColorStop(0, 'rgba(40, 37, 32, 0.055)');
  bottomLeft.addColorStop(1, 'rgba(40, 37, 32, 0)');
  ctx.fillStyle = bottomLeft;
  ctx.fillRect(0, 0, w, h);
}

/** Draws a tactile left-edge book gutter/spine shadow for hardcover book-page aesthetics. */
export function drawBookSpineShadow(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
): void {
  const spine = ctx.createLinearGradient(0, 0, Math.min(84, w * 0.08), 0);
  spine.addColorStop(0, 'rgba(60, 48, 34, 0.12)');
  spine.addColorStop(0.32, 'rgba(60, 48, 34, 0.04)');
  spine.addColorStop(1, 'rgba(60, 48, 34, 0)');
  ctx.fillStyle = spine;
  ctx.fillRect(0, 0, Math.min(84, w * 0.08), h);
}

/** Draws an atmospheric spotlight & edge vignette for obsidian and cinema themes. */
export function drawRadialVignette(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  glowColor = 'rgba(255, 255, 255, 0.045)',
): void {
  const spot = ctx.createRadialGradient(
    w * 0.5,
    h * 0.28,
    0,
    w * 0.5,
    h * 0.28,
    Math.max(w, h) * 0.72,
  );
  spot.addColorStop(0, glowColor);
  spot.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = spot;
  ctx.fillRect(0, 0, w, h);
}

/** Draws delicate Swiss international-style corner registration crosshairs. */
export function drawCornerCrosses(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
  arm = 11,
): void {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.5;
  const pts: [number, number][] = [
    [x, y],
    [x + w, y],
    [x, y + h],
    [x + w, y + h],
  ];
  for (const [cx, cy] of pts) {
    ctx.beginPath();
    ctx.moveTo(cx - arm, cy);
    ctx.lineTo(cx + arm, cy);
    ctx.moveTo(cx, cy - arm);
    ctx.lineTo(cx, cy + arm);
    ctx.stroke();
  }
  ctx.restore();
}

/** Draws refined L-shaped corner brackets for framed editorial themes. */
export function drawCornerBrackets(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
  len = 26,
  lineWidth = 3,
): void {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  const corners: [number, number, number, number][] = [
    [x, y, 1, 1],
    [x + w, y, -1, 1],
    [x, y + h, 1, -1],
    [x + w, y + h, -1, -1],
  ];
  for (const [cx, cy, dx, dy] of corners) {
    ctx.beginPath();
    ctx.moveTo(cx + dx * len, cy);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx, cy + dy * len);
    ctx.stroke();
  }
  ctx.restore();
}

/** Draws a pure geometric vermilion seal-style ornament without any brand text. */
export function drawHollowSealMark(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string,
): void {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(x, y, size, size, 5);
  else ctx.rect(x, y, size, size);
  ctx.stroke();

  ctx.fillStyle = color;
  ctx.globalAlpha = 0.85;
  const inner = size * 0.28;
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(x + inner, y + inner, size - inner * 2, size - inner * 2, 2);
  else ctx.rect(x + inner, y + inner, size - inner * 2, size - inner * 2);
  ctx.fill();
  ctx.restore();
}
