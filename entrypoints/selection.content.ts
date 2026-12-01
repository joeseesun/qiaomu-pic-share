/**
 * [INPUT]: depends on WXT defineContentScript/createShadowRootUi, saveDraft/getPrefs/subscribePrefsChange from ../src/lib/storage, cleanExtractedText from ../src/core/typography
 * [OUTPUT]: injects toggleable PopClip-style floating selection bar and in-page poster studio iframe inside Shadow DOM
 * [POS]: 在网页中提供划词入口，并校验当前扩展 iframe 的关闭消息。
 * [PROTOCOL]: Update this header on change, then check GEMINI.md
 */
import { defineContentScript } from 'wxt/utils/define-content-script';
import { createShadowRootUi } from 'wxt/utils/content-script-ui/shadow-root';
import { getPrefs, saveDraft, subscribePrefsChange } from '../src/lib/storage';
import { cleanExtractedText } from '../src/core/typography';

function isEditableNode(node: Node | null): boolean {
  if (!node) return false;
  const el = node instanceof Element ? node : node.parentElement;
  if (!el) return false;
  const tag = el.tagName.toLowerCase();
  if (tag === 'input' || tag === 'textarea' || tag === 'select') return true;
  return Boolean(el.closest('[contenteditable="true"]'));
}

function getSelectedParagraphText(): string {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0 || sel.isCollapsed) return '';
  if (isEditableNode(sel.anchorNode) || isEditableNode(sel.focusNode)) return '';
  return cleanExtractedText(sel.toString());
}

const SHADOW_CSS = `
  :host {
    all: initial;
  }
  @keyframes inkPopIn {
    0% {
      opacity: 0;
      transform: translateY(4px) scale(0.95);
    }
    100% {
      opacity: 1;
      transform: translateY(0) scale(1);
    }
  }
  .ink-popclip {
    position: fixed;
    z-index: 2147483645;
    pointer-events: auto;
    display: inline-flex;
    align-items: center;
    height: 36px;
    padding: 3px;
    border: 1px solid rgba(255, 255, 255, 0.14);
    border-radius: 10px;
    background: rgba(24, 24, 27, 0.94);
    color: #faf8f3;
    font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", sans-serif;
    box-shadow: 0 12px 32px rgba(0, 0, 0, 0.28), 0 2px 6px rgba(0, 0, 0, 0.16);
    backdrop-filter: blur(12px);
    user-select: none;
    animation: inkPopIn 0.14s cubic-bezier(0.2, 0.9, 0.3, 1.05) forwards;
  }
  .ink-popclip::after {
    content: "";
    position: absolute;
    left: var(--arrow-left, 50%);
    width: 10px;
    height: 10px;
    background: rgba(24, 24, 27, 0.94);
    transform: translateX(-50%) rotate(45deg);
    pointer-events: none;
  }
  .ink-popclip[data-placement="top"]::after {
    bottom: -5px;
    border-right: 1px solid rgba(255, 255, 255, 0.12);
    border-bottom: 1px solid rgba(255, 255, 255, 0.12);
  }
  .ink-popclip[data-placement="bottom"]::after {
    top: -5px;
    border-left: 1px solid rgba(255, 255, 255, 0.12);
    border-top: 1px solid rgba(255, 255, 255, 0.12);
  }
  .ink-pop-btn {
    position: relative;
    z-index: 1;
    display: inline-flex;
    align-items: center;
    gap: 5px;
    height: 28px;
    padding: 0 10px;
    border: none;
    border-radius: 7px;
    background: transparent;
    color: #f4f4f5;
    font-family: inherit;
    font-size: 12px;
    font-weight: 600;
    cursor: pointer;
    transition: background-color 0.12s ease, color 0.12s ease;
    white-space: nowrap;
  }
  .ink-pop-btn svg,
  .ink-pop-btn span {
    pointer-events: none;
  }
  .ink-pop-btn:hover {
    background: rgba(255, 255, 255, 0.12);
  }
  .ink-pop-btn.primary {
    color: #fde68a;
  }
  .ink-pop-btn.primary:hover {
    background: #d9481a;
    color: #ffffff;
  }
  .ink-pop-btn.icon-only {
    padding: 0 7px;
    color: #a1a1aa;
  }
  .ink-pop-btn.icon-only:hover {
    color: #ffffff;
  }
  .ink-pop-sep {
    width: 1px;
    height: 16px;
    margin: 0 2px;
    background: rgba(255, 255, 255, 0.12);
  }
  .inkcard-backdrop {
    position: fixed;
    inset: 0;
    z-index: 2147483646;
    pointer-events: auto;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px;
    background: rgba(18, 17, 16, 0.58);
    backdrop-filter: blur(6px);
  }
  .inkcard-frame {
    width: min(1180px, 95vw);
    height: min(850px, 90vh);
    border: 1px solid rgba(255, 255, 255, 0.18);
    border-radius: 18px;
    background: #f1ede5;
    box-shadow: 0 28px 80px rgba(0, 0, 0, 0.36);
    overflow: hidden;
  }
`;

export default defineContentScript({
  matches: ['<all_urls>'],
  runAt: 'document_idle',
  async main(ctx) {
    let popclipEnabled = (await getPrefs()).enabled;
    let barEl: HTMLDivElement | null = null;
    let backdropEl: HTMLDivElement | null = null;
    let lastSelectedText = '';
    const extensionOrigin = chrome.runtime.getURL('').slice(0, -1);

    const hideBar = () => {
      if (barEl) {
        barEl.remove();
        barEl = null;
      }
    };

    const closeModal = () => {
      if (backdropEl) {
        backdropEl.remove();
        backdropEl = null;
      }
    };

    subscribePrefsChange((next) => {
      popclipEnabled = next.enabled;
      if (!popclipEnabled) hideBar();
    });

    const ui = await createShadowRootUi(ctx, {
      name: 'inkcard-poster-ui',
      position: 'overlay',
      zIndex: 2147483645,
      onMount(container) {
        const style = document.createElement('style');
        style.textContent = SHADOW_CSS;
        container.appendChild(style);
        return container;
      },
      onRemove() {
        hideBar();
        closeModal();
      },
    });
    ui.mount();

    const isEventInsideUi = (e: Event): boolean => {
      if (e.target === ui.shadowHost) return true;
      const path = typeof e.composedPath === 'function' ? e.composedPath() : [];
      return path.some(
        (node) =>
          node === ui.shadowHost ||
          node === ui.uiContainer ||
          node === barEl ||
          node === backdropEl,
      );
    };

    const openModalWithText = async (text: string) => {
      hideBar();
      closeModal();

      const draft = await saveDraft({
        text: cleanExtractedText(text),
        attribution: '',
        kicker: '',
      });

      const backdrop = document.createElement('div');
      backdrop.className = 'inkcard-backdrop';
      backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) closeModal();
      });

      const iframe = document.createElement('iframe');
      iframe.className = 'inkcard-frame';
      iframe.setAttribute('allow', 'clipboard-write; clipboard-read');
      iframe.src = `${chrome.runtime.getURL('/studio.html')}?mode=modal&draft=${encodeURIComponent(draft.id)}`;

      backdrop.appendChild(iframe);
      ui.uiContainer.appendChild(backdrop);
      backdropEl = backdrop;
    };

    const openStandaloneWithText = async (text: string) => {
      hideBar();
      try {
        await chrome.runtime.sendMessage({
          type: 'INKCARD_OPEN_STANDALONE_WITH_TEXT',
          text: cleanExtractedText(text),
        });
      } catch {
        await openModalWithText(text);
      }
    };

    const showPopClipBar = () => {
      if (!popclipEnabled || backdropEl) return;
      const text = getSelectedParagraphText();
      if (text.length < 2) {
        hideBar();
        return;
      }

      const sel = window.getSelection();
      if (!sel || sel.rangeCount === 0) return;
      const rect = sel.getRangeAt(0).getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) {
        hideBar();
        return;
      }

      lastSelectedText = text;
      hideBar();

      const bar = document.createElement('div');
      bar.className = 'ink-popclip';

      const makePosterBtn = document.createElement('button');
      makePosterBtn.type = 'button';
      makePosterBtn.className = 'ink-pop-btn primary';
      makePosterBtn.innerHTML = `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z"/></svg><span>生成海报</span>`;
      makePosterBtn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        void openModalWithText(lastSelectedText);
      });

      const sep1 = document.createElement('span');
      sep1.className = 'ink-pop-sep';

      const studioBtn = document.createElement('button');
      studioBtn.type = 'button';
      studioBtn.className = 'ink-pop-btn';
      studioBtn.innerHTML = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" x2="21" y1="14" y2="3"/></svg><span>工作台</span>`;
      studioBtn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        void openStandaloneWithText(lastSelectedText);
      });

      const sep2 = document.createElement('span');
      sep2.className = 'ink-pop-sep';

      const dismissBtn = document.createElement('button');
      dismissBtn.type = 'button';
      dismissBtn.className = 'ink-pop-btn icon-only';
      dismissBtn.setAttribute('aria-label', '关闭划词工具条');
      dismissBtn.innerHTML = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>`;
      dismissBtn.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        e.stopPropagation();
        hideBar();
      });

      bar.append(makePosterBtn, sep1, studioBtn, sep2, dismissBtn);
      ui.uiContainer.appendChild(bar);
      barEl = bar;

      const barRect = bar.getBoundingClientRect();
      const barW = barRect.width || 210;
      const barH = barRect.height || 36;
      const selCenterX = rect.left + rect.width / 2;

      const left = Math.max(
        10,
        Math.min(window.innerWidth - barW - 10, selCenterX - barW / 2),
      );
      const placeTop = rect.top > barH + 18;
      const top = placeTop
        ? rect.top - barH - 12
        : Math.min(window.innerHeight - barH - 10, rect.bottom + 12);

      const arrowOffset = Math.max(16, Math.min(barW - 16, selCenterX - left));
      bar.dataset.placement = placeTop ? 'top' : 'bottom';
      bar.style.setProperty('--arrow-left', `${Math.round(arrowOffset)}px`);
      bar.style.left = `${Math.round(left)}px`;
      bar.style.top = `${Math.round(top)}px`;
    };

    let debounceTimer: number | null = null;
    const scheduleSelectionCheck = (e: Event) => {
      if (isEventInsideUi(e)) return;
      if (debounceTimer) window.clearTimeout(debounceTimer);
      debounceTimer = window.setTimeout(showPopClipBar, 130);
    };

    document.addEventListener('mouseup', scheduleSelectionCheck, true);
    document.addEventListener('keyup', scheduleSelectionCheck, true);
    document.addEventListener(
      'mousedown',
      (e) => {
        if (barEl && !isEventInsideUi(e)) {
          hideBar();
        }
      },
      true,
    );
    window.addEventListener(
      'scroll',
      (e) => {
        if (barEl && !isEventInsideUi(e)) {
          hideBar();
        }
      },
      { passive: true, capture: true },
    );
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (backdropEl) closeModal();
        else hideBar();
      }
    });

    window.addEventListener('message', (event) => {
      const frame = backdropEl?.querySelector('iframe');
      if (
        frame &&
        event.source === frame.contentWindow &&
        event.origin === extensionOrigin &&
        event.data?.type === 'INKCARD_CLOSE_MODAL'
      ) {
        closeModal();
      }
    });

    chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
      if (message?.type === 'INKCARD_OPEN_POSTER_MODAL') {
        const currentSel = getSelectedParagraphText();
        const textToUse =
          currentSel ||
          (typeof message.fallbackText === 'string'
            ? cleanExtractedText(message.fallbackText)
            : '');
        void openModalWithText(textToUse);
        sendResponse({ ok: true });
        return true;
      }
      return false;
    });
  },
});
