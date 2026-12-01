# 墨卡 (InkCard) - 网页划词文字海报 Chrome 扩展

WXT 0.21 + React 19 + TypeScript + Tailwind CSS v4 + Canvas 2D + Chrome MV3

<directory>
entrypoints/ - 浏览器扩展入口层（background 服务与 OFF 徽标同步、可开关 PopClip 划词内容脚本、总开关 popup、Markdown 工作室）
src/core/ - 海报领域类型、Markdown 解析器、12 款开源字体加载器、防孤字与古籍竖排引擎、20 款主题与 8 款流光背板、Canvas 渲染器
src/lib/ - 跨上下文偏好与草稿存储（含版本迁移）、本地自定义字体 IndexedDB 持久化、剪贴板复制与 PNG 导出工具
src/components/ - 工作室预览舞台、字体选择器、右侧控制面板（含 Markdown 工具栏）及自定义 Toast 组件（ui/ 子目录）
tests/ - Markdown 解析、排版引擎、竖排逻辑与 20 套主题目录 Vitest 单元测试
public/ - 扩展图标等静态构建资产（icon/）
docs/ - Chrome 应用商店送审资料与真实工作室截图
</directory>

<config>
README.md - 双语产品介绍、安装与反馈入口
PRIVACY.md - 双语隐私政策与扩展数据说明
wxt.config.ts - WXT 构建配置、MV3 权限、快捷键及页内工作室入口
package.json - 项目依赖与 dev / build / zip / typecheck / test 脚本定义
tsconfig.json - 严格模式 TypeScript 编译配置，继承 .wxt/tsconfig.json
vitest.config.ts - Node 环境下的纯逻辑单元测试配置
</config>
