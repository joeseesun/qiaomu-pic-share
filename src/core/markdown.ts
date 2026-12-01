/**
 * [INPUT]: depends on applyPanguSpacing from ./typography
 * [OUTPUT]: exports InlineRun, MarkdownBlock, parseInlineRuns, parseMarkdownBlocks, stripMarkdownMarkers
 * [POS]: lightweight editorial Markdown block and inline parser inside core/
 * [PROTOCOL]: Update this header on change, then check GEMINI.md
 */
import { applyPanguSpacing } from './typography';

export interface InlineRun {
  text: string;
  bold: boolean;
  highlight: boolean;
}

export type MarkdownBlock =
  | { type: 'heading'; level: 1 | 2; runs: InlineRun[] }
  | { type: 'quote'; runs: InlineRun[] }
  | { type: 'list'; ordered: boolean; marker: string; runs: InlineRun[] }
  | { type: 'divider' }
  | { type: 'paragraph'; runs: InlineRun[] };

/**
 * Parses inline `**bold**` and `==highlight==` markers, including nested combinations,
 * into flat styled runs.
 */
export function parseInlineRuns(text: string): InlineRun[] {
  const runs: InlineRun[] = [];
  const pattern = /(\*\*[^*\n]+?\*\*|==[^=\n]+?==)/g;

  const parseSegment = (seg: string, bold: boolean, highlight: boolean) => {
    let last = 0;
    const innerRe = bold
      ? /(==[^=\n]+?==)/g
      : highlight
        ? /(\*\*[^*\n]+?\*\*)/g
        : pattern;
    let m: RegExpExecArray | null;
    while ((m = innerRe.exec(seg)) !== null) {
      if (m.index > last) {
        runs.push({ text: seg.slice(last, m.index), bold, highlight });
      }
      const token = m[0];
      if (token.startsWith('**') && token.endsWith('**')) {
        parseSegment(token.slice(2, -2), true, highlight);
      } else if (token.startsWith('==') && token.endsWith('==')) {
        parseSegment(token.slice(2, -2), bold, true);
      }
      last = m.index + token.length;
    }
    if (last < seg.length) {
      runs.push({ text: seg.slice(last), bold, highlight });
    }
  };

  parseSegment(text, false, false);
  return runs.length > 0 ? runs : [{ text, bold: false, highlight: false }];
}

/**
 * Parses editorial text with optional Markdown syntax (#, ##, >, -, 1., ---, **, ==)
 * into structured blocks ready for Canvas 2D layout.
 */
export function parseMarkdownBlocks(
  rawText: string,
  panguSpacing: boolean,
): MarkdownBlock[] {
  const normalized = rawText.replace(/\r\n?/g, '\n');
  const lines = normalized.split('\n');
  const blocks: MarkdownBlock[] = [];
  let paraBuffer: string[] = [];

  const maybeSpace = (s: string) => (panguSpacing ? applyPanguSpacing(s) : s);

  const flushParagraph = () => {
    if (paraBuffer.length === 0) return;
    const joined = paraBuffer.join(' ').trim();
    if (joined) {
      blocks.push({ type: 'paragraph', runs: parseInlineRuns(maybeSpace(joined)) });
    }
    paraBuffer = [];
  };

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed) {
      flushParagraph();
      continue;
    }

    if (/^([-*_])\1{2,}$/.test(trimmed)) {
      flushParagraph();
      blocks.push({ type: 'divider' });
      continue;
    }

    const h1 = trimmed.match(/^#\s+(.+)$/);
    if (h1?.[1]) {
      flushParagraph();
      blocks.push({
        type: 'heading',
        level: 1,
        runs: parseInlineRuns(maybeSpace(h1[1].trim())),
      });
      continue;
    }

    const h2 = trimmed.match(/^#{2,3}\s+(.+)$/);
    if (h2?.[1]) {
      flushParagraph();
      blocks.push({
        type: 'heading',
        level: 2,
        runs: parseInlineRuns(maybeSpace(h2[1].trim())),
      });
      continue;
    }

    const quote = trimmed.match(/^>\s?(.*)$/);
    if (quote && quote[1] !== undefined) {
      flushParagraph();
      if (quote[1].trim()) {
        blocks.push({
          type: 'quote',
          runs: parseInlineRuns(maybeSpace(quote[1].trim())),
        });
      }
      continue;
    }

    const ul = trimmed.match(/^[-*•]\s+(.+)$/);
    if (ul?.[1]) {
      flushParagraph();
      blocks.push({
        type: 'list',
        ordered: false,
        marker: '•',
        runs: parseInlineRuns(maybeSpace(ul[1].trim())),
      });
      continue;
    }

    const ol = trimmed.match(/^(\d{1,2})\.\s+(.+)$/);
    if (ol?.[1] && ol?.[2]) {
      flushParagraph();
      blocks.push({
        type: 'list',
        ordered: true,
        marker: `${ol[1]}.`,
        runs: parseInlineRuns(maybeSpace(ol[2].trim())),
      });
      continue;
    }

    paraBuffer.push(trimmed);
  }

  flushParagraph();
  return blocks;
}

/** Strips block-level Markdown markers while preserving `==highlight==` for vertical layout. */
export function stripMarkdownBlockMarkers(rawText: string): string {
  return rawText
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((line) =>
      line
        .trim()
        .replace(/^#{1,3}\s+/, '')
        .replace(/^>\s?/, '')
        .replace(/^[-*•]\s+/, '')
        .replace(/^\d{1,2}\.\s+/, '')
        .replace(/\*\*([^*\n]+?)\*\*/g, '$1'),
    )
    .filter((l) => !/^([-*_])\1{2,}$/.test(l))
    .join('\n');
}
