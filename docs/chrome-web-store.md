# Chrome 应用商店送审资料

**单一用途**：将用户选中的网页文字或在工作室输入的文字排版为可分享的 PNG 海报。

**商品名称**：墨卡 · 文字海报生成
**主要语言**：简体中文
**建议分类**：功能与界面

**商品描述**

选中网页里的一段话，生成一张可分享的海报。点击划词工具条即可打开工作室，也可以从浏览器工具栏直接写作。工作室支持标题、引文、列表、加粗和高亮。可切换纸感、极简等版式，调整字号、行距、留白或图片比例，也可导入本地字体。完成后复制图片，或下载标准和高清 PNG。

**权限说明**

| 项目 | 用途 |
| --- | --- |
| 网页访问 | 内容脚本在浏览器允许的网页上侦测非编辑区的文字选区，以便在选区旁显示工具条。用户可以在弹窗暂停工具条。只有用户发起制图时，选区正文才会作为草稿保存。 |
| `contextMenus` | 为网页选中文字提供右键「生成文字海报」入口。 |
| `storage` | 保存主题、字体和排版偏好，并在工作室与扩展入口之间传递本地草稿。 |

**隐私与远程资源**：构建包中的 JavaScript 随扩展分发。运行时从字体服务加载样式和字体资源。表单声明与[隐私政策](../PRIVACY.md)保持一致，提交前由开发者按后台表单最终核对。

- 上传 ZIP：[GitHub Releases](https://github.com/joeseesun/qiaomu-pic-share/releases/latest)。
- 图标：[128 × 128 PNG](../public/icon/128.png)。
- 截图：[1280 × 800 工作室截图](assets/studio.png)。
- 隐私政策 URL：[公开政策](https://github.com/joeseesun/qiaomu-pic-share/blob/main/PRIVACY.md)。
- 审核验收：在普通网页选择一段文字，点「生成海报」。进入「排版」调整行高，然后下载 PNG。也可从扩展弹窗进入独立工作室。全程无需应用登录。
- 在 [Chrome 开发者后台](https://chrome.google.com/webstore/devconsole)创建项目、上传、填写商店与隐私信息并提交审核。查看[官方发布流程](https://developer.chrome.com/docs/webstore/publish)和[图片规范](https://developer.chrome.com/docs/webstore/images)。
