/**
 * [INPUT]: depends on types from ./types, font stacks from ./fonts, Markdown parser from ./markdown, layout from ./typography, backgrounds from ./backgrounds, verticalLayout from ./verticalLayout
 * [OUTPUT]: exports renderPosterCanvas
 * [POS]: primary Canvas 2D poster rendering engine inside core/, rendering editorial Markdown + zero-brand 1x/2x posters
 * [PROTOCOL]: Update this header on change, then check GEMINI.md
 */
import type {
  AmbientGradientPreset,
  PosterFont,
  PosterInput,
  PosterRatio,
  PosterTheme,
  PosterTypography,
  RenderResult,
} from './types';
import { FALLBACK_SANS_STACK, getFontStack } from './fonts';
import { parseMarkdownBlocks, stripMarkdownBlockMarkers, type MarkdownBlock } from './markdown';
import {
  computeAutoFontSize,
  layoutStyledRuns,
  type LayoutLine,
} from './typography';
import { drawPosterBackground } from './backgrounds';
import { renderVerticalPoster } from './verticalLayout';

interface PositionedBlock {
  block: MarkdownBlock;
  lines: LayoutLine[];
  fontSize: number;
  lineH: number;
  height: number;
  indentX: number;
  gapAfter: number;
}

function fitSingleLine(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let s = text;
  while (s.length > 2 && ctx.measureText(`${s}…`).width > maxWidth) {
    s = s.slice(0, -1);
  }
  return `${s}…`;
}

function drawRoundedRect(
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

function drawTokensLine(
  ctx: CanvasRenderingContext2D,
  line: LayoutLine,
  startX: number,
  baselineY: number,
  fontSize: number,
  letterSpacing: number,
  theme: PosterTheme,
  regularFontSpec: string,
  boldFontSpec: string,
  defaultColor: string,
): void {
  let cursorX = startX;
  for (let i = 0; i < line.tokens.length; i++) {
    const tok = line.tokens[i]!;
    ctx.font = tok.bold ? boldFontSpec : regularFontSpec;
    const tokenWidth = ctx.measureText(tok.text).width;
    const extraCount = tok.isSpace ? 0 : Math.max(1, [...tok.text].length) * 0.45;
    const advance =
      tokenWidth + (i < line.tokens.length - 1 ? letterSpacing * extraCount : 0);

    if (tok.highlight && !tok.isSpace) {
      ctx.save();
      ctx.fillStyle = theme.highlightBg;
      const padX = Math.max(3, fontSize * 0.08);
      const boxH = fontSize * 1.08;
      const boxY = baselineY - fontSize * 0.85;
      drawRoundedRect(
        ctx,
        cursorX - padX,
        boxY,
        tokenWidth + padX * 2,
        boxH,
        Math.max(4, fontSize * 0.14),
      );
      ctx.fill();
      ctx.restore();
    }

    ctx.fillStyle =
      tok.highlight && theme.highlightTextColor
        ? theme.highlightTextColor
        : defaultColor;
    ctx.fillText(tok.text, cursorX, baselineY);
    cursorX += advance;
  }
}

function layoutMarkdownBlocks(
  ctx: CanvasRenderingContext2D,
  blocks: MarkdownBlock[],
  baseFontSize: number,
  lineHeightRatio: number,
  letterSpacing: number,
  maxWidth: number,
  fontStack: string,
  regularWeight: number,
  boldWeight: number,
  availHeight?: number,
): { positioned: PositionedBlock[]; totalHeight: number; truncated: boolean } {
  const positioned: PositionedBlock[] = [];
  let totalHeight = 0;
  let truncated = false;

  for (let bIdx = 0; bIdx < blocks.length; bIdx++) {
    const block = blocks[bIdx]!;
    const isLast = bIdx === blocks.length - 1;

    if (block.type === 'divider') {
      const h = 36;
      const gapAfter = isLast ? 0 : Math.round(baseFontSize * 0.45);
      if (availHeight && totalHeight + h > availHeight && positioned.length > 0) {
        truncated = true;
        break;
      }
      positioned.push({
        block,
        lines: [],
        fontSize: baseFontSize,
        lineH: h,
        height: h,
        indentX: 0,
        gapAfter,
      });
      totalHeight += h + gapAfter;
      continue;
    }

    let fontSize = baseFontSize;
    let isHeading = false;
    let indentX = 0;
    let lineRatio = lineHeightRatio;

    if (block.type === 'heading') {
      isHeading = true;
      fontSize = Math.round(baseFontSize * (block.level === 1 ? 1.32 : 1.15));
      lineRatio = Math.min(lineHeightRatio, 1.45);
    } else if (block.type === 'quote') {
      fontSize = Math.max(22, Math.round(baseFontSize * 0.94));
      indentX = 28;
    } else if (block.type === 'list') {
      indentX = 36;
    }

    const lineH = Math.round(fontSize * lineRatio);
    const regularSpec = `${isHeading ? boldWeight : regularWeight} ${fontSize}px ${fontStack}`;
    const boldSpec = `${boldWeight} ${fontSize}px ${fontStack}`;

    const measureFn = (txt: string, bold: boolean) => {
      ctx.font = bold || isHeading ? boldSpec : regularSpec;
      return ctx.measureText(txt).width;
    };

    const remainingH = availHeight ? availHeight - totalHeight : undefined;
    const maxLines =
      remainingH !== undefined ? Math.max(1, Math.floor(remainingH / lineH)) : undefined;

    if (remainingH !== undefined && remainingH < lineH && positioned.length > 0) {
      truncated = true;
      break;
    }

    const laid = layoutStyledRuns(
      measureFn,
      block.runs,
      Math.max(120, maxWidth - indentX),
      letterSpacing,
      maxLines,
    );

    const blockHeight = laid.lines.length * lineH;
    const nextBlock = blocks[bIdx + 1];
    const gapAfter = isLast
      ? 0
      : block.type === 'list' && nextBlock?.type === 'list'
        ? Math.round(baseFontSize * 0.25)
        : block.type === 'heading'
          ? Math.round(baseFontSize * 0.42)
          : Math.round(baseFontSize * 0.56);

    positioned.push({
      block,
      lines: laid.lines,
      fontSize,
      lineH,
      height: blockHeight,
      indentX,
      gapAfter,
    });

    totalHeight += blockHeight + gapAfter;
    if (laid.truncated) {
      truncated = true;
      break;
    }
  }

  return { positioned, totalHeight, truncated };
}

/**
 * Renders a pure editorial Markdown / plain-text poster canvas with zero brand labels,
 * zero URLs, and zero QR codes.
 */
export function renderPosterCanvas(
  input: PosterInput,
  theme: PosterTheme,
  font: PosterFont,
  ratio: PosterRatio,
  typography: PosterTypography,
  ambientOverride?: AmbientGradientPreset | null,
): RenderResult {
  const W = ratio.width;
  const fontStack = getFontStack(font);
  const rawBody = input.text.trim() || '请选中网页文字，或在此输入你喜欢的句子。';

  // Vertical 古籍竖排 path
  if (theme.isVertical) {
    const H = ratio.height ?? ratio.minHeight;
    const scale = typography.exportScale;
    const canvas = document.createElement('canvas');
    canvas.width = W * scale;
    canvas.height = H * scale;
    const ctx = canvas.getContext('2d')!;
    ctx.scale(scale, scale);

    const frame = drawPosterBackground(
      ctx,
      W,
      H,
      theme,
      ratio,
      typography.showDecorMark,
      typography.paddingPreset,
      ambientOverride,
    );
    const vMetrics = renderVerticalPoster(
      ctx,
      frame,
      stripMarkdownBlockMarkers(rawBody),
      input.attribution,
      theme,
      fontStack,
      font.weight,
      typography,
    );
    return {
      canvas,
      logicalWidth: W,
      logicalHeight: H,
      pixelWidth: canvas.width,
      pixelHeight: canvas.height,
      truncated: vMetrics.truncated,
      effectiveFontSize: vMetrics.effectiveFontSize,
    };
  }

  // Horizontal editorial Markdown layout path
  const blocks = parseMarkdownBlocks(rawBody, typography.panguSpacing);
  const kickerText = typography.showKicker ? input.kicker.trim() : '';
  const attrText = typography.showAttribution ? input.attribution.trim() : '';

  const probe = document.createElement('canvas');
  const pctx = probe.getContext('2d')!;
  const probeFrame = drawPosterBackground(
    pctx,
    W,
    ratio.height ?? ratio.minHeight,
    theme,
    ratio,
    typography.showDecorMark,
    typography.paddingPreset,
    ambientOverride,
  );

  const kickerReserve = kickerText ? 54 : 0;
  const footerReserve = attrText ? 88 : 0;
  const hasHeadingFirst = blocks[0]?.type === 'heading';
  const quoteReserve = hasHeadingFirst
    ? 0
    : probeFrame.quoteStyle === 'serif'
      ? 64
      : probeFrame.quoteStyle === 'bar' || probeFrame.quoteStyle === 'dot'
        ? 36
        : 0;

  const baseSize = computeAutoFontSize(rawBody, ratio.id, theme.layout);
  let fontSize = Math.round(baseSize * typography.fontScale);
  const minAdaptiveSize = ratio.height ? 23 : fontSize;
  const boldWeight = font.boldWeight ?? Math.max(font.weight, 700);

  const fixedAvailH = ratio.height
    ? probeFrame.bottom - probeFrame.top - kickerReserve - footerReserve - quoteReserve
    : undefined;

  let laidOut = layoutMarkdownBlocks(
    pctx,
    blocks,
    fontSize,
    typography.lineHeight,
    typography.letterSpacing,
    probeFrame.width,
    fontStack,
    font.weight,
    boldWeight,
    fixedAvailH,
  );

  while (
    ratio.height &&
    fixedAvailH &&
    (laidOut.truncated || laidOut.totalHeight > fixedAvailH) &&
    fontSize > minAdaptiveSize
  ) {
    fontSize -= 2;
    laidOut = layoutMarkdownBlocks(
      pctx,
      blocks,
      fontSize,
      typography.lineHeight,
      typography.letterSpacing,
      probeFrame.width,
      fontStack,
      font.weight,
      boldWeight,
      fixedAvailH,
    );
  }

  const fixedChromeH =
    (ratio.height ?? ratio.minHeight) - (probeFrame.bottom - probeFrame.top);
  const H = ratio.height
    ? ratio.height
    : Math.max(
        ratio.minHeight,
        fixedChromeH + kickerReserve + quoteReserve + laidOut.totalHeight + footerReserve + 84,
      );

  const scale = typography.exportScale;
  const canvas = document.createElement('canvas');
  canvas.width = W * scale;
  canvas.height = H * scale;
  const ctx = canvas.getContext('2d')!;
  ctx.scale(scale, scale);
  ctx.textBaseline = 'alphabetic';

  const frame = drawPosterBackground(
    ctx,
    W,
    H,
    theme,
    ratio,
    typography.showDecorMark,
    typography.paddingPreset,
    ambientOverride,
  );

  const centerAlign =
    typography.align === 'center' ||
    (typography.align === 'theme' && frame.defaultCenter);

  if (kickerText) {
    ctx.save();
    ctx.font = `500 22px ${FALLBACK_SANS_STACK}`;
    ctx.fillStyle = theme.muted;
    const fitted = fitSingleLine(ctx, kickerText, frame.width - 120);
    const kw = ctx.measureText(fitted).width;
    const kx = theme.layout.startsWith('aurora')
      ? frame.right - kw
      : centerAlign
        ? (W - kw) / 2
        : frame.left;
    ctx.fillText(fitted, kx, frame.kickerY);
    ctx.restore();
  }

  const contentTop = frame.top + kickerReserve;
  const contentBottom = frame.bottom - footerReserve;
  const usableHeight = Math.max(0, contentBottom - contentTop);
  const blockH = quoteReserve + laidOut.totalHeight;
  const blockStart = contentTop + Math.max(0, (usableHeight - blockH) * 0.45);
  const quoteStartY = blockStart + quoteReserve;

  if (!hasHeadingFirst) {
    if (frame.quoteStyle === 'serif') {
      ctx.save();
      ctx.fillStyle = theme.accent;
      ctx.globalAlpha = 0.85;
      ctx.font = `700 ${ratio.id === '16:9' ? 92 : 112}px Georgia, serif`;
      const qMark = '“';
      const qw = ctx.measureText(qMark).width;
      ctx.fillText(qMark, centerAlign ? (W - qw) / 2 : frame.left - 6, quoteStartY + 4);
      ctx.restore();
    } else if (frame.quoteStyle === 'bar') {
      ctx.fillStyle = theme.accent;
      ctx.fillRect(centerAlign ? W / 2 - 28 : frame.left, quoteStartY - 26, 56, 5);
    } else if (frame.quoteStyle === 'dot') {
      ctx.fillStyle = theme.accent;
      ctx.beginPath();
      ctx.arc(centerAlign ? W / 2 : frame.left + 5, quoteStartY - 22, 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Render each Markdown block
  let y = quoteStartY;
  for (const item of laidOut.positioned) {
    const { block, lines, fontSize: bSize, lineH, height, indentX, gapAfter } = item;

    if (block.type === 'divider') {
      const midY = y + lineH / 2;
      ctx.save();
      ctx.strokeStyle = theme.rule;
      ctx.lineWidth = 1.5;
      const lineW = Math.min(220, frame.width * 0.36);
      const cx = centerAlign ? W / 2 : frame.left + lineW / 2;
      ctx.beginPath();
      ctx.moveTo(cx - lineW / 2, midY);
      ctx.lineTo(cx + lineW / 2, midY);
      ctx.stroke();

      ctx.fillStyle = theme.accent;
      ctx.translate(cx, midY);
      ctx.rotate(Math.PI / 4);
      ctx.fillRect(-3.5, -3.5, 7, 7);
      ctx.restore();
      y += height + gapAfter;
      continue;
    }

    const isHeading = block.type === 'heading';
    const isQuote = block.type === 'quote';
    const regularSpec = `${isHeading ? boldWeight : font.weight} ${bSize}px ${fontStack}`;
    const boldSpec = `${boldWeight} ${bSize}px ${fontStack}`;
    const textColor = isQuote ? theme.soft : theme.ink;

    if (isQuote && !centerAlign) {
      ctx.save();
      ctx.fillStyle = theme.accent;
      drawRoundedRect(ctx, frame.left + 2, y + 6, 4.5, Math.max(20, height - 14), 2.5);
      ctx.fill();
      ctx.restore();
    }

    if (block.type === 'list' && !centerAlign) {
      ctx.save();
      ctx.fillStyle = theme.accent;
      if (block.ordered) {
        ctx.font = `600 ${Math.round(bSize * 0.85)}px ${FALLBACK_SANS_STACK}`;
        ctx.fillText(block.marker, frame.left, y + lineH - lineH * 0.28);
      } else {
        ctx.beginPath();
        ctx.arc(frame.left + 9, y + lineH * 0.48, Math.max(3.5, bSize * 0.1), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    for (const ln of lines) {
      y += lineH;
      const baselineY = y - lineH * 0.28;
      const lx = centerAlign ? (W - ln.width) / 2 : frame.left + indentX;
      drawTokensLine(
        ctx,
        ln,
        lx,
        baselineY,
        bSize,
        typography.letterSpacing,
        theme,
        regularSpec,
        boldSpec,
        textColor,
      );
    }

    y += gapAfter;
  }

  if (attrText) {
    const fy = frame.bottom - 20;
    ctx.save();
    ctx.fillStyle = theme.rule;
    ctx.fillRect(frame.left, fy - frame.footerRuleYOffset - 22, frame.width, 1);

    ctx.font = `500 24px ${fontStack}`;
    ctx.fillStyle = theme.soft;
    const formatted =
      attrText.startsWith('—') || attrText.startsWith('·')
        ? attrText
        : `—— ${attrText}`;
    const fitted = fitSingleLine(ctx, formatted, frame.width);
    const aw = ctx.measureText(fitted).width;
    ctx.fillText(fitted, centerAlign ? (W - aw) / 2 : frame.left, fy);
    ctx.restore();
  }

  return {
    canvas,
    logicalWidth: W,
    logicalHeight: H,
    pixelWidth: canvas.width,
    pixelHeight: canvas.height,
    truncated: laidOut.truncated,
    effectiveFontSize: fontSize,
  };
}
