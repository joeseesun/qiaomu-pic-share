/**
 * [INPUT]: depends on AmbientGradientPreset, PaddingPreset, PosterRatio, PosterTheme from ./types and texture helpers from ./textures
 * [OUTPUT]: exports ContentFrame interface and drawPosterBackground stage painter for all 20 styles + ambient overrides
 * [POS]: visual stage painter inside core/, rendering tactile zero-brand backgrounds with dual-layer shadows and padding presets
 * [PROTOCOL]: Update this header on change, then check GEMINI.md
 */
import type {
  AmbientGradientPreset,
  PaddingPreset,
  PosterRatio,
  PosterTheme,
} from './types';
import {
  createDotGridPattern,
  createPaperNoisePattern,
  drawAuraMeshBackground,
  drawBookSpineShadow,
  drawCornerBrackets,
  drawCornerCrosses,
  drawHollowSealMark,
  drawInkWashCorner,
  drawRadialVignette,
} from './textures';

export interface ContentFrame {
  left: number;
  right: number;
  top: number;
  bottom: number;
  width: number;
  defaultCenter: boolean;
  quoteStyle: 'serif' | 'bar' | 'dot' | 'rule' | 'none';
  kickerY: number;
  footerRuleYOffset: number;
}

function roundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  ctx.beginPath();
  if (ctx.roundRect) ctx.roundRect(x, y, w, h, r);
  else ctx.rect(x, y, w, h);
}

function drawElevatedCard(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number,
  fill: string,
  dark: boolean,
): void {
  // Ambient soft shadow
  ctx.save();
  ctx.shadowColor = dark ? 'rgba(0, 0, 0, 0.52)' : 'rgba(22, 20, 26, 0.12)';
  ctx.shadowBlur = 54;
  ctx.shadowOffsetY = 22;
  ctx.fillStyle = fill;
  roundedRect(ctx, x, y, w, h, radius);
  ctx.fill();
  ctx.restore();

  // Tighter contact shadow
  ctx.save();
  ctx.shadowColor = dark ? 'rgba(0, 0, 0, 0.35)' : 'rgba(22, 20, 26, 0.06)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 4;
  ctx.fillStyle = fill;
  roundedRect(ctx, x, y, w, h, radius);
  ctx.fill();
  ctx.restore();
}

const PADDING_MULTIPLIER: Record<PaddingPreset, number> = {
  compact: 0.84,
  normal: 1,
  airy: 1.18,
};

function applyPaddingScale(
  frame: ContentFrame,
  W: number,
  H: number,
  preset: PaddingPreset,
): ContentFrame {
  const mult = PADDING_MULTIPLIER[preset];
  if (mult === 1) return frame;

  const extraX = Math.round((frame.left * (mult - 1)) * 0.48);
  const extraY = Math.round((frame.top * (mult - 1)) * 0.42);
  const left = Math.max(48, Math.min(W * 0.25, frame.left + extraX));
  const right = W - left;
  const top = Math.max(48, Math.min(H * 0.26, frame.top + extraY));
  const bottom = Math.min(H - 48, Math.max(top + 200, frame.bottom - extraY));

  return {
    ...frame,
    left,
    right,
    top,
    bottom,
    width: right - left,
  };
}

/**
 * Paints the complete background, frame, texture, and subtle ornament for the chosen theme.
 * Strictly renders zero brand names, zero URLs, and zero hardcoded labels.
 */
export function drawPosterBackground(
  ctx: CanvasRenderingContext2D,
  W: number,
  H: number,
  theme: PosterTheme,
  ratio: PosterRatio,
  showDecorMark: boolean,
  paddingPreset: PaddingPreset = 'normal',
  ambientOverride?: AmbientGradientPreset | null,
): ContentFrame {
  const isWide = ratio.id === '16:9';
  const layout = theme.layout;

  // 1. Base Backdrop & Atmosphere (with optional Firefly-style ambient override)
  if (ambientOverride && theme.supportsAmbientOverride) {
    drawAuraMeshBackground(
      ctx,
      W,
      H,
      ambientOverride.bg,
      ambientOverride.meshColors,
      Boolean(ambientOverride.dark ?? theme.dark),
    );
  } else if (theme.meshColors && (layout.startsWith('aurora') || layout === 'sunset-silk')) {
    drawAuraMeshBackground(ctx, W, H, theme.bg, theme.meshColors, Boolean(theme.dark));
  } else if (theme.bg2) {
    const grad = ctx.createLinearGradient(0, 0, W * 0.45, H);
    grad.addColorStop(0, theme.bg);
    grad.addColorStop(1, theme.bg2);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);
  } else {
    ctx.fillStyle = theme.bg;
    ctx.fillRect(0, 0, W, H);
  }

  // Tactile paper/film noise on literary, mood, and bold matte styles
  if (
    theme.category === 'literary' ||
    theme.category === 'mood' ||
    layout === 'klein' ||
    layout === 'vermilion' ||
    layout === 'swiss' ||
    layout === 'polaroid'
  ) {
    const noise = createPaperNoisePattern(ctx, Boolean(theme.dark), theme.dark ? 0.038 : 0.028);
    if (noise) {
      ctx.save();
      ctx.fillStyle = noise;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }
  }

  let frame: ContentFrame;

  // 2. Layout-Specific Stage Architecture
  if (layout === 'gallery') {
    const inset = isWide ? 46 : 56;
    drawElevatedCard(
      ctx,
      inset,
      inset,
      W - inset * 2,
      H - inset * 2,
      18,
      theme.surface ?? '#FFFFFF',
      false,
    );
    ctx.strokeStyle = ambientOverride ? 'rgba(255,255,255,0.75)' : theme.rule;
    ctx.lineWidth = 1.5;
    roundedRect(ctx, inset, inset, W - inset * 2, H - inset * 2, 18);
    ctx.stroke();

    const padX = inset + (isWide ? 96 : 82);
    frame = {
      left: padX,
      right: W - padX,
      top: inset + (isWide ? 72 : 96),
      bottom: H - inset - (isWide ? 68 : 88),
      width: W - padX * 2,
      defaultCenter: false,
      quoteStyle: showDecorMark ? 'serif' : 'none',
      kickerY: inset + 56,
      footerRuleYOffset: 30,
    };
  } else if (layout === 'swiss') {
    const m = isWide ? 56 : 68;
    drawCornerCrosses(ctx, m, m, W - m * 2, H - m * 2, theme.muted, 10);
    ctx.strokeStyle = theme.rule;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(m + 24, m + 56);
    ctx.lineTo(W - m - 24, m + 56);
    ctx.moveTo(m + 24, H - m - 56);
    ctx.lineTo(W - m - 24, H - m - 56);
    ctx.stroke();

    if (showDecorMark) {
      ctx.fillStyle = theme.accent;
      ctx.fillRect(m + 24, m + 28, 34, 8);
    }

    const padX = m + (isWide ? 64 : 44);
    frame = {
      left: padX,
      right: W - padX,
      top: m + 88,
      bottom: H - m - 84,
      width: W - padX * 2,
      defaultCenter: false,
      quoteStyle: showDecorMark ? 'bar' : 'none',
      kickerY: m + 42,
      footerRuleYOffset: 26,
    };
  } else if (layout === 'obsidian') {
    drawRadialVignette(ctx, W, H, 'rgba(226, 168, 86, 0.065)');
    const m = isWide ? 54 : 68;
    ctx.strokeStyle = theme.rule;
    ctx.lineWidth = 1;
    ctx.strokeRect(m, m, W - m * 2, H - m * 2);

    const padX = isWide ? 132 : 112;
    frame = {
      left: padX,
      right: W - padX,
      top: isWide ? 102 : 132,
      bottom: H - (isWide ? 96 : 120),
      width: W - padX * 2,
      defaultCenter: false,
      quoteStyle: showDecorMark ? 'bar' : 'none',
      kickerY: m + 48,
      footerRuleYOffset: 28,
    };
  } else if (layout === 'monolith') {
    const padX = isWide ? 120 : 96;
    if (showDecorMark) {
      ctx.fillStyle = theme.accent;
      ctx.fillRect(padX, isWide ? 68 : 92, 56, 8);
    }
    frame = {
      left: padX,
      right: W - padX,
      top: isWide ? 116 : 148,
      bottom: H - (isWide ? 88 : 110),
      width: W - padX * 2,
      defaultCenter: false,
      quoteStyle: 'none',
      kickerY: isWide ? 82 : 106,
      footerRuleYOffset: 28,
    };
  } else if (layout === 'bookpage') {
    drawBookSpineShadow(ctx, W, H);
    const padX = isWide ? 136 : 116;
    frame = {
      left: padX,
      right: W - padX,
      top: isWide ? 96 : 126,
      bottom: H - (isWide ? 86 : 108),
      width: W - padX * 2,
      defaultCenter: false,
      quoteStyle: showDecorMark ? 'serif' : 'none',
      kickerY: isWide ? 74 : 96,
      footerRuleYOffset: 28,
    };
  } else if (layout === 'washi' || layout === 'tategaki') {
    drawInkWashCorner(ctx, W, H);
    const m = isWide ? 44 : 52;
    ctx.strokeStyle = theme.rule;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(m, m, W - m * 2, H - m * 2);
    ctx.strokeRect(m + 8, m + 8, W - (m + 8) * 2, H - (m + 8) * 2);

    if (showDecorMark && layout === 'washi') {
      drawHollowSealMark(ctx, W - m - 52, H - m - 52, 30, theme.accent);
    }

    const padX = m + (isWide ? 84 : 68);
    frame = {
      left: padX,
      right: W - padX,
      top: m + (isWide ? 64 : 84),
      bottom: H - m - (isWide ? 64 : 84),
      width: W - padX * 2,
      defaultCenter: false,
      quoteStyle: showDecorMark && layout === 'washi' ? 'serif' : 'none',
      kickerY: m + 46,
      footerRuleYOffset: 28,
    };
  } else if (layout === 'letterpress') {
    const m = isWide ? 48 : 60;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.lineWidth = 2;
    ctx.strokeRect(m + 1, m + 1, W - m * 2, H - m * 2);
    ctx.strokeStyle = theme.rule;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(m, m, W - m * 2, H - m * 2);

    const padX = m + (isWide ? 80 : 62);
    frame = {
      left: padX,
      right: W - padX,
      top: m + (isWide ? 64 : 84),
      bottom: H - m - (isWide ? 64 : 84),
      width: W - padX * 2,
      defaultCenter: false,
      quoteStyle: showDecorMark ? 'serif' : 'none',
      kickerY: m + 48,
      footerRuleYOffset: 28,
    };
  } else if (layout === 'notebook') {
    const dots = createDotGridPattern(ctx, 'rgba(47, 93, 138, 0.14)', 30);
    if (dots) {
      ctx.save();
      ctx.fillStyle = dots;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }
    const padX = isWide ? 128 : 108;
    ctx.strokeStyle = 'rgba(209, 91, 86, 0.25)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(padX - 30, 0);
    ctx.lineTo(padX - 30, H);
    ctx.stroke();

    frame = {
      left: padX,
      right: W - padX,
      top: isWide ? 88 : 114,
      bottom: H - (isWide ? 80 : 102),
      width: W - padX * 2,
      defaultCenter: false,
      quoteStyle: showDecorMark ? 'bar' : 'none',
      kickerY: isWide ? 68 : 88,
      footerRuleYOffset: 28,
    };
  } else if (layout === 'broadsheet') {
    const m = isWide ? 54 : 68;
    ctx.fillStyle = theme.ink;
    ctx.fillRect(m, m, W - m * 2, 4);
    ctx.fillRect(m, m + 9, W - m * 2, 1.5);
    ctx.fillRect(m, H - m - 10, W - m * 2, 1.5);
    ctx.fillRect(m, H - m - 4, W - m * 2, 4);

    const padX = m + (isWide ? 60 : 32);
    frame = {
      left: padX,
      right: W - padX,
      top: m + (isWide ? 64 : 84),
      bottom: H - m - (isWide ? 60 : 78),
      width: W - padX * 2,
      defaultCenter: false,
      quoteStyle: showDecorMark ? 'serif' : 'none',
      kickerY: m + 42,
      footerRuleYOffset: 24,
    };
  } else if (layout.startsWith('aurora')) {
    const inset = isWide ? 46 : 54;
    const cardW = W - inset * 2;
    const cardH = H - inset * 2;
    drawElevatedCard(
      ctx,
      inset,
      inset,
      cardW,
      cardH,
      30,
      theme.surface ?? '#FFFFFF',
      Boolean(theme.dark),
    );

    ctx.strokeStyle = theme.dark
      ? 'rgba(255, 255, 255, 0.18)'
      : 'rgba(255, 255, 255, 0.9)';
    ctx.lineWidth = 2;
    roundedRect(ctx, inset, inset, cardW, cardH, 30);
    ctx.stroke();

    const padX = inset + (isWide ? 88 : 68);
    if (showDecorMark) {
      const dotY = inset + 46;
      const dotColors = theme.dark
        ? ['rgba(255,255,255,0.28)', 'rgba(255,255,255,0.18)', 'rgba(255,255,255,0.12)']
        : ['#FCA5A5', '#FCD34D', '#86EFAC'];
      dotColors.forEach((c, idx) => {
        ctx.fillStyle = c;
        ctx.beginPath();
        ctx.arc(padX + idx * 19, dotY, 5.2, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    frame = {
      left: padX,
      right: W - padX,
      top: inset + (isWide ? 86 : 106),
      bottom: H - inset - (isWide ? 62 : 76),
      width: W - padX * 2,
      defaultCenter: false,
      quoteStyle: showDecorMark ? 'bar' : 'none',
      kickerY: inset + 52,
      footerRuleYOffset: 26,
    };
  } else if (layout === 'sunset-silk') {
    const padX = isWide ? 132 : 104;
    frame = {
      left: padX,
      right: W - padX,
      top: isWide ? 96 : 124,
      bottom: H - (isWide ? 84 : 106),
      width: W - padX * 2,
      defaultCenter: false,
      quoteStyle: showDecorMark ? 'serif' : 'none',
      kickerY: isWide ? 70 : 92,
      footerRuleYOffset: 28,
    };
  } else if (layout === 'apple-note') {
    const inset = isWide ? 44 : 52;
    const cardW = W - inset * 2;
    const cardH = H - inset * 2;
    drawElevatedCard(
      ctx,
      inset,
      inset,
      cardW,
      cardH,
      26,
      theme.surface ?? '#FFFFFF',
      false,
    );

    ctx.save();
    roundedRect(ctx, inset, inset, cardW, 12, 6);
    ctx.clip();
    ctx.fillStyle = theme.accent;
    ctx.fillRect(inset, inset, cardW, 12);
    ctx.restore();

    const padX = inset + (isWide ? 84 : 66);
    frame = {
      left: padX,
      right: W - padX,
      top: inset + (isWide ? 72 : 92),
      bottom: H - inset - (isWide ? 60 : 76),
      width: W - padX * 2,
      defaultCenter: false,
      quoteStyle: showDecorMark ? 'bar' : 'none',
      kickerY: inset + 54,
      footerRuleYOffset: 26,
    };
  } else if (layout === 'polaroid') {
    const m = isWide ? 44 : 54;
    const bottomFrame = isWide ? 124 : 168;
    drawElevatedCard(ctx, m, m, W - m * 2, H - m * 2, 10, '#FFFFFF', false);

    const innerPad = 32;
    ctx.fillStyle = '#FAF8F4';
    ctx.fillRect(
      m + innerPad,
      m + innerPad,
      W - (m + innerPad) * 2,
      H - m * 2 - innerPad - bottomFrame,
    );
    ctx.strokeStyle = theme.rule;
    ctx.lineWidth = 1;
    ctx.strokeRect(
      m + innerPad,
      m + innerPad,
      W - (m + innerPad) * 2,
      H - m * 2 - innerPad - bottomFrame,
    );

    const padX = m + innerPad + (isWide ? 74 : 58);
    frame = {
      left: padX,
      right: W - padX,
      top: m + innerPad + (isWide ? 54 : 74),
      bottom: H - m - bottomFrame + 28,
      width: W - padX * 2,
      defaultCenter: false,
      quoteStyle: showDecorMark ? 'serif' : 'none',
      kickerY: m + innerPad + 42,
      footerRuleYOffset: 22,
    };
  } else if (layout === 'klein' || layout === 'vermilion') {
    const m = isWide ? 48 : 58;
    ctx.strokeStyle = theme.rule;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(m, m, W - m * 2, H - m * 2);
    if (layout === 'vermilion') {
      drawCornerBrackets(ctx, m, m, W - m * 2, H - m * 2, theme.accent, 24, 3);
    }
    const padX = m + (isWide ? 80 : 62);
    frame = {
      left: padX,
      right: W - padX,
      top: m + (isWide ? 68 : 88),
      bottom: H - m - (isWide ? 64 : 84),
      width: W - padX * 2,
      defaultCenter: layout === 'vermilion',
      quoteStyle: showDecorMark ? (layout === 'klein' ? 'bar' : 'serif') : 'none',
      kickerY: m + 46,
      footerRuleYOffset: 26,
    };
  } else if (layout === 'cinema') {
    drawRadialVignette(ctx, W, H, 'rgba(229, 169, 59, 0.05)');
    const barH = isWide ? 44 : 62;
    ctx.fillStyle = '#070708';
    ctx.fillRect(0, 0, W, barH);
    ctx.fillRect(0, H - barH, W, barH);

    const padX = isWide ? 140 : 108;
    frame = {
      left: padX,
      right: W - padX,
      top: barH + (isWide ? 54 : 78),
      bottom: H - barH - (isWide ? 54 : 74),
      width: W - padX * 2,
      defaultCenter: true,
      quoteStyle: showDecorMark ? 'dot' : 'none',
      kickerY: barH + 44,
      footerRuleYOffset: 26,
    };
  } else {
    // forest
    drawRadialVignette(ctx, W, H, 'rgba(212, 180, 117, 0.05)');
    const m = isWide ? 46 : 56;
    ctx.strokeStyle = theme.rule;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(m, m, W - m * 2, H - m * 2);
    drawCornerBrackets(ctx, m, m, W - m * 2, H - m * 2, theme.accent, 28, 3.5);

    const padX = m + (isWide ? 82 : 66);
    frame = {
      left: padX,
      right: W - padX,
      top: m + (isWide ? 66 : 86),
      bottom: H - m - (isWide ? 64 : 84),
      width: W - padX * 2,
      defaultCenter: true,
      quoteStyle: showDecorMark ? 'serif' : 'none',
      kickerY: m + 46,
      footerRuleYOffset: 26,
    };
  }

  return applyPaddingScale(frame, W, H, paddingPreset);
}
