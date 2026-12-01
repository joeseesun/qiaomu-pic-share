/**
 * [INPUT]: depends on PosterInput, PosterTheme, PosterTypography from ./types, parseRichRuns from ./typography, drawHollowSealMark from ./textures
 * [OUTPUT]: exports VerticalColumn, layoutVerticalColumns, renderVerticalPoster
 * [POS]: authentic right-to-left Chinese vertical typesetting engine (朱丝栏古籍竖排) inside core/
 * [PROTOCOL]: Update this header on change, then check GEMINI.md
 */
import type { PosterTheme, PosterTypography } from './types';
import type { ContentFrame } from './backgrounds';
import { applyPanguSpacing, parseRichRuns } from './typography';
import { drawHollowSealMark } from './textures';

export interface VerticalGlyph {
  char: string;
  highlight: boolean;
  kind: 'cjk' | 'punct-top-right' | 'punct-rotate' | 'latin';
}

export interface VerticalColumn {
  glyphs: VerticalGlyph[];
}

const TOP_RIGHT_PUNCT = new Set(['，', '。', '、', '．']);
const ROTATE_PUNCT = new Set([
  '「',
  '」',
  '『',
  '』',
  '《',
  '》',
  '〈',
  '〉',
  '（',
  '）',
  '(',
  ')',
  '—',
  '…',
  '～',
  '~',
  '：',
  '；',
  '“',
  '”',
  '‘',
  '’',
]);
const NO_COL_START = /^[，。、：；！？）」』》〉）,.!?;:\])…—]/;

function classifyChar(ch: string): VerticalGlyph['kind'] {
  if (TOP_RIGHT_PUNCT.has(ch)) return 'punct-top-right';
  if (ROTATE_PUNCT.has(ch)) return 'punct-rotate';
  if (/[A-Za-z0-9]/.test(ch)) return 'latin';
  return 'cjk';
}

export function layoutVerticalColumns(
  rawText: string,
  maxCharsPerColumn: number,
  panguSpacing: boolean,
): VerticalColumn[] {
  const prepared = panguSpacing ? applyPanguSpacing(rawText) : rawText;
  const paragraphs = prepared
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);

  const columns: VerticalColumn[] = [];
  const cap = Math.max(4, maxCharsPerColumn);

  for (const para of paragraphs) {
    const runs = parseRichRuns(para);
    const allGlyphs: VerticalGlyph[] = [];
    for (const run of runs) {
      for (const ch of [...run.text]) {
        if (ch === '\r' || ch === '\t') continue;
        allGlyphs.push({
          char: ch,
          highlight: run.highlight,
          kind: classifyChar(ch),
        });
      }
    }

    let current: VerticalGlyph[] = [];
    for (let i = 0; i < allGlyphs.length; i++) {
      const g = allGlyphs[i]!;
      if (current.length === 0 && g.char === ' ') continue;
      if (current.length >= cap) {
        if (NO_COL_START.test(g.char) && current.length > 1) {
          const carried = current.pop()!;
          columns.push({ glyphs: current });
          current = [carried, g];
        } else {
          columns.push({ glyphs: current });
          current = g.char === ' ' ? [] : [g];
        }
      } else {
        current.push(g);
      }
    }
    if (current.length > 0) {
      columns.push({ glyphs: current });
    }
  }

  return columns;
}

export interface VerticalRenderMetrics {
  effectiveFontSize: number;
  truncated: boolean;
}

/**
 * Draws right-to-left vertical columns with subtle Shu-style ruling lines (朱丝栏),
 * optical punctuation alignment, and optional attribution at the bottom-left corner.
 */
export function renderVerticalPoster(
  ctx: CanvasRenderingContext2D,
  frame: ContentFrame,
  rawText: string,
  attribution: string,
  theme: PosterTheme,
  fontStack: string,
  fontWeight: number,
  typography: PosterTypography,
): VerticalRenderMetrics {
  const topY = frame.top + 36;
  const bottomY = frame.bottom - 36;
  const availH = Math.max(240, bottomY - topY);
  const availW = frame.width;

  const baseSize = Math.round(
    (rawText.length <= 36 ? 54 : rawText.length <= 80 ? 44 : 36) * typography.fontScale,
  );
  let fontSize = Math.max(24, Math.min(68, baseSize));
  let colStep = Math.round(fontSize * 1.72);
  let charStep = Math.round(fontSize * 1.18 + typography.letterSpacing * 0.5);
  let columns: VerticalColumn[] = [];
  let maxColsFit = 1;

  while (true) {
    colStep = Math.round(fontSize * 1.72);
    charStep = Math.round(fontSize * 1.18 + typography.letterSpacing * 0.5);
    const maxChars = Math.max(4, Math.floor(availH / charStep));
    columns = layoutVerticalColumns(rawText, maxChars, typography.panguSpacing);
    maxColsFit = Math.max(1, Math.floor(availW / colStep));

    if (columns.length <= maxColsFit || fontSize <= 24) break;
    fontSize -= 2;
  }

  const truncated = columns.length > maxColsFit;
  const visibleCols = columns.slice(0, maxColsFit);

  // Center the vertical block horizontally within the frame
  const totalBlockW = visibleCols.length * colStep;
  const rightEdgeX = frame.left + (availW + totalBlockW) / 2;

  // Draw delicate 朱丝栏 vertical column guides
  if (typography.showDecorMark && visibleCols.length > 0) {
    ctx.save();
    ctx.strokeStyle = 'rgba(169, 50, 38, 0.16)';
    ctx.lineWidth = 1;
    for (let i = 0; i <= visibleCols.length; i++) {
      const lx = rightEdgeX - i * colStep;
      ctx.beginPath();
      ctx.moveTo(lx, topY - 14);
      ctx.lineTo(lx, bottomY + 14);
      ctx.stroke();
    }
    ctx.restore();
  }

  ctx.font = `${fontWeight} ${fontSize}px ${fontStack}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  visibleCols.forEach((col, colIdx) => {
    const colCenterX = rightEdgeX - colIdx * colStep - colStep / 2;
    col.glyphs.forEach((glyph, rowIdx) => {
      const cy = topY + rowIdx * charStep + charStep / 2;

      if (glyph.highlight && glyph.char.trim()) {
        ctx.save();
        ctx.fillStyle = theme.highlightBg;
        const pad = fontSize * 0.18;
        ctx.beginPath();
        if (ctx.roundRect) {
          ctx.roundRect(
            colCenterX - fontSize * 0.58,
            cy - charStep * 0.48,
            fontSize * 1.16,
            charStep * 0.96,
            6,
          );
        } else {
          ctx.rect(
            colCenterX - fontSize * 0.58,
            cy - charStep * 0.48,
            fontSize * 1.16,
            charStep * 0.96,
          );
        }
        ctx.fill();
        ctx.restore();
        void pad;
      }

      ctx.fillStyle = theme.ink;
      if (glyph.kind === 'punct-top-right') {
        ctx.fillText(glyph.char, colCenterX + fontSize * 0.24, cy - fontSize * 0.22);
      } else if (glyph.kind === 'punct-rotate' || glyph.kind === 'latin') {
        ctx.save();
        ctx.translate(colCenterX, cy);
        ctx.rotate(Math.PI / 2);
        ctx.fillText(glyph.char, 0, 0);
        ctx.restore();
      } else {
        ctx.fillText(glyph.char, colCenterX, cy);
      }
    });
  });

  // Optional clean attribution & seal on the bottom-left column
  if (typography.showAttribution && attribution.trim()) {
    const attrX = Math.max(frame.left + 26, rightEdgeX - visibleCols.length * colStep - 38);
    const attrChars = [...attribution.trim()];
    const attrSize = 24;
    const attrStep = 30;
    ctx.save();
    ctx.font = `400 ${attrSize}px ${fontStack}`;
    ctx.fillStyle = theme.soft;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const startAttrY = bottomY - attrChars.length * attrStep - 12;
    attrChars.forEach((ch, idx) => {
      ctx.fillText(ch, attrX, startAttrY + idx * attrStep);
    });
    if (typography.showDecorMark) {
      drawHollowSealMark(ctx, attrX - 13, bottomY - 22, 26, theme.accent);
    }
    ctx.restore();
  } else if (typography.showDecorMark) {
    drawHollowSealMark(ctx, frame.left + 8, bottomY - 28, 28, theme.accent);
  }

  return { effectiveFontSize: fontSize, truncated };
}
