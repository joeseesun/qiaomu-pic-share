/**
 * [INPUT]: depends on defineConfig from wxt and tailwindcss from @tailwindcss/vite
 * [OUTPUT]: exports default WXT configuration and Chrome MV3 manifest rules
 * [POS]: 配置扩展构建、权限和可嵌入的工作室入口。
 * [PROTOCOL]: Update this header on change, then check GEMINI.md
 */
import { defineConfig } from 'wxt';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  modules: ['@wxt-dev/module-react'],
  vite: () => ({
    plugins: [tailwindcss()],
  }),
  manifest: {
    name: '墨卡 · 文字海报生成',
    short_name: '墨卡海报',
    description:
      '选中网页文字或在工作室直接写作，用中文字体和多种版式制作可复制、可下载的 PNG 海报。',
    permissions: ['contextMenus', 'storage'],
    commands: {
      'open-poster': {
        suggested_key: {
          default: 'Alt+Shift+P',
          mac: 'Alt+Shift+P',
        },
        description: '用当前选中文字生成海报',
      },
    },
    content_security_policy: {
      extension_pages:
        "script-src 'self'; object-src 'self'; style-src 'self' 'unsafe-inline' https:; font-src 'self' https: data: blob:; img-src 'self' data: blob:; connect-src 'self' https: data: blob:;",
    },
    web_accessible_resources: [
      {
        resources: ['studio.html'],
        matches: ['<all_urls>'],
      },
    ],
    icons: {
      16: 'icon/16.png',
      32: 'icon/32.png',
      48: 'icon/48.png',
      128: 'icon/128.png',
    },
  },
});
