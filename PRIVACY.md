# 墨卡隐私政策

**中文** · [English](#english)

墨卡的用途是把用户选择或输入的文字排版为海报。扩展在浏览器中读取选区，用于展示划词工具条及按用户指令制作海报。

- 选择生成后，选中的网页文字与编辑器内输入的内容可保存为本机草稿。扩展在本地排版和生成图片。开发者不收集正文、剪贴板内容或导出的图片。
- 主题、字体和排版等偏好存入 Chrome 扩展存储。Chrome 启用同步时，Chrome 可在账号设备间同步这些偏好。草稿存入本地扩展存储，导入的字体文件保存在本地 IndexedDB。
- 使用内置网络字体时，浏览器会从 jsDelivr、UNPKG、ZeoSeven Fonts 或 Google Fonts 请求字体资源。服务提供方可见常规网络信息，例如 IP 地址和请求的文件。浏览器优先按所需字符范围下载字形，部分备用源提供整份字体。请求不会以参数或请求正文发送海报文本。
- 点击粘贴时，扩展尝试读取剪贴板文字。点击复制时，扩展尝试将生成的 PNG 写入剪贴板。这些操作受浏览器和网页权限控制。
- 墨卡不使用遥测或广告追踪，不出售用户数据，也不将用户数据用于广告、征信或借贷。扩展对用户数据的使用遵循 Chrome 应用商店用户数据政策的有限使用要求。

在工作室移除已导入的字体可删除对应本地文件。卸载扩展可移除该浏览器配置中的扩展本地数据。Chrome 同步数据由 Chrome 账号管理。隐私问题可通过[维护者网站](https://qiaomu.ai/)联系。

## English

InkCard turns text you select or enter into poster images. The extension reads webpage selections in the browser to show the selection toolbar and make a poster when requested.

- Text chosen for a poster and text entered in the editor may be saved as a draft on the device. Layout and image generation happen in the browser. The developer does not collect poster text, clipboard contents, or exported images.
- Presets such as theme, font, and typography are saved in Chrome extension storage and may sync through Chrome when sync is enabled. Drafts and imported font files are stored locally.
- Built-in web fonts may contact jsDelivr, UNPKG, ZeoSeven Fonts, or Google Fonts. These providers can see ordinary request metadata such as the IP address and requested files. The browser requests the needed character ranges when available. Some backup sources serve complete fonts. The extension does not send poster text as a request parameter or body.
- The paste button attempts to read clipboard text. The copy button attempts to write the generated PNG. Browser and site permissions apply.
- InkCard does not use telemetry or ad tracking, sell user data, or use it for advertising, creditworthiness, or lending. InkCard handles user data in accordance with the Chrome Web Store User Data Policy, including its Limited Use requirements.

Remove an imported font from the editor to delete the corresponding local file. Uninstalling the extension removes its local extension data from that browser profile. Manage synced data through your Chrome account. For privacy questions, contact the maintainer through [qiaomu.ai](https://qiaomu.ai/).
