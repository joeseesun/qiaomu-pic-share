/**
 * [INPUT]: none (standalone domain type definitions)
 * [OUTPUT]: exports PosterRatioId, ThemeCategory, PosterLayoutKind, PosterThemeId, PaddingPreset, AmbientGradientPreset, FontCategory, PosterFont, PosterTheme, PosterRatio, PosterInput, PosterTypography, DraftPayload, UserPrefs, RenderResult
 * [POS]: foundational domain schema shared by core renderer, storage layer, and UI components
 * [PROTOCOL]: Update this header on change, then check GEMINI.md
 */

export type PosterRatioId = '3:4' | '4:5' | '1:1' | '16:9' | 'auto';

export type ThemeCategory = 'minimal' | 'literary' | 'aurora' | 'social' | 'mood';

export type PaddingPreset = 'compact' | 'normal' | 'airy';

export type PosterLayoutKind =
  | 'gallery'
  | 'swiss'
  | 'obsidian'
  | 'monolith'
  | 'bookpage'
  | 'washi'
  | 'tategaki'
  | 'letterpress'
  | 'notebook'
  | 'broadsheet'
  | 'aurora-dawn'
  | 'aurora-mist'
  | 'aurora-night'
  | 'sunset-silk'
  | 'apple-note'
  | 'polaroid'
  | 'klein'
  | 'vermilion'
  | 'cinema'
  | 'forest';

export type PosterThemeId = PosterLayoutKind;

export type FontCategory = 'lxgw' | 'sourcehan' | 'editorial' | 'modern' | 'custom';

export interface AmbientGradientPreset {
  id: string;
  name: string;
  bg: string;
  meshColors: [string, string, string];
  dark?: boolean;
}

export interface PosterFont {
  id: string;
  name: string;
  enName: string;
  family: string;
  category: FontCategory;
  weight: number;
  boldWeight?: number;
  cssUrls?: string[];
  fallbackCssUrls?: string[];
  fontUrl?: string;
  sans?: boolean;
  tag: string;
  description: string;
  isCustom?: boolean;
}

export interface PosterRatio {
  id: PosterRatioId;
  name: string;
  platformHint: string;
  width: number;
  height: number | null;
  minHeight: number;
}

export interface PosterTheme {
  id: PosterThemeId;
  name: string;
  styleTag: string;
  category: ThemeCategory;
  layout: PosterLayoutKind;
  description: string;
  bg: string;
  bg2?: string;
  surface?: string;
  ink: string;
  soft: string;
  muted: string;
  accent: string;
  rule: string;
  highlightBg: string;
  highlightTextColor?: string;
  dark?: boolean;
  isVertical?: boolean;
  supportsAmbientOverride?: boolean;
  meshColors?: [string, string, string];
}

export interface PosterInput {
  text: string;
  attribution: string;
  kicker: string;
}

export interface PosterTypography {
  fontScale: number;
  lineHeight: number;
  letterSpacing: number;
  align: 'theme' | 'left' | 'center';
  paddingPreset: PaddingPreset;
  ambientGradientId: string;
  panguSpacing: boolean;
  showAttribution: boolean;
  showKicker: boolean;
  showDecorMark: boolean;
  exportScale: 1 | 2;
}

export interface DraftPayload {
  id: string;
  input: PosterInput;
  createdAt: number;
}

export interface UserPrefs {
  enabled: boolean;
  themeId: PosterThemeId;
  fontId: string;
  ratioId: PosterRatioId;
  typography: PosterTypography;
  showSelectionPill: boolean;
}

export interface RenderResult {
  canvas: HTMLCanvasElement;
  logicalWidth: number;
  logicalHeight: number;
  pixelWidth: number;
  pixelHeight: number;
  truncated: boolean;
  effectiveFontSize: number;
}
