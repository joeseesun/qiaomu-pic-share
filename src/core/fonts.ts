/**
 * [INPUT]: depends on PosterFont and FontCategory from ./types
 * [OUTPUT]: exports FONT_CATEGORIES, POSTER_FONTS, FALLBACK_SERIF_STACK, FALLBACK_SANS_STACK, FALLBACK_LATIN_STACK, getFontStack, loadPosterFont, registerCustomFontFace
 * [POS]: curated open-source Chinese font catalog and on-demand unicode-range WebFont loader inside core/
 * [PROTOCOL]: Update this header on change, then check GEMINI.md
 */
import type { FontCategory, PosterFont } from './types';

export const FALLBACK_SERIF_STACK =
  '"Noto Serif SC", "Source Han Serif SC", "PingFang SC", Georgia, serif';
export const FALLBACK_SANS_STACK =
  '-apple-system, "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif';
export const FALLBACK_LATIN_STACK =
  'Georgia, "Times New Roman", "Noto Serif", serif';

export const FONT_CATEGORIES: { id: FontCategory; label: string }[] = [
  { id: 'lxgw', label: '霞鹜系列' },
  { id: 'sourcehan', label: '思源系列' },
  { id: 'editorial', label: '刊物古籍' },
  { id: 'modern', label: '现代潮流' },
  { id: 'custom', label: '本地导入' },
];

export const POSTER_FONTS: PosterFont[] = [
  {
    id: 'lxgw-wenkai',
    name: '霞鹜文楷',
    enName: 'LXGW WenKai',
    family: 'LXGW WenKai',
    category: 'lxgw',
    weight: 400,
    cssUrls: ['https://fontsapi.zeoseven.com/292/main/result.css'],
    fallbackCssUrls: [
      'https://cdn.jsdelivr.net/npm/@chinese-fonts/lxgwwenkai@3.0.0/dist/LXGWWenKai-Regular/result.css',
    ],
    tag: '默认首选',
    description: '温润雅致的开源楷体，极具人文阅读与书摘呼吸感',
  },
  {
    id: 'lxgw-bright',
    name: '霞鹜文楷 Bright',
    enName: 'LXGW Bright',
    family: 'LXGW Bright',
    category: 'lxgw',
    weight: 400,
    cssUrls: [
      'https://cdn.jsdelivr.net/npm/@chinese-fonts/lxgwwenkaibright@2.0.0/dist/LXGWBright-Regular/result.css',
    ],
    tag: '中英混排',
    description: '文楷与 Ysabeau 西文混排合体，双语金句首选',
  },
  {
    id: 'lxgw-zhenkai',
    name: '霞鹜臻楷',
    enName: 'LXGW ZhenKai',
    family: 'LXGW ZhenKai',
    category: 'lxgw',
    weight: 400,
    fontUrl:
      'https://cdn.jsdelivr.net/npm/@fontpkg/lxgw-zhen-kai@0.60.0/LXGWZhenKai.ttf',
    tag: '端正楷书',
    description: '笔画较文楷更挺拔端庄，适合格言、文化与深度笔记',
  },
  {
    id: 'lxgw-zhisong',
    name: '霞鹜新致宋',
    enName: 'LXGW Neo ZhiSong',
    family: 'LXGW Neo ZhiSong',
    category: 'lxgw',
    weight: 400,
    cssUrls: [
      'https://cdn.jsdelivr.net/npm/@chinese-fonts/lxgw-neo-zhi-song@2.0.0/dist/LXGWNeoZhiSong/result.css',
    ],
    tag: '清雅宋体',
    description: '融合新宋骨力与手写温度，长段落阅读极为舒适',
  },
  {
    id: 'noto-serif-sc',
    name: '思源宋体',
    enName: 'Noto Serif SC',
    family: 'Noto Serif SC',
    category: 'sourcehan',
    weight: 500,
    boldWeight: 700,
    cssUrls: [
      'https://cdn.jsdelivr.net/npm/@fontsource/noto-serif-sc@5.3.1/500.css',
      'https://cdn.jsdelivr.net/npm/@fontsource/noto-serif-sc@5.3.1/700.css',
    ],
    fallbackCssUrls: [
      'https://fonts.googleapis.com/css2?family=Noto+Serif+SC:wght@500;700&display=swap',
    ],
    tag: '出版衬线',
    description: 'Adobe 与 Google 联合打造的旗舰衬线体，庄重耐读',
  },
  {
    id: 'noto-sans-sc',
    name: '思源黑体',
    enName: 'Noto Sans SC',
    family: 'Noto Sans SC',
    category: 'sourcehan',
    weight: 500,
    boldWeight: 700,
    sans: true,
    cssUrls: [
      'https://cdn.jsdelivr.net/npm/@fontsource/noto-sans-sc@5.3.1/500.css',
      'https://cdn.jsdelivr.net/npm/@fontsource/noto-sans-sc@5.3.1/700.css',
    ],
    fallbackCssUrls: [
      'https://fonts.googleapis.com/css2?family=Noto+Sans+SC:wght@500;700&display=swap',
    ],
    tag: '现代无衬线',
    description: '清晰利落的现代黑体，观点输出与干货卡片稳健之选',
  },
  {
    id: 'moon-stars-kai',
    name: '月星楷',
    enName: 'Moon Stars Kai',
    family: 'Moon Stars Kai',
    category: 'editorial',
    weight: 400,
    cssUrls: [
      'https://cdn.jsdelivr.net/npm/@chinese-fonts/moon-stars-kai@2.0.0/dist/MoonStarsKai-Regular/result.css',
    ],
    tag: '清秀楷体',
    description: '兼顾手书韵味与几何清朗，适合金楷风散文与诗句',
  },
  {
    id: 'kinghwa-oldsong',
    name: '京华老宋体',
    enName: 'KingHwa OldSong',
    family: 'KingHwa_OldSong',
    category: 'editorial',
    weight: 400,
    cssUrls: [
      'https://cdn.jsdelivr.net/npm/@chinese-fonts/jhlst@3.0.0/dist/%E4%BA%AC%E8%8F%AF%E8%80%81%E5%AE%8B%E4%BD%93v2_002/result.css',
    ],
    tag: '民国铅字',
    description: '复刻旧书刊铅印质感，极富人文杂志与随笔情调',
  },
  {
    id: 'zhuque-fangsong',
    name: '朱雀仿宋',
    enName: 'Zhuque Fangsong',
    family: 'Zhuque Fangsong (technical preview)',
    category: 'editorial',
    weight: 400,
    cssUrls: [
      'https://cdn.jsdelivr.net/npm/@chinese-fonts/zqfs@3.0.0/dist/ZhuqueFangsong-Regular/result.css',
    ],
    tag: '典雅仿宋',
    description: '克制隽永的新造开源仿宋，杂志专栏与书评气质绝佳',
  },
  {
    id: 'huiwen-mincho',
    name: '汇文明朝体',
    enName: 'Huiwen Mincho',
    family: 'Huiwen-mincho',
    category: 'editorial',
    weight: 400,
    cssUrls: [
      'https://cdn.jsdelivr.net/npm/@chinese-fonts/hwmct@3.0.0/dist/%E6%B1%87%E6%96%87%E6%98%8E%E6%9C%9D%E4%BD%93/result.css',
    ],
    tag: '古籍刻本',
    description: '雕版印书般的书卷质感，长短摘句皆有沉静气场',
  },
  {
    id: 'tsanger-yuyang',
    name: '仓耳渔阳体',
    enName: 'Tsanger YuYang',
    family: 'TsangerYuYangT',
    category: 'modern',
    weight: 400,
    sans: true,
    fontUrl:
      'https://cdn.jsdelivr.net/npm/@fontpkg/tsanger-yu-yang-t@1.0.0/%E4%BB%93%E8%80%B3%E6%B8%94%E9%98%B3%E4%BD%93-W03.ttf',
    tag: '人文黑体',
    description: '仓耳免费商用系列，笔画柔和带书卷气，屏显温柔',
  },
  {
    id: 'smiley-sans',
    name: '得意黑',
    enName: 'Smiley Sans',
    family: 'Smiley Sans Oblique',
    category: 'modern',
    weight: 400,
    sans: true,
    cssUrls: [
      'https://cdn.jsdelivr.net/npm/@chinese-fonts/dyh@3.0.0/dist/SmileySans-Oblique/result.css',
    ],
    tag: '潮流斜黑',
    description: '微斜锐利的展示黑体，科技评论与社交媒体金句利器',
  },
];

export function getFontStack(font: PosterFont): string {
  const fallback = font.sans ? FALLBACK_SANS_STACK : FALLBACK_SERIF_STACK;
  return `"${font.family}", ${fallback}`;
}

const cssLoadCache = new Map<string, Promise<void>>();
const faceLoadCache = new Map<string, Promise<boolean>>();

function injectStylesheet(href: string): Promise<void> {
  const existing = cssLoadCache.get(href);
  if (existing) return existing;

  const p = new Promise<void>((resolve, reject) => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = href;
    link.crossOrigin = 'anonymous';
    link.onload = () => resolve();
    link.onerror = () => {
      cssLoadCache.delete(href);
      link.remove();
      reject(new Error(`Failed to load font stylesheet: ${href}`));
    };
    document.head.appendChild(link);
  });

  cssLoadCache.set(href, p);
  return p;
}

async function loadStylesheetsWithFallback(
  primary: string[],
  fallback?: string[],
): Promise<void> {
  try {
    await Promise.all(primary.map((url) => injectStylesheet(url)));
  } catch (err) {
    if (fallback && fallback.length > 0) {
      await Promise.all(fallback.map((url) => injectStylesheet(url)));
    } else {
      throw err;
    }
  }
}

export async function registerCustomFontFace(
  family: string,
  buffer: ArrayBuffer,
  weight = 400,
): Promise<boolean> {
  if (typeof FontFace === 'undefined') return false;
  const cacheKey = `custom:${family}:${weight}`;
  const cached = faceLoadCache.get(cacheKey);
  if (cached) return cached;

  const task = (async () => {
    try {
      const face = new FontFace(family, buffer.slice(0), {
        weight: String(weight),
        style: 'normal',
      });
      await face.load();
      document.fonts.add(face);
      return true;
    } catch {
      faceLoadCache.delete(cacheKey);
      return false;
    }
  })();

  faceLoadCache.set(cacheKey, task);
  return task;
}

async function loadRemoteFontFile(font: PosterFont): Promise<boolean> {
  if (!font.fontUrl || typeof FontFace === 'undefined') return false;
  const cacheKey = `remote:${font.id}`;
  const cached = faceLoadCache.get(cacheKey);
  if (cached) return cached;

  const task = (async () => {
    try {
      const face = new FontFace(font.family, `url("${font.fontUrl}")`, {
        weight: String(font.weight),
        style: 'normal',
      });
      const loaded = await face.load();
      document.fonts.add(loaded);
      return true;
    } catch {
      faceLoadCache.delete(cacheKey);
      return false;
    }
  })();

  faceLoadCache.set(cacheKey, task);
  return task;
}

/**
 * Loads only the unicode-range slices covering `actualRenderText` (or registers single-file font).
 * Strictly passes `actualRenderText` into `document.fonts.load` as required for sliced CJK WebFonts.
 */
export async function loadPosterFont(
  font: PosterFont,
  actualRenderText: string,
): Promise<boolean> {
  if (typeof document === 'undefined' || !('fonts' in document)) return false;

  const textSample = actualRenderText.trim() || '墨卡文字海报';
  const timeoutPromise = new Promise<false>((resolve) =>
    setTimeout(() => resolve(false), 12000),
  );

  if (font.isCustom) {
    return document.fonts.check(`${font.weight} 48px "${font.family}"`, textSample.slice(0, 12));
  }

  if (font.fontUrl) {
    return Promise.race([loadRemoteFontFile(font), timeoutPromise]);
  }

  if (!font.cssUrls || font.cssUrls.length === 0) return true;

  const loadTask = (async () => {
    await loadStylesheetsWithFallback(font.cssUrls!, font.fallbackCssUrls);
    const loads = [
      document.fonts.load(`${font.weight} 48px "${font.family}"`, textSample),
    ];
    if (font.boldWeight && font.boldWeight !== font.weight) {
      loads.push(
        document.fonts.load(`${font.boldWeight} 32px "${font.family}"`, textSample),
      );
    }
    await Promise.all(loads);
    const probe = textSample.replace(/\s+/g, '').slice(0, 16) || '字';
    return document.fonts.check(`${font.weight} 48px "${font.family}"`, probe);
  })().catch(() => false);

  return Promise.race([loadTask, timeoutPromise]);
}
