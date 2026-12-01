# Yizhen的每天穿搭 v2.0.1 — 修复验证

验证日期：2026-12-01

## 根因

v2.0.0 的入口使用：

```html
<script type="module" src="./app.js"></script>
```

Edge/Chrome 通过 `file://` 直接打开 `index.html` 时，会阻止本地 ES Module 的跨文件加载。`app.js` 及其 `vision.js` 依赖没有执行，所以页面能显示，但事件监听器没有绑定，表现为所有按钮都无法点击。

## 修复

- 新增 `app.bundle.js`，把 `vision.js` 与 `app.js` 构建成不依赖本地 Module 加载的经典脚本。
- `index.html` 改为加载 `app.bundle.js`。
- Service Worker 缓存版本升级为 `yizhen-app-v2.0.1` 并缓存新 bundle。
- `file://` 模式不再尝试注册 Service Worker，并显示本地模式提示。
- 保留 `app.js` 和 `vision.js` 作为可维护源码；GitHub Pages 与本地文件运行同一套应用逻辑。

## 自动化验证结果

使用 Microsoft Edge 158 无头模式验证：

- 原 v2.0.0 复现：点击“收录 / 衣橱 / 记录 / 设置”后仍停留在首页。
- 修复版直接打开 `file://.../index.html`：五个底部导航全部正确切换。
- 修复版本地 HTTP：五个底部导航全部正确切换。
- “输入城市”按钮可打开对话框；使用确定性模拟天气响应后，上海天气正确渲染为 18°C、多云、体感 17°C。
- 图片选择、压缩、AI 不可用时的基础识别回退、字段自动预填通过。
- 衣物保存到 IndexedDB、衣橱显示、编辑、取消编辑、删除通过。
- Service Worker 安装和控制页面通过。
- 关闭本地服务器后离线刷新仍能打开应用，按钮仍可导航。
- `app.bundle.js`、`app.js`、`vision.js`、`sw.js` 均通过 JavaScript 语法检查。
- 浏览器测试未出现未处理 JavaScript 异常。

## 模式差异

直接双击 `index.html` 适合检查按钮和本机衣橱功能。Service Worker、PWA 安装，以及浏览器可能限制的定位权限，需要在 `http://localhost` 或 GitHub Pages HTTPS 地址下测试。测试环境禁止访问外部天气 API，因此实际 Open-Meteo 网络请求未在该环境直连；天气按钮与渲染逻辑已用模拟响应验证，天气请求代码未被本次修复改动。
