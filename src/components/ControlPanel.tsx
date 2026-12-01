/**
 * [INPUT]: depends on types from ../core/types, AMBIENT_GRADIENTS/POSTER_RATIOS/POSTER_THEMES/THEME_CATEGORIES from ../core/themes, FontPicker from ./FontPicker
 * [OUTPUT]: exports ControlPanel component with 20 styles, 8 ambient gradient overrides, Markdown toolbar, and breathing-room presets
 * [POS]: right-hand studio control panel inside components/
 * [PROTOCOL]: Update this header on change, then check GEMINI.md
 */
import { useRef, useState } from 'react';
import {
  AlignCenter,
  AlignLeft,
  Bold,
  ClipboardPaste,
  Eraser,
  FileText,
  Heading1,
  Highlighter,
  List,
  Palette,
  Quote,
  RotateCcw,
  Sliders,
  Type as TypeIcon,
} from 'lucide-react';
import type {
  PaddingPreset,
  PosterFont,
  PosterInput,
  PosterRatioId,
  PosterTheme,
  PosterThemeId,
  PosterTypography,
  ThemeCategory,
  UserPrefs,
} from '../core/types';
import {
  AMBIENT_GRADIENTS,
  DEFAULT_TYPOGRAPHY,
  POSTER_RATIOS,
  POSTER_THEMES,
  THEME_CATEGORIES,
} from '../core/themes';
import { FontPicker } from './FontPicker';

export type ControlTabId = 'style' | 'font' | 'content' | 'typography';

interface ControlPanelProps {
  initialTab?: ControlTabId;
  input: PosterInput;
  prefs: UserPrefs;
  fonts: PosterFont[];
  activeTheme: PosterTheme;
  loadingFontId: string | null;
  onChangeInput: (updater: (prev: PosterInput) => PosterInput) => void;
  onChangePrefs: (updater: (prev: UserPrefs) => UserPrefs) => void;
  onSelectFont: (fontId: string) => void;
  onImportFont: (file: File) => Promise<void>;
  onDeleteCustomFont: (fontId: string) => Promise<void>;
  onNotify: (msg: string) => void;
}

const TABS: { id: ControlTabId; label: string; icon: typeof Palette }[] = [
  { id: 'style', label: '版式', icon: Palette },
  { id: 'font', label: '字体', icon: TypeIcon },
  { id: 'content', label: '内容', icon: FileText },
  { id: 'typography', label: '排版', icon: Sliders },
];

function getThemeSwatchBackground(th: PosterTheme): string {
  if (th.meshColors) {
    return `radial-gradient(circle at 20% 20%, ${th.meshColors[0]}, transparent 65%), radial-gradient(circle at 80% 80%, ${th.meshColors[1]}, ${th.bg})`;
  }
  if (th.bg2) {
    return `linear-gradient(150deg, ${th.bg}, ${th.bg2})`;
  }
  return th.bg;
}

export function ControlPanel({
  initialTab = 'style',
  input,
  prefs,
  fonts,
  activeTheme,
  loadingFontId,
  onChangeInput,
  onChangePrefs,
  onSelectFont,
  onImportFont,
  onDeleteCustomFont,
  onNotify,
}: ControlPanelProps) {
  const [tab, setTab] = useState<ControlTabId>(initialTab);
  const [themeCat, setThemeCat] = useState<'all' | ThemeCategory>('all');
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const visibleThemes =
    themeCat === 'all'
      ? POSTER_THEMES
      : POSTER_THEMES.filter((t) => t.category === themeCat);

  const updateTypo = <K extends keyof PosterTypography>(
    key: K,
    val: PosterTypography[K],
  ) => {
    onChangePrefs((prev) => ({
      ...prev,
      typography: { ...prev.typography, [key]: val },
    }));
  };

  const wrapSelection = (marker: string, emptyHint: string) => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart ?? 0;
    const end = el.selectionEnd ?? 0;
    const text = input.text;

    if (start === end) {
      onNotify(emptyHint);
      return;
    }

    const selected = text.slice(start, end);
    const len = marker.length;
    const isWrapped =
      selected.startsWith(marker) &&
      selected.endsWith(marker) &&
      selected.length > len * 2;
    const replacement = isWrapped
      ? selected.slice(len, -len)
      : `${marker}${selected}${marker}`;

    const nextText = text.slice(0, start) + replacement + text.slice(end);
    onChangeInput((prev) => ({ ...prev, text: nextText }));
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start, start + replacement.length);
    });
  };

  const toggleLinePrefix = (prefix: string) => {
    const el = textareaRef.current;
    if (!el) return;
    const pos = el.selectionStart ?? 0;
    const text = input.text;
    const lineStart = text.lastIndexOf('\n', Math.max(0, pos - 1)) + 1;
    const lineEndIdx = text.indexOf('\n', pos);
    const lineEnd = lineEndIdx === -1 ? text.length : lineEndIdx;
    const line = text.slice(lineStart, lineEnd);

    const updated = line.startsWith(prefix)
      ? line.slice(prefix.length)
      : `${prefix}${line.replace(/^(#{1,3}\s+|>\s?|[-*•]\s+)/, '')}`;

    const nextText = text.slice(0, lineStart) + updated + text.slice(lineEnd);
    onChangeInput((prev) => ({ ...prev, text: nextText }));
    requestAnimationFrame(() => {
      el.focus();
      const cursor = lineStart + updated.length;
      el.setSelectionRange(cursor, cursor);
    });
  };

  const handlePasteText = async () => {
    try {
      const clip = await navigator.clipboard.readText();
      if (!clip.trim()) {
        onNotify('剪贴板里还没有文字');
        return;
      }
      onChangeInput((prev) => ({ ...prev, text: clip.trim() }));
      onNotify('已粘贴剪贴板文字并重新排版');
    } catch {
      onNotify('请直接在输入框按 Cmd/Ctrl + V 粘贴');
      textareaRef.current?.focus();
    }
  };

  const handleClearText = () => {
    onChangeInput((prev) => ({ ...prev, text: '' }));
    textareaRef.current?.focus();
  };

  return (
    <aside className="flex h-full w-full flex-col border-l border-stone-200/80 bg-white md:w-[392px] lg:w-[416px]">
      <nav className="grid grid-cols-4 gap-1 border-b border-stone-200/80 bg-stone-50/70 p-2">
        {TABS.map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-[12px] font-medium transition ${
                active
                  ? 'bg-white text-stone-900 shadow-xs ring-1 ring-stone-200/80'
                  : 'text-stone-500 hover:bg-stone-100 hover:text-stone-800'
              }`}
            >
              <Icon size={13} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="flex-1 space-y-5 overflow-y-auto p-4">
        {tab === 'style' && (
          <>
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-[12px] font-semibold tracking-wide text-stone-500">
                  精选海报样式（{POSTER_THEMES.length} 款）
                </h3>
                <span className="text-[11px] text-stone-400">纯净无品牌 · 零网址</span>
              </div>

              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setThemeCat('all')}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                    themeCat === 'all'
                      ? 'bg-stone-900 text-white'
                      : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                  }`}
                >
                  全部 ({POSTER_THEMES.length})
                </button>
                {THEME_CATEGORIES.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setThemeCat(c.id)}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                      themeCat === c.id
                        ? 'bg-stone-900 text-white'
                        : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-2 gap-2">
                {visibleThemes.map((th) => {
                  const active = prefs.themeId === th.id;
                  const swatchBg = getThemeSwatchBackground(th);
                  return (
                    <button
                      key={th.id}
                      type="button"
                      onClick={() =>
                        onChangePrefs((p) => ({
                          ...p,
                          themeId: th.id as PosterThemeId,
                          typography: { ...p.typography, ambientGradientId: 'theme' },
                        }))
                      }
                      className={`flex w-full items-center gap-2.5 rounded-xl border p-2 text-left transition ${
                        active
                          ? 'border-orange-600 bg-orange-50/50 ring-1 ring-orange-600/20'
                          : 'border-stone-200 bg-white hover:border-stone-300 hover:bg-stone-50'
                      }`}
                    >
                      <span
                        className="relative flex h-11 w-8 shrink-0 items-center justify-center overflow-hidden rounded-md border border-black/10 shadow-2xs"
                        style={{ background: swatchBg }}
                      >
                        {th.surface && (
                          <span
                            className="absolute inset-1 rounded-[3px] border border-black/5"
                            style={{ background: th.surface }}
                          />
                        )}
                        <span
                          className="relative z-10 text-[12px] font-semibold"
                          style={{ color: th.ink }}
                        >
                          {th.isVertical ? '文' : '字'}
                        </span>
                        <span
                          className="absolute bottom-1 left-1.5 right-1.5 z-10 h-[2.5px] rounded-full"
                          style={{ backgroundColor: th.accent }}
                        />
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-[13px] font-semibold text-stone-900">
                          {th.name}
                        </p>
                        <p className="truncate text-[11px] text-stone-500">
                          {th.styleTag}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {activeTheme.supportsAmbientOverride && (
              <section className="space-y-2 rounded-xl border border-stone-200/80 bg-stone-50/60 p-3">
                <div className="flex items-center justify-between">
                  <span className="text-[12px] font-semibold text-stone-700">
                    流光背板换色
                  </span>
                  <span className="text-[11px] text-stone-400">卡片外框自由换底</span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => updateTypo('ambientGradientId', 'theme')}
                    className={`h-7 rounded-full border px-2.5 text-[11px] font-medium transition ${
                      prefs.typography.ambientGradientId === 'theme'
                        ? 'border-stone-900 bg-stone-900 text-white'
                        : 'border-stone-300 bg-white text-stone-600 hover:bg-stone-100'
                    }`}
                  >
                    默认
                  </button>
                  {AMBIENT_GRADIENTS.map((amb) => {
                    const active = prefs.typography.ambientGradientId === amb.id;
                    const bgStyle = `radial-gradient(circle at 25% 25%, ${amb.meshColors[0]}, transparent 70%), radial-gradient(circle at 80% 80%, ${amb.meshColors[1]}, ${amb.bg})`;
                    return (
                      <button
                        key={amb.id}
                        type="button"
                        aria-label={amb.name}
                        onClick={() => updateTypo('ambientGradientId', amb.id)}
                        style={{ background: bgStyle }}
                        className={`h-7 w-7 rounded-full border transition ${
                          active
                            ? 'scale-110 border-orange-600 ring-2 ring-orange-500/40'
                            : 'border-black/15 hover:scale-105'
                        }`}
                      />
                    );
                  })}
                </div>
              </section>
            )}

            <section className="space-y-2.5">
              <h3 className="text-[12px] font-semibold tracking-wide text-stone-500">
                画布比例（适配小红书 / X / 微信）
              </h3>
              <div className="grid grid-cols-2 gap-2">
                {POSTER_RATIOS.map((r) => {
                  const active = prefs.ratioId === r.id;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() =>
                        onChangePrefs((p) => ({ ...p, ratioId: r.id as PosterRatioId }))
                      }
                      className={`rounded-xl border px-3 py-2 text-left transition ${
                        active
                          ? 'border-orange-600 bg-orange-50/50 ring-1 ring-orange-600/20'
                          : 'border-stone-200 bg-white hover:border-stone-300'
                      } ${r.id === 'auto' ? 'col-span-2' : ''}`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[12px] font-semibold text-stone-900">
                          {r.name}
                        </span>
                        <span className="text-[10px] text-stone-400">
                          {r.height ? `${r.width}×${r.height}` : `${r.width}×自适应`}
                        </span>
                      </div>
                      <p className="mt-0.5 text-[11px] text-stone-500">{r.platformHint}</p>
                    </button>
                  );
                })}
              </div>
            </section>
          </>
        )}

        {tab === 'font' && (
          <FontPicker
            fonts={fonts}
            selectedFontId={prefs.fontId}
            loadingFontId={loadingFontId}
            onSelectFont={onSelectFont}
            onImportFont={onImportFont}
            onDeleteCustomFont={onDeleteCustomFont}
          />
        )}

        {tab === 'content' && (
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-[12px] font-semibold text-stone-700">
                  直接输入 / Markdown 排版
                </label>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => void handlePasteText()}
                    className="inline-flex items-center gap-1 rounded-md border border-stone-200 bg-white px-2 py-1 text-[11px] font-medium text-stone-600 hover:bg-stone-100"
                  >
                    <ClipboardPaste size={11} />
                    <span>粘贴</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleClearText}
                    className="inline-flex items-center gap-1 rounded-md border border-stone-200 bg-white px-2 py-1 text-[11px] font-medium text-stone-500 hover:bg-stone-100 hover:text-stone-800"
                  >
                    <Eraser size={11} />
                    <span>清空</span>
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1 rounded-xl border border-stone-200 bg-stone-50 p-1.5">
                <button
                  type="button"
                  onClick={() => toggleLinePrefix('# ')}
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-stone-700 hover:bg-white hover:shadow-2xs"
                >
                  <Heading1 size={12} />
                  <span>标题</span>
                </button>
                <button
                  type="button"
                  onClick={() => wrapSelection('**', '请先选中需要加粗的词句')}
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-stone-700 hover:bg-white hover:shadow-2xs"
                >
                  <Bold size={12} />
                  <span>加粗</span>
                </button>
                <button
                  type="button"
                  onClick={() => wrapSelection('==', '请先选中需要荧光高亮的词句')}
                  className="inline-flex items-center gap-1 rounded-lg bg-amber-100/90 px-2 py-1 text-[11px] font-semibold text-amber-900 hover:bg-amber-200"
                >
                  <Highlighter size={12} />
                  <span>高亮</span>
                </button>
                <button
                  type="button"
                  onClick={() => toggleLinePrefix('> ')}
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-stone-700 hover:bg-white hover:shadow-2xs"
                >
                  <Quote size={12} />
                  <span>引用</span>
                </button>
                <button
                  type="button"
                  onClick={() => toggleLinePrefix('- ')}
                  className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-stone-700 hover:bg-white hover:shadow-2xs"
                >
                  <List size={12} />
                  <span>列表</span>
                </button>
              </div>

              <textarea
                ref={textareaRef}
                rows={9}
                value={input.text}
                onChange={(e) =>
                  onChangeInput((prev) => ({ ...prev, text: e.target.value }))
                }
                placeholder="直接输入或粘贴任意文字，支持 # 标题、**加粗**、==高亮==、> 引用、- 列表、--- 分割线…"
                className="w-full rounded-xl border border-stone-200 bg-stone-50/50 p-3 text-[13px] leading-relaxed text-stone-900 outline-none transition focus:border-orange-500 focus:bg-white"
              />
            </div>

            <div className="space-y-3 rounded-xl border border-stone-200/80 bg-stone-50/50 p-3">
              <div className="flex items-center justify-between">
                <span className="text-[12px] font-semibold text-stone-700">
                  可选署名与眉标
                </span>
                <span className="text-[11px] text-stone-400">默认纯净留白</span>
              </div>

              <label className="flex cursor-pointer items-center justify-between text-[12px] text-stone-700">
                <span>显示底部自定义落款</span>
                <input
                  type="checkbox"
                  checked={prefs.typography.showAttribution}
                  onChange={(e) => updateTypo('showAttribution', e.target.checked)}
                  className="h-4 w-4 rounded accent-orange-600"
                />
              </label>

              {prefs.typography.showAttribution && (
                <input
                  type="text"
                  value={input.attribution}
                  onChange={(e) =>
                    onChangeInput((prev) => ({ ...prev, attribution: e.target.value }))
                  }
                  placeholder="例如：尼采 / 《思考，快与慢》"
                  className="w-full rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-[13px] text-stone-900 outline-none focus:border-orange-500"
                />
              )}

              <label className="flex cursor-pointer items-center justify-between text-[12px] text-stone-700">
                <span>显示顶部自定义眉标</span>
                <input
                  type="checkbox"
                  checked={prefs.typography.showKicker}
                  onChange={(e) => updateTypo('showKicker', e.target.checked)}
                  className="h-4 w-4 rounded accent-orange-600"
                />
              </label>

              {prefs.typography.showKicker && (
                <input
                  type="text"
                  value={input.kicker}
                  onChange={(e) =>
                    onChangeInput((prev) => ({ ...prev, kicker: e.target.value }))
                  }
                  placeholder="例如：读书笔记 / 随笔"
                  className="w-full rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-[13px] text-stone-900 outline-none focus:border-orange-500"
                />
              )}
            </div>
          </div>
        )}

        {tab === 'typography' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[12px] font-semibold text-stone-500">精细排版参数</span>
              <button
                type="button"
                onClick={() =>
                  onChangePrefs((p) => ({ ...p, typography: DEFAULT_TYPOGRAPHY }))
                }
                className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-stone-500 hover:bg-stone-100 hover:text-stone-800"
              >
                <RotateCcw size={11} />
                <span>恢复默认</span>
              </button>
            </div>

            <div className="space-y-2">
              <span className="text-[12px] font-medium text-stone-700">留白呼吸感</span>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { id: 'compact' as PaddingPreset, label: '紧凑' },
                  { id: 'normal' as PaddingPreset, label: '标准' },
                  { id: 'airy' as PaddingPreset, label: '舒展' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => updateTypo('paddingPreset', opt.id)}
                    className={`rounded-lg border py-1.5 text-[12px] font-medium transition ${
                      prefs.typography.paddingPreset === opt.id
                        ? 'border-orange-600 bg-orange-50 text-orange-700'
                        : 'border-stone-200 bg-white text-stone-600 hover:bg-stone-50'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3 rounded-xl border border-stone-200/80 bg-stone-50/50 p-3">
              <label className="block space-y-1">
                <div className="flex justify-between text-[12px]">
                  <span className="font-medium text-stone-700">字号缩放</span>
                  <span className="text-stone-500">
                    {Math.round(prefs.typography.fontScale * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0.75}
                  max={1.35}
                  step={0.05}
                  value={prefs.typography.fontScale}
                  onChange={(e) => updateTypo('fontScale', Number(e.target.value))}
                  className="w-full accent-orange-600"
                />
              </label>

              <label className="block space-y-1">
                <div className="flex justify-between text-[12px]">
                  <span className="font-medium text-stone-700">行高倍率</span>
                  <span className="text-stone-500">
                    {prefs.typography.lineHeight.toFixed(2)}
                  </span>
                </div>
                <input
                  type="range"
                  min={1.35}
                  max={2.15}
                  step={0.05}
                  value={prefs.typography.lineHeight}
                  onChange={(e) => updateTypo('lineHeight', Number(e.target.value))}
                  className="w-full accent-orange-600"
                />
              </label>

              <label className="block space-y-1">
                <div className="flex justify-between text-[12px]">
                  <span className="font-medium text-stone-700">字距微调</span>
                  <span className="text-stone-500">
                    {prefs.typography.letterSpacing.toFixed(1)} px
                  </span>
                </div>
                <input
                  type="range"
                  min={-1}
                  max={6}
                  step={0.5}
                  value={prefs.typography.letterSpacing}
                  onChange={(e) => updateTypo('letterSpacing', Number(e.target.value))}
                  className="w-full accent-orange-600"
                />
              </label>
            </div>

            <div className="space-y-2">
              <span className="text-[12px] font-medium text-stone-700">对齐方式</span>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { id: 'theme', label: '跟随主题', icon: null },
                  { id: 'left', label: '左对齐', icon: AlignLeft },
                  { id: 'center', label: '居中', icon: AlignCenter },
                ].map((opt) => {
                  const Icon = opt.icon;
                  const active = prefs.typography.align === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() =>
                        updateTypo('align', opt.id as PosterTypography['align'])
                      }
                      className={`flex items-center justify-center gap-1 rounded-lg border py-1.5 text-[12px] font-medium transition ${
                        active
                          ? 'border-orange-600 bg-orange-50 text-orange-700'
                          : 'border-stone-200 bg-white text-stone-600 hover:bg-stone-50'
                      }`}
                    >
                      {Icon && <Icon size={13} />}
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-[12px] font-medium text-stone-700">导出清晰度</span>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { scale: 1 as const, label: '1× 标准 (1080px)' },
                  { scale: 2 as const, label: '2× 超清 (2160px)' },
                ].map((opt) => (
                  <button
                    key={opt.scale}
                    type="button"
                    onClick={() => updateTypo('exportScale', opt.scale)}
                    className={`rounded-lg border py-1.5 text-[12px] font-medium transition ${
                      prefs.typography.exportScale === opt.scale
                        ? 'border-orange-600 bg-orange-50 text-orange-700'
                        : 'border-stone-200 bg-white text-stone-600 hover:bg-stone-50'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2 rounded-xl border border-stone-200/80 p-3">
              {[
                { key: 'panguSpacing' as const, label: '中英文之间自动留白（盘古之白）' },
                { key: 'showDecorMark' as const, label: '显示装饰引号 / 线框细节' },
              ].map((toggle) => (
                <label
                  key={toggle.key}
                  className="flex cursor-pointer items-center justify-between text-[12px] text-stone-700"
                >
                  <span>{toggle.label}</span>
                  <input
                    type="checkbox"
                    checked={prefs.typography[toggle.key]}
                    onChange={(e) => updateTypo(toggle.key, e.target.checked)}
                    className="h-4 w-4 rounded accent-orange-600"
                  />
                </label>
              ))}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
