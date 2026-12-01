# 墨卡 InkCard

**中文** · [English](#english)

把网页里值得留下的一段话，做成一张可复制、可下载的 PNG 海报。
Turn a passage from the web into a PNG poster you can copy or download.

[下载 Chrome 扩展 ZIP](https://github.com/joeseesun/qiaomu-pic-share/releases/latest) · [安装步骤](#安装) · [隐私政策](PRIVACY.md) · [反馈问题](https://github.com/joeseesun/qiaomu-pic-share/issues)

![墨卡工作室实拍：精装书页海报与字号、行高设置](docs/assets/studio.png)

| 功能 | 使用方式 |
| --- | --- |
| 网页划词 | 选中文字后点「生成海报」，也可用右键菜单或 `Alt+Shift+P`。 |
| 工作室 | 点击扩展图标，直接输入或粘贴文字。支持标题、引用、列表、粗体和高亮。 |
| 样式和排版 | 选择纸感、极简、流光等版式，导入本地字体，或调整留白、行高和对齐。 |
| 分享 | 选择固定比例或自适应长图，复制图片或下载 1×、2× PNG。 |

## 安装

1. 从 [GitHub Releases](https://github.com/joeseesun/qiaomu-pic-share/releases/latest) 下载 Chrome ZIP 并解压。
2. 在桌面版 Chrome 打开 `chrome://extensions`，打开「开发者模式」。
3. 点击「加载已解压的扩展程序」，选择直接包含 `manifest.json` 的文件夹。重新打开或刷新想要划词的网页。

在扩展弹窗里可暂停划词工具条。Chrome 的内部页面和其他禁止扩展注入的页面，请使用独立工作室。网页内的剪贴板写入受宿主页面策略限制时，可到独立工作室复制，或直接下载。

## 从源码构建

需要 Node.js 22 或以上版本。

```sh
npm ci
npm run typecheck
npm test
npm run zip
```

构建目录为 `.output/chrome-mv3`。ZIP 位于 `.output`。扩展入口在 `entrypoints/`，正文排版与 Canvas 输出在 `src/core/`。

## 隐私与许可

正文和草稿在扩展中处理。浏览器可能同步版式等设置。内置字体按需从外部服务下载，详细行为见[隐私政策](PRIVACY.md)。

项目源码公开供查看。当前未授予开源许可证。依赖与第三方字体分别适用其原许可。欢迎通过 [Issues](https://github.com/joeseesun/qiaomu-pic-share/issues) 报告问题。涉及私密数据的问题请使用[维护者网站](https://qiaomu.ai/)上的联系方式，并先移除敏感内容。

维护者：向阳乔木 · [网站](https://qiaomu.ai/) · [博客](https://blog.qiaomu.ai/) · [乔木推荐](https://tuijian.qiaomu.ai/) · [X](https://x.com/vista8) · 微信公众号「向阳乔木推荐看」

## English

InkCard is a desktop Chrome extension for making text posters. Select a passage on a webpage to open the editor, or compose one from the extension popup. Pick a layout, adjust typography, and copy or download a PNG at 1× or 2× resolution. The editor interface is in Simplified Chinese.

1. Download the Chrome ZIP from [Releases](https://github.com/joeseesun/qiaomu-pic-share/releases/latest) and extract it.
2. Open `chrome://extensions` in desktop Chrome, enable Developer mode, and choose **Load unpacked**.
3. Select the folder that contains `manifest.json`. Refresh an open webpage before using the selection toolbar.

For a source build, use Node.js 22 or newer and run `npm ci`, `npm run typecheck`, `npm test`, and `npm run zip`. Restricted pages may require opening the standalone editor from the extension popup. Web font loading needs a network connection. See the [privacy policy](PRIVACY.md#english) for details.

The source is publicly visible. The project currently has no open-source license. Report bugs via [GitHub Issues](https://github.com/joeseesun/qiaomu-pic-share/issues).
