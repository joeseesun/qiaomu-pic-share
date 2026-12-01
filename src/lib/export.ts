/**
 * [INPUT]: none (operates on HTMLCanvasElement and browser Clipboard/Download APIs)
 * [OUTPUT]: exports copyCanvasToClipboard, downloadCanvasAsPng, sanitizeFileName
 * [POS]: PNG clipboard copy and file download exporter inside lib/
 * [PROTOCOL]: Update this header on change, then check GEMINI.md
 */

export interface CopyResult {
  ok: boolean;
  reason?: string;
}

export function sanitizeFileName(raw: string): string {
  const cleaned = raw
    .replace(/[\\/:*?"<>|]/g, '')
    .replace(/\s+/g, '-')
    .trim()
    .slice(0, 36);
  return cleaned || 'inkcard-poster';
}

function canvasToPngBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('PNG encoding failed'));
    }, 'image/png');
  });
}

export async function copyCanvasToClipboard(
  canvas: HTMLCanvasElement,
): Promise<CopyResult> {
  if (
    typeof navigator === 'undefined' ||
    !navigator.clipboard?.write ||
    typeof ClipboardItem === 'undefined'
  ) {
    return { ok: false, reason: '当前环境不支持图片剪贴板 API' };
  }

  try {
    const blob = await canvasToPngBlob(canvas);
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
    return { ok: true };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return { ok: false, reason: message };
  }
}

export async function downloadCanvasAsPng(
  canvas: HTMLCanvasElement,
  titleHint: string,
): Promise<string> {
  const blob = await canvasToPngBlob(canvas);
  const url = URL.createObjectURL(blob);
  const stamp = new Date().toISOString().slice(0, 10);
  const filename = `${sanitizeFileName(titleHint)}-${stamp}.png`;

  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.style.display = 'none';
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();

  setTimeout(() => URL.revokeObjectURL(url), 4000);
  return filename;
}
