/**
 * [INPUT]: depends on WXT defineBackground, getPrefs/saveDraft/subscribePrefsChange from ../src/lib/storage, cleanExtractedText from ../src/core/typography
 * [OUTPUT]: registers context menu, keyboard command, OFF badge sync, and clean text-only draft routing
 * [POS]: Chrome MV3 service worker coordinating PopClip toggle state, selection capture, and standalone studio launch
 * [PROTOCOL]: Update this header on change, then check GEMINI.md
 */
import { defineBackground } from 'wxt/utils/define-background';
import { getPrefs, saveDraft, subscribePrefsChange } from '../src/lib/storage';
import { cleanExtractedText } from '../src/core/typography';

const MENU_ID = 'inkcard-generate-poster';

async function syncExtensionBadge(enabled: boolean) {
  try {
    if (enabled) {
      await chrome.action.setBadgeText({ text: '' });
    } else {
      await chrome.action.setBadgeBackgroundColor({ color: '#78716C' });
      await chrome.action.setBadgeText({ text: 'OFF' });
    }
  } catch {
    /* ignore in unsupported contexts */
  }
}

async function openStandaloneStudio(draftId?: string) {
  const base = chrome.runtime.getURL('/studio.html');
  const url = draftId ? `${base}?draft=${encodeURIComponent(draftId)}` : base;
  await chrome.tabs.create({ url });
}

async function triggerTabPoster(tabId: number, fallbackText?: string) {
  try {
    await chrome.tabs.sendMessage(tabId, {
      type: 'INKCARD_OPEN_POSTER_MODAL',
      fallbackText,
    });
  } catch {
    if (fallbackText && fallbackText.trim()) {
      const draft = await saveDraft({
        text: cleanExtractedText(fallbackText),
        attribution: '',
        kicker: '',
      });
      await openStandaloneStudio(draft.id);
    } else {
      await openStandaloneStudio();
    }
  }
}

export default defineBackground(() => {
  const ensureContextMenu = () => {
    chrome.contextMenus.removeAll(() => {
      chrome.contextMenus.create({
        id: MENU_ID,
        title: '生成文字海报',
        contexts: ['selection'],
      });
    });
  };

  const hydrateBadge = () => {
    void getPrefs().then((prefs) => syncExtensionBadge(prefs.enabled));
  };

  chrome.runtime.onInstalled.addListener(() => {
    ensureContextMenu();
    hydrateBadge();
  });

  chrome.runtime.onStartup.addListener(() => {
    ensureContextMenu();
    hydrateBadge();
  });

  hydrateBadge();

  subscribePrefsChange((prefs) => {
    void syncExtensionBadge(prefs.enabled);
  });

  chrome.contextMenus.onClicked.addListener((info, tab) => {
    if (info.menuItemId !== MENU_ID) return;
    if (tab?.id !== undefined) {
      void triggerTabPoster(tab.id, info.selectionText);
    } else {
      void openStandaloneStudio();
    }
  });

  chrome.commands.onCommand.addListener(async (command) => {
    if (command !== 'open-poster') return;
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    if (tab?.id !== undefined) {
      await triggerTabPoster(tab.id);
    } else {
      await openStandaloneStudio();
    }
  });

  chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
    if (message?.type === 'INKCARD_TRIGGER_ACTIVE_TAB') {
      void (async () => {
        const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
        if (tab?.id !== undefined) {
          await triggerTabPoster(tab.id);
        } else {
          await openStandaloneStudio();
        }
        sendResponse({ ok: true });
      })();
      return true;
    }

    if (message?.type === 'INKCARD_OPEN_STANDALONE_WITH_TEXT') {
      void (async () => {
        const text = typeof message.text === 'string' ? cleanExtractedText(message.text) : '';
        if (text) {
          const draft = await saveDraft({ text, attribution: '', kicker: '' });
          await openStandaloneStudio(draft.id);
        } else {
          await openStandaloneStudio();
        }
        sendResponse({ ok: true });
      })();
      return true;
    }

    return false;
  });
});
