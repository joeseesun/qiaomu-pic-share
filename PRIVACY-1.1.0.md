# 墨卡隐私政策

**中文** · [English](#english)

墨卡的用途是把用户选择或输入的文字排版为海报。扩展在浏览器中读取选区，用于展示划词工具条及按用户指令制作海报。

- 选择生成后，选中的网页文字、来源网页地址和署名信息，以及编辑器内输入的内容，可保存为本机草稿。扩展只为用户发起的制图保存来源信息。开发者不收集正文、来源地址、剪贴板内容或导出的图片。
- 配图、头像、自定义二维码图片和收藏样式存入本机扩展存储。字体文件存入本机 IndexedDB。图片压缩、取色、二维码编码、排版和导出均在本机完成。
- 主题、字体、排版、用户填写的署名名称和账号、印章文字及自定义二维码内容保存为 Chrome 扩展设置。Chrome 启用同步时，可跨设备同步这些设置。开发者不会接收这些数据。
- 使用内置网络字体时，浏览器会从 jsDelivr、UNPKG、ZeoSeven Fonts 或 Google Fonts 请求字体资源。服务提供方可见常规网络信息，例如 IP 地址和请求的文件。浏览器优先按所需字符范围下载字形，部分备用源提供整份字体。请求不会以参数或请求正文发送海报文本。
- 使用粘贴时，扩展读取用户提供的文字或图片。使用复制时，扩展将海报图片或用户选择分享的样式代码写入剪贴板。这些操作受浏览器和网页权限控制。
- 墨卡不使用遥测或广告追踪，不出售用户数据，也不将用户数据用于广告、征信或借贷。扩展对用户数据的使用遵循 Chrome 应用商店用户数据政策的有限使用要求。

在工作室可移除导入的图片、头像、二维码图片和字体，也可删除收藏样式或清除署名设置。卸载扩展可移除该浏览器配置中的扩展本地数据。Chrome 同步数据由 Chrome 账号管理。隐私问题可通过[维护者网站](https://qiaomu.ai/)联系。

## English

InkCard turns text you select or enter into poster images. The extension reads webpage selections in the browser to show the selection toolbar and make a poster when requested.

- Selected webpage text, its source URL and attribution, and text entered in the editor may be saved in a draft on the device. Source details are stored only for user-requested posters. The developer does not collect poster text, source URLs, clipboard contents, or exported images.
- Photos, avatars, custom QR images, and saved looks are stored locally. Imported font files are stored in local IndexedDB. Image compression, color extraction, QR encoding, layout, and export happen on the device.
- Chrome extension settings can include theme, font and typography preferences, the author name and handle entered by the user, seal text, and custom QR content. Chrome may sync these settings across devices when sync is enabled. The developer does not receive this data.
- Built-in web fonts may contact jsDelivr, UNPKG, ZeoSeven Fonts, or Google Fonts. These providers can see ordinary request metadata such as the IP address and requested files. The browser requests the needed character ranges when available. Some backup sources serve complete fonts. The extension does not send poster text as a request parameter or body.
- When the user pastes, the extension reads the provided text or image. When the user copies, it writes the poster image or a style code the user chose to share. Browser and site permissions apply.
- InkCard does not use telemetry or ad tracking, sell user data, or use it for advertising, creditworthiness, or lending. InkCard handles user data in accordance with the Chrome Web Store User Data Policy, including its Limited Use requirements.

In the editor you can remove imported images, avatars, QR images and fonts, delete saved looks, or clear author settings. Uninstalling the extension removes its local extension data from that browser profile. Manage synced data through your Chrome account. For privacy questions, contact the maintainer through [qiaomu.ai](https://qiaomu.ai/).
