/**
 * [INPUT]: depends on DraftPayload, PosterInput, PosterThemeId, UserPrefs from ../core/types and DEFAULT_PREFS/DEFAULT_TYPOGRAPHY/POSTER_THEMES from ../core/themes
 * [OUTPUT]: exports getPrefs, savePrefs, saveDraft, loadDraft, createDraftId, subscribePrefsChange
 * [POS]: cross-context storage wrapper (chrome.storage.sync prefs + chrome.storage.local drafts) inside lib/
 * [PROTOCOL]: Update this header on change, then check GEMINI.md
 */
import type {
  DraftPayload,
  PosterInput,
  PosterThemeId,
  UserPrefs,
} from '../core/types';
import { DEFAULT_PREFS, DEFAULT_TYPOGRAPHY, POSTER_THEMES } from '../core/themes';

const PREFS_KEY = 'inkcard_prefs_v2';
const LEGACY_PREFS_KEY = 'inkcard_prefs_v1';
const DRAFT_PREFIX = 'inkcard_draft_';
const LATEST_DRAFT_KEY = `${DRAFT_PREFIX}latest`;
const MAX_STORED_DRAFTS = 20;

const LEGACY_THEME_MAP: Record<string, PosterThemeId> = {
  paper: 'bookpage',
  magazine: 'broadsheet',
  glass: 'aurora-dawn',
  ink: 'washi',
  bookmark: 'forest',
  letterpress: 'letterpress',
  cinema: 'cinema',
  minimal: 'gallery',
};

const VALID_THEME_IDS = new Set<string>(POSTER_THEMES.map((t) => t.id));

function hasChromeStorage(): boolean {
  return typeof chrome !== 'undefined' && Boolean(chrome.storage?.local);
}

export function createDraftId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}

function normalizeThemeId(rawId?: string): PosterThemeId {
  if (!rawId) return DEFAULT_PREFS.themeId;
  if (VALID_THEME_IDS.has(rawId)) return rawId as PosterThemeId;
  return LEGACY_THEME_MAP[rawId] ?? DEFAULT_PREFS.themeId;
}

function mergePrefs(raw?: Partial<UserPrefs> | null): UserPrefs {
  if (!raw) return DEFAULT_PREFS;
  const enabled =
    typeof raw.enabled === 'boolean'
      ? raw.enabled
      : raw.showSelectionPill ?? DEFAULT_PREFS.enabled;

  return {
    enabled,
    themeId: normalizeThemeId(raw.themeId),
    fontId: raw.fontId ?? DEFAULT_PREFS.fontId,
    ratioId: raw.ratioId ?? DEFAULT_PREFS.ratioId,
    showSelectionPill: enabled,
    typography: {
      ...DEFAULT_TYPOGRAPHY,
      ...(raw.typography ?? {}),
      paddingPreset: raw.typography?.paddingPreset ?? DEFAULT_TYPOGRAPHY.paddingPreset,
      ambientGradientId:
        raw.typography?.ambientGradientId ?? DEFAULT_TYPOGRAPHY.ambientGradientId,
      showAttribution: raw.typography?.showAttribution ?? false,
      showKicker: raw.typography?.showKicker ?? false,
    },
  };
}

function normalizeDraftInput(raw: Record<string, unknown> | undefined): PosterInput {
  return {
    text: typeof raw?.text === 'string' ? raw.text : '',
    attribution: typeof raw?.attribution === 'string' ? raw.attribution : '',
    kicker: typeof raw?.kicker === 'string' ? raw.kicker : '',
  };
}

async function pruneOldDrafts(area: chrome.storage.StorageArea): Promise<void> {
  try {
    const all = await area.get(null);
    const drafts: { key: string; createdAt: number }[] = [];
    for (const [k, val] of Object.entries(all)) {
      if (k.startsWith(DRAFT_PREFIX) && k !== LATEST_DRAFT_KEY) {
        const createdAt =
          val && typeof val === 'object' && 'createdAt' in val
            ? Number((val as { createdAt?: number }).createdAt ?? 0)
            : 0;
        drafts.push({ key: k, createdAt });
      }
    }
    if (drafts.length > MAX_STORED_DRAFTS) {
      drafts.sort((a, b) => a.createdAt - b.createdAt);
      const removeKeys = drafts
        .slice(0, drafts.length - MAX_STORED_DRAFTS)
        .map((d) => d.key);
      await area.remove(removeKeys);
    }
  } catch {
    /* ignore pruning errors */
  }
}

export async function getPrefs(): Promise<UserPrefs> {
  if (hasChromeStorage()) {
    try {
      const storageArea = chrome.storage.sync ?? chrome.storage.local;
      const result = await storageArea.get([PREFS_KEY, LEGACY_PREFS_KEY]);
      const data =
        (result[PREFS_KEY] as Partial<UserPrefs> | undefined) ??
        (result[LEGACY_PREFS_KEY] as Partial<UserPrefs> | undefined);
      return mergePrefs(data);
    } catch {
      // Fallback to localStorage below
    }
  }
  try {
    const raw =
      localStorage.getItem(PREFS_KEY) ?? localStorage.getItem(LEGACY_PREFS_KEY);
    return mergePrefs(raw ? (JSON.parse(raw) as Partial<UserPrefs>) : null);
  } catch {
    return DEFAULT_PREFS;
  }
}

export async function savePrefs(next: UserPrefs): Promise<void> {
  const synced: UserPrefs = {
    ...next,
    showSelectionPill: next.enabled,
  };
  if (hasChromeStorage()) {
    try {
      const storageArea = chrome.storage.sync ?? chrome.storage.local;
      await storageArea.set({ [PREFS_KEY]: synced });
      return;
    } catch {
      // Fallback
    }
  }
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(synced));
  } catch {
    /* ignore quota errors */
  }
}

export async function saveDraft(
  input: PosterInput,
  fixedId?: string,
): Promise<DraftPayload> {
  const payload: DraftPayload = {
    id: fixedId ?? createDraftId(),
    input,
    createdAt: Date.now(),
  };
  const key = `${DRAFT_PREFIX}${payload.id}`;

  if (hasChromeStorage()) {
    try {
      // Use chrome.storage.local so content scripts, background, popup, and studio share drafts reliably
      const area = chrome.storage.local;
      await area.set({ [key]: payload, [LATEST_DRAFT_KEY]: payload });
      void pruneOldDrafts(area);
      return payload;
    } catch {
      // Fallback
    }
  }
  try {
    localStorage.setItem(key, JSON.stringify(payload));
    localStorage.setItem(LATEST_DRAFT_KEY, JSON.stringify(payload));
  } catch {
    /* ignore */
  }
  return payload;
}

export async function loadDraft(draftId?: string | null): Promise<DraftPayload | null> {
  const key = draftId ? `${DRAFT_PREFIX}${draftId}` : LATEST_DRAFT_KEY;

  const parseDraft = (raw: unknown): DraftPayload | null => {
    if (!raw || typeof raw !== 'object') return null;
    const obj = raw as { id?: string; createdAt?: number; input?: Record<string, unknown> };
    return {
      id: obj.id ?? createDraftId(),
      createdAt: obj.createdAt ?? Date.now(),
      input: normalizeDraftInput(obj.input),
    };
  };

  if (hasChromeStorage()) {
    try {
      const result = await chrome.storage.local.get(key);
      if (result[key]) return parseDraft(result[key]);
    } catch {
      // Fallback
    }
  }

  try {
    const raw = localStorage.getItem(key);
    return raw ? parseDraft(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

export function subscribePrefsChange(onChange: (prefs: UserPrefs) => void): () => void {
  if (!hasChromeStorage() || !chrome.storage.onChanged) return () => {};
  const listener = (
    changes: Record<string, chrome.storage.StorageChange>,
    areaName: string,
  ) => {
    if ((areaName === 'sync' || areaName === 'local') && changes[PREFS_KEY]) {
      onChange(mergePrefs(changes[PREFS_KEY].newValue as Partial<UserPrefs>));
    }
  };
  chrome.storage.onChanged.addListener(listener);
  return () => chrome.storage.onChanged.removeListener(listener);
}
