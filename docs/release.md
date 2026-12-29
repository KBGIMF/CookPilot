# v0.5 发布候选检查

项目仓库为 [KBGIMF/CookPilot](https://github.com/KBGIMF/CookPilot)。GitHub Pages 项目站点使用 `/CookPilot/` 作为资源前缀。公开演示前复核许可和图片来源。

中文简介：选好菜单和开饭时间，CookPilot 帮你安排每一步，做慢了也能实时调整。

English About: Pick your dishes and dinner time. CookPilot schedules every step and adapts when cooking takes longer.

## 正式发布前

- 在干净环境用 Node 22 安装依赖和两个 Playwright 浏览器，运行 `npm run verify`。检查 [演示](cookpilot.mp4)、[GIF](cookpilot.gif) 和双语文档。
- 在实体 iPhone、Android 上试用。测试锁屏、后台、刷新、来电、断网和权限拒绝。对实际灶具和电饭煲记录耗时。关键操作需要人工确认。
- 仓库的 CI 用于推送和拉取请求。Pages 工作流仅手动触发。获得发布授权后再推送，在仓库 Pages 中选择 GitHub Actions，按项目站点方式部署。自定义域名需调整 BASE_PATH。
- 发布后验证应用子路径、页面刷新、演示和离线重开。确认链接可用后，再把实际演示地址写进双语 README。GitHub Pages 会记录访问 IP，见[官方说明](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)。

## 第二顿饭验证

邀请 10～15 位做饭用户，自愿记录第一餐是否完成、最难理解的一步、预计和实际开饭时间。七天后询问是否自行再次使用。用完成第二顿真实饭的人数除以首餐试用人数，另列失访数。演示不计入复用。先以 40% 为探索目标，样本有限时结合访谈判断。应用默认不上传任何行为数据。
