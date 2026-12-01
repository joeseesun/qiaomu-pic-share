# entrypoints/
> L2 | Parent: ../GEMINI.md

Member list
background.ts: Chrome MV3 后台服务，同步总开关 OFF 徽标、注册右键菜单、快捷键命令与纯文本草稿路由
selection.content.ts: 网页划词工具条与页内工作室容器，只接收当前工作室的关闭消息
popup/index.html: 扩展工具栏弹窗 HTML 宿主页
popup/main.tsx: 弹窗 React 挂载入口
popup/App.tsx: 弹窗交互面板，提供 PopClip 划词总开关、直接输入文字创作入口与当前页选区触发
studio/index.html: 海报工作室 HTML 宿主页
studio/main.tsx: 工作室 React 挂载入口
studio/App.tsx: 海报工作室协调字体、预览及导出；页内入口只加载指定草稿

[PROTOCOL]: Update this header on change, then check GEMINI.md
