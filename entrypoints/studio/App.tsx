/**
 * [INPUT]: depends on core renderer/fonts/themes, lib storage/customFontsDb/export, and components ControlPanel/PosterPreview/Toast
 * [OUTPUT]: exports Studio App supporting modal/standalone modes, Markdown direct compose, ambient gradients, and curated random inspiration
 * [POS]: 排版工作室协调字体、预览及导出。页内工作室只加载入口指定的草稿。
 * [PROTOCOL]: Update this header on change, then check GEMINI.md
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Copy,
  Dices,
  Download,
  ExternalLink,
  Sparkles,
  X,
} from 'lucide-react';
import type {
  PosterFont,
  PosterInput,
  PosterThemeId,
  UserPrefs,
} from '../../src/core/types';
import { POSTER_FONTS, loadPosterFont } from '../../src/core/fonts';
import {
  AMBIENT_GRADIENTS,
  DEFAULT_PREFS,
  POSTER_RATIOS,
  POSTER_THEMES,
  SAMPLE_POSTER_INPUT,
} from '../../src/core/themes';
import { renderPosterCanvas } from '../../src/core/renderer';
import { getPrefs, loadDraft, saveDraft, savePrefs } from '../../src/lib/storage';
import {
  deleteCustomFont,
  hydrateCustomFonts,
  saveCustomFontFile,
} from '../../src/lib/customFontsDb';
import { copyCanvasToClipboard, downloadCanvasAsPng } from '../../src/lib/export';
import { PosterPreview } from '../../src/components/PosterPreview';
import {
  ControlPanel,
  type ControlTabId,
} from '../../src/components/ControlPanel';
import { Toast, type ToastMessage } from '../../src/components/ui/Toast';

const CURATED_INSPIRATIONS: {
  themeId: PosterThemeId;
  fontId: string;
  ambientId?: string;
}[] = [
  { themeId: 'gallery', fontId: 'lxgw-wenkai', ambientId: 'warm-parchment' },
  { themeId: 'aurora-dawn', fontId: 'lxgw-bright', ambientId: 'peach-aura' },
  { themeId: 'bookpage', fontId: 'kinghwa-oldsong' },
  { themeId: 'aurora-night', fontId: 'noto-sans-sc', ambientId: 'midnight-violet' },
  { themeId: 'washi', fontId: 'zhuque-fangsong' },
  { themeId: 'monolith', fontId: 'smiley-sans' },
  { themeId: 'tategaki', fontId: 'huiwen-mincho' },
  { themeId: 'swiss', fontId: 'noto-serif-sc' },
  { themeId: 'cinema', fontId: 'lxgw-zhisong' },
  { themeId: 'klein', fontId: 'tsanger-yuyang' },
  { themeId: 'forest', fontId: 'moon-stars-kai' },
  { themeId: 'polaroid', fontId: 'lxgw-zhenkai', ambientId: 'sage-stone' },
];

export default function App() {
  const params = useMemo(() => new URLSearchParams(window.location.search), []);
  const isFramed = window.parent !== window;
  const isModal = params.get('mode') === 'modal';
  const isCompose = params.get('compose') === '1';
  const draftId = params.get('draft');
  const initialTab: ControlTabId = isCompose ? 'content' : 'style';

  const [ready, setReady] = useState(false);
  const [input, setInput] = useState<PosterInput>(SAMPLE_POSTER_INPUT);
  const [prefs, setPrefs] = useState<UserPrefs>(DEFAULT_PREFS);
  const [customFonts, setCustomFonts] = useState<PosterFont[]>([]);
  const [loadingFontId, setLoadingFontId] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const [truncated, setTruncated] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const inspirationIdxRef = useRef(0);

  const allFonts = useMemo(() => [...POSTER_FONTS, ...customFonts], [customFonts]);

  const activeTheme = useMemo(
    () => POSTER_THEMES.find((t) => t.id === prefs.themeId) ?? POSTER_THEMES[0]!,
    [prefs.themeId],
  );

  const activeRatio = useMemo(
    () => POSTER_RATIOS.find((r) => r.id === prefs.ratioId) ?? POSTER_RATIOS[0]!,
    [prefs.ratioId],
  );

  const activeFont = useMemo(
    () => allFonts.find((f) => f.id === prefs.fontId) ?? POSTER_FONTS[0]!,
    [allFonts, prefs.fontId],
  );

  const ambientOverride = useMemo(() => {
    if (
      !activeTheme.supportsAmbientOverride ||
      prefs.typography.ambientGradientId === 'theme'
    ) {
      return null;
    }
    return (
      AMBIENT_GRADIENTS.find(
        (g) => g.id === prefs.typography.ambientGradientId,
      ) ?? null
    );
  }, [activeTheme, prefs.typography.ambientGradientId]);

  const showToast = useCallback(
    (
      text: string,
      tone: ToastMessage['tone'] = 'info',
      action?: { label: string; onAction: () => void },
    ) => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      setToast({
        id: Date.now(),
        text,
        tone,
        actionLabel: action?.label,
        onAction: action?.onAction,
      });
      toastTimerRef.current = window.setTimeout(() => setToast(null), 3200);
    },
    [],
  );

  useEffect(() => {
    let active = true;
    (async () => {
      const [loadedPrefs, loadedDraft, loadedCustomFonts] = await Promise.all([
        getPrefs(),
        isFramed && !draftId ? Promise.resolve(null) : loadDraft(draftId),
        hydrateCustomFonts(),
      ]);
      if (!active || (isFramed && !loadedDraft)) return;
      setCustomFonts(loadedCustomFonts);
      setPrefs(loadedPrefs);
      if (loadedDraft?.input?.text) {
        setInput(loadedDraft.input);
      }
      setReady(true);
    })();
    return () => {
      active = false;
    };
  }, [draftId, isFramed]);

  useEffect(() => {
    if (!ready) return;
    void savePrefs(prefs);
  }, [prefs, ready]);

  // Persist live compose edits so refreshing standalone studio keeps user's draft
  useEffect(() => {
    if (!ready || !input.text.trim()) return;
    const t = window.setTimeout(() => {
      void saveDraft(input, 'compose-autosave');
    }, 500);
    return () => window.clearTimeout(t);
  }, [input, ready]);

  useEffect(() => {
    if (!ready) return;
    let live = true;

    const timer = window.setTimeout(() => {
      void (async () => {
        let fontToUse = activeFont;
        const sampleText = [input.text, input.attribution, input.kicker]
          .filter(Boolean)
          .join('');

        if (fontToUse.cssUrls?.length || fontToUse.fontUrl) {
          setLoadingFontId(fontToUse.id);
          const ok = await loadPosterFont(fontToUse, sampleText);
          if (!live) return;
          setLoadingFontId(null);
          if (!ok) {
            showToast(
              `「${fontToUse.name}」联网加载超时，暂时回退系统字体`,
              'error',
            );
            fontToUse = {
              ...fontToUse,
              family: 'PingFang SC',
              cssUrls: undefined,
              fontUrl: undefined,
            };
          }
        } else {
          setLoadingFontId(null);
        }

        const res = renderPosterCanvas(
          input,
          activeTheme,
          fontToUse,
          activeRatio,
          prefs.typography,
          ambientOverride,
        );
        if (!live) return;
        canvasRef.current = res.canvas;
        setDimensions({ width: res.pixelWidth, height: res.pixelHeight });
        setTruncated(res.truncated);
        setPreviewUrl(res.canvas.toDataURL('image/png'));
      })();
    }, 85);

    return () => {
      live = false;
      window.clearTimeout(timer);
    };
  }, [
    ready,
    input,
    activeTheme,
    activeFont,
    activeRatio,
    prefs.typography,
    ambientOverride,
    showToast,
  ]);

  const closeModal = useCallback(() => {
    if (isModal && window.parent !== window) {
      window.parent.postMessage({ type: 'INKCARD_CLOSE_MODAL' }, '*');
    }
  }, [isModal]);

  const openStandaloneTab = useCallback(async () => {
    const saved = await saveDraft(input);
    const base =
      typeof chrome !== 'undefined' && chrome.runtime?.getURL
        ? chrome.runtime.getURL('/studio.html')
        : window.location.pathname;
    const url = `${base}?draft=${encodeURIComponent(saved.id)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    if (isModal) closeModal();
  }, [input, isModal, closeModal]);

  const handleRandomInspiration = () => {
    inspirationIdxRef.current =
      (inspirationIdxRef.current + 1) % CURATED_INSPIRATIONS.length;
    const pick = CURATED_INSPIRATIONS[inspirationIdxRef.current]!;
    setPrefs((prev) => ({
      ...prev,
      themeId: pick.themeId,
      fontId: pick.fontId,
      typography: {
        ...prev.typography,
        ambientGradientId: pick.ambientId ?? 'theme',
      },
    }));
    const th = POSTER_THEMES.find((t) => t.id === pick.themeId);
    const ft = POSTER_FONTS.find((f) => f.id === pick.fontId);
    if (th && ft) {
      showToast(`已切换灵感搭配：${th.name} × ${ft.name}`, 'info');
    }
  };

  const handleCopy = useCallback(async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const result = await copyCanvasToClipboard(canvas);
    if (result.ok) {
      showToast('已复制高清海报到剪贴板，可直接粘贴到小红书 / X / 微信', 'success');
    } else {
      showToast(
        '当前页面限制剪贴板写入，可下载或新标签页复制',
        'error',
        isModal
          ? { label: '新标签页打开', onAction: () => void openStandaloneTab() }
          : undefined,
      );
    }
  }, [showToast, isModal, openStandaloneTab]);

  const handleDownload = useCallback(async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      const hint =
        input.attribution ||
        input.text.replace(/[#>*=\-\n]/g, '').trim().slice(0, 18) ||
        'poster';
      const name = await downloadCanvasAsPng(canvas, hint);
      showToast(`已下载 ${name}`, 'success');
    } catch {
      showToast('导出失败，请重试', 'error');
    }
  }, [input.attribution, input.text, showToast]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isModal) {
        e.preventDefault();
        closeModal();
      } else if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's') {
        e.preventDefault();
        void handleDownload();
      } else if (
        (e.metaKey || e.ctrlKey) &&
        e.shiftKey &&
        e.key.toLowerCase() === 'c'
      ) {
        e.preventDefault();
        void handleCopy();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isModal, closeModal, handleDownload, handleCopy]);

  const handleImportFont = async (file: File) => {
    try {
      const font = await saveCustomFontFile(file);
      setCustomFonts((prev) => [font, ...prev]);
      setPrefs((prev) => ({ ...prev, fontId: font.id }));
      showToast(`已导入本地字体「${font.name}」`, 'success');
    } catch (err) {
      showToast(err instanceof Error ? err.message : '导入字体失败', 'error');
    }
  };

  const handleDeleteCustomFont = async (fontId: string) => {
    await deleteCustomFont(fontId);
    setCustomFonts((prev) => prev.filter((f) => f.id !== fontId));
    if (prefs.fontId === fontId) {
      setPrefs((prev) => ({ ...prev, fontId: POSTER_FONTS[0]!.id }));
    }
    showToast('已移除本地字体', 'info');
  };

  return (
    <div className="flex h-screen w-full flex-col overflow-hidden bg-[#F1EDE5] text-stone-900">
      <header className="flex h-13 shrink-0 items-center justify-between border-b border-stone-200/80 bg-white/95 px-4 backdrop-blur-xs">
        <div className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#D9481A] text-white shadow-xs">
            <Sparkles size={14} />
          </span>
          <h1 className="text-[14px] font-bold tracking-tight text-stone-900">
            文字海报工作室
          </h1>
          <span className="hidden rounded-full bg-stone-100 px-2.5 py-0.5 text-[11px] font-medium text-stone-500 sm:inline-block">
            {activeTheme.name} · {activeRatio.name}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleRandomInspiration}
            className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-[12px] font-medium text-stone-700 transition hover:bg-stone-50"
          >
            <Dices size={13} />
            <span>随机灵感</span>
          </button>

          {isModal && (
            <button
              type="button"
              onClick={() => void openStandaloneTab()}
              className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-[12px] font-medium text-stone-700 transition hover:bg-stone-50"
            >
              <ExternalLink size={13} />
              <span className="hidden sm:inline">独立标签页</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => void handleCopy()}
            disabled={!previewUrl}
            className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-[12px] font-semibold text-stone-800 shadow-2xs transition hover:bg-stone-50 disabled:opacity-50"
          >
            <Copy size={13} />
            <span>复制图片</span>
          </button>

          <button
            type="button"
            onClick={() => void handleDownload()}
            disabled={!previewUrl}
            className="inline-flex items-center gap-1.5 rounded-lg bg-stone-900 px-3.5 py-1.5 text-[12px] font-semibold text-white shadow-xs transition hover:bg-stone-800 disabled:opacity-50"
          >
            <Download size={13} />
            <span>下载 PNG</span>
          </button>

          {isModal && (
            <button
              type="button"
              onClick={closeModal}
              aria-label="关闭工作室"
              className="ml-1 rounded-lg p-1.5 text-stone-500 transition hover:bg-stone-100 hover:text-stone-900"
            >
              <X size={16} />
            </button>
          )}
        </div>
      </header>

      <main className="flex min-h-0 flex-1 flex-col md:flex-row">
        <PosterPreview
          previewUrl={previewUrl}
          pixelWidth={dimensions.width}
          pixelHeight={dimensions.height}
          fontBusy={loadingFontId !== null}
          fontName={activeFont.name}
          truncated={truncated}
          onSwitchAutoRatio={() =>
            setPrefs((prev) => ({ ...prev, ratioId: 'auto' }))
          }
        />

        <ControlPanel
          initialTab={initialTab}
          input={input}
          prefs={prefs}
          fonts={allFonts}
          activeTheme={activeTheme}
          loadingFontId={loadingFontId}
          onChangeInput={setInput}
          onChangePrefs={setPrefs}
          onSelectFont={(fontId) =>
            setPrefs((prev) => ({ ...prev, fontId }))
          }
          onImportFont={handleImportFont}
          onDeleteCustomFont={handleDeleteCustomFont}
          onNotify={(msg) => showToast(msg, 'info')}
        />
      </main>

      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
