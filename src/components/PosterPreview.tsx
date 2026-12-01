/**
 * [INPUT]: depends on lucide-react icons
 * [OUTPUT]: exports PosterPreview live canvas image preview component
 * [POS]: left-pane live poster preview stage inside components/
 * [PROTOCOL]: Update this header on change, then check GEMINI.md
 */
import { Loader2, Sparkles } from 'lucide-react';

interface PosterPreviewProps {
  previewUrl: string | null;
  pixelWidth: number;
  pixelHeight: number;
  fontBusy: boolean;
  fontName: string;
  truncated: boolean;
  onSwitchAutoRatio: () => void;
}

export function PosterPreview({
  previewUrl,
  pixelWidth,
  pixelHeight,
  fontBusy,
  fontName,
  truncated,
  onSwitchAutoRatio,
}: PosterPreviewProps) {
  return (
    <div className="relative flex h-full min-h-0 flex-1 flex-col items-center justify-center overflow-hidden bg-[#F1EDE5] p-5 md:p-7">
      <div className="flex min-h-0 w-full flex-1 items-center justify-center overflow-auto">
        {previewUrl ? (
          <div className="relative my-auto flex max-h-full max-w-full items-center justify-center">
            <img
              src={previewUrl}
              alt="文字海报预览"
              className="max-h-[calc(100vh-170px)] w-auto max-w-full rounded-xl object-contain shadow-[0_22px_60px_-15px_rgba(24,20,16,0.28)] ring-1 ring-black/5 transition-opacity duration-150"
            />
          </div>
        ) : (
          <div className="flex items-center gap-2 text-sm text-stone-500">
            <Loader2 size={16} className="animate-spin" />
            <span>正在排版渲染…</span>
          </div>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-[11px] text-stone-500">
        {pixelWidth > 0 && (
          <span className="rounded-full bg-white/80 px-2.5 py-0.5 font-medium text-stone-600 ring-1 ring-stone-200/80">
            {pixelWidth} × {pixelHeight} px
          </span>
        )}
        <span className="rounded-full bg-white/80 px-2.5 py-0.5 font-medium text-stone-600 ring-1 ring-stone-200/80">
          {fontBusy ? (
            <span className="inline-flex items-center gap-1 text-orange-600">
              <Loader2 size={11} className="animate-spin" />
              正在按需加载「{fontName}」字形…
            </span>
          ) : (
            `字体：${fontName}`
          )}
        </span>
        {truncated && (
          <button
            type="button"
            onClick={onSwitchAutoRatio}
            className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 font-medium text-amber-800 ring-1 ring-amber-300 transition hover:bg-amber-200"
          >
            <Sparkles size={11} />
            <span>内容较长，点此切至「自适应长图」完整显示</span>
          </button>
        )}
      </div>
    </div>
  );
}
