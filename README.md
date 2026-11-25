# Yizhen 的每天穿搭 PWA

这是可安装版 PWA，保留原有衣橱拍照、天气/温度推荐、评分学习、历史记录和完整备份功能。

## 文件

- `index.html`：应用界面与全部业务逻辑
- `manifest.webmanifest`：PWA 名称、显示模式与图标配置
- `sw.js`：应用外壳离线缓存
- `icons/`：iPhone、标准 PWA 和 maskable 图标

## 部署要求

必须将整个文件夹原样部署到支持 **HTTPS** 的静态网站，且这些文件保持相对路径不变。直接打开本地 `index.html`、OneDrive 文件预览页或 ZIP 压缩包不能注册 Service Worker，也不能完成 PWA 安装。

可使用任何静态托管服务。服务器应正常提供以下 MIME 类型：

- `.webmanifest` → `application/manifest+json` 或 `application/json`
- `.js` → `text/javascript` 或 `application/javascript`
- `.png` → `image/png`

本机开发时，`http://localhost` 也可注册 Service Worker。

## iPhone 安装

1. 用 iPhone 的 Safari 打开部署后的 HTTPS 地址。
2. 点 Safari 底部“分享”按钮（方框上箭头）。
3. 下滑，选择“添加到主屏幕”。
4. 点右上角“添加”。
5. 之后从主屏幕图标启动，应用会以独立窗口运行。

## 从旧版迁移数据

1. 在旧版单文件 App 中点“备份”并导出 JSON。
2. 在新 PWA 中点“备份”→“导入备份”。
3. 确认衣服照片、评分和天气设置恢复后，再继续使用。

## 离线范围

- 可离线：应用界面、已收录衣橱、衣服照片、历史评分、基于最近天气的推荐。
- 需要联网：更新实时天气、城市搜索和首次加载安装。

## iPhone 数据注意事项

衣服照片保存在浏览器的 IndexedDB 中。不要依赖它作为唯一副本；定期使用“备份”导出 JSON，并在“文件”App、iCloud Drive 或其他安全位置保存。删除主屏幕 Web App、清理 Safari 网站数据或系统存储回收都可能导致本地数据丢失。
