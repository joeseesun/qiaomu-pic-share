/**
 * [INPUT]: depends on getPrefs/savePrefs from ../../src/lib/storage, POSTER_FONTS from ../../src/core/fonts, POSTER_THEMES/DEFAULT_PREFS from ../../src/core/themes
 * [OUTPUT]: exports Popup App with global PopClip toggle switch, direct text studio entry, and current-tab selection trigger
 * [POS]: browser toolbar popup controller inside entrypoints/popup/
 * [PROTOCOL]: Update this header on change, then check GEMINI.md
 */
import { useEffect, useState } from 'react';
import { Keyboard, PenLine, Power, Sparkles, Type } from 'lucide-react';
import type { UserPrefs } from '../../src/core/types';
import { POSTER_FONTS } from '../../src/core/fonts';
import { DEFAULT_PREFS, POSTER_THEMES } from '../../src/core/themes';
import { getPrefs, savePrefs } from '../../src/lib/storage';

export default function App() {
  const [prefs, setPrefs] = useState<UserPrefs>(DEFAULT_PREFS);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void getPrefs().then(setPrefs);
  }, []);

  const currentTheme =
    POSTER_THEMES.find((t) => t.id === prefs.themeId) ?? POSTER_THEMES[0]!;
  const currentFont =
    POSTER_FONTS.find((f) => f.id === prefs.fontId) ?? POSTER_FONTS[0]!;

  const handleToggleEnabled = async () => {
    const nextEnabled = !prefs.enabled;
    const next: UserPrefs = {
      ...prefs,
      enabled: nextEnabled,
      showSelectionPill: nextEnabled,
    };
    setPrefs(next);
    await savePrefs(next);
  };

  const handleOpenComposeStudio = async () => {
    await chrome.tabs.create({
      url: chrome.runtime.getURL('/studio.html?compose=1'),
    });
    window.close();
  };

  const handleCreateFromCurrentTab = async () => {
    setBusy(true);
    try {
      await chrome.runtime.sendMessage({ type: 'INKCARD_TRIGGER_ACTIVE_TAB' });
      window.close();
    } catch {
      await handleOpenComposeStudio();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-3 p-4 text-stone-900">
      <div
        className={`flex items-center justify-between rounded-2xl border p-3 transition ${
          prefs.enabled
            ? 'border-emerald-200/90 bg-emerald-50/70'
            : 'border-stone-200 bg-stone-100/80'
        }`}
      >
        <div className="flex items-center gap-2.5">
          <span
            className={`flex h-8 w-8 items-center justify-center rounded-xl text-white shadow-xs transition ${
              prefs.enabled ? 'bg-[#D9481A]' : 'bg-stone-400'
            }`}
          >
            <Power size={15} />
          </span>
          <div>
            <p className="text-[13px] font-bold leading-tight text-stone-900">
              {prefs.enabled ? '划词弹层已开启' : '划词弹层已暂停'}
            </p>
            <p className="mt-0.5 text-[11px] text-stone-500">
              {prefs.enabled
                ? '选中网页文字弹出 PopClip 工具条'
                : '网页零打扰，仍可直接输入文字制图'}
            </p>
          </div>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={prefs.enabled}
          aria-label="切换网页划词弹层开关"
          onClick={() => void handleToggleEnabled()}
          className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full p-0.5 transition-colors ${
            prefs.enabled ? 'bg-emerald-600' : 'bg-stone-300'
          }`}
        >
          <span
            className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-xs transition-transform ${
              prefs.enabled ? 'translate-x-5' : 'translate-x-0'
            }`}
          />
        </button>
      </div>

      <div className="space-y-2">
        <button
          type="button"
          onClick={() => void handleOpenComposeStudio()}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-stone-900 px-3.5 py-2.5 text-[13px] font-semibold text-white shadow-xs transition hover:bg-stone-800"
        >
          <PenLine size={14} />
          <span>直接输入文字制作海报</span>
        </button>

        <button
          type="button"
          disabled={busy}
          onClick={() => void handleCreateFromCurrentTab()}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-[12px] font-medium text-stone-700 transition hover:bg-stone-50 disabled:opacity-60"
        >
          <Sparkles size={13} />
          <span>用当前网页选中文字生成</span>
        </button>
      </div>

      <div className="space-y-2 rounded-xl border border-stone-200/80 bg-white px-3 py-2.5">
        <div className="flex items-center justify-between text-[11px] text-stone-500">
          <span className="inline-flex items-center gap-1">
            <Type size={12} />
            当前样式
          </span>
          <span className="font-medium text-stone-700">
            {currentTheme.name} · {currentFont.name}
          </span>
        </div>

        <div className="flex items-center justify-between text-[11px] text-stone-500">
          <span className="inline-flex items-center gap-1">
            <Keyboard size={12} />
            快捷唤起
          </span>
          <kbd className="rounded border border-stone-200 bg-stone-50 px-1.5 py-0.5 font-mono text-[10px] text-stone-600">
            Alt + Shift + P
          </kbd>
        </div>
      </div>
    </div>
  );
}
