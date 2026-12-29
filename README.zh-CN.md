# CookPilot 做饭导航

选好菜、锅具和开饭时间，手机告诉你现在该做什么。排骨还得再炖 8 分钟？用掉 3 分钟空余，晚饭从 18:30 调整到 **18:35**，米饭和已经切好的菜都不用重做。

[English](README.md) · [20 秒演示](docs/cookpilot.mp4) · [算法说明](docs/scheduling.md) · [参与贡献](CONTRIBUTING.md)

<img src="docs/screenshots/menu.png" width="215" alt="选择菜单"> <img src="docs/screenshots/plan.png" width="215" alt="查看做饭计划"> <img src="docs/screenshots/delay.png" width="215" alt="延时后计划变化">

## 本地体验

建议使用 Node.js 22.20 和 npm。第一次安装依赖需要联网。

```sh
npm ci
npm run dev
```

打开终端显示的本地地址。点「体验演示 → 开始模拟烹饪 → 跳到排骨延时 → 再炖 8 分钟」。演示与真实烹饪分别保存。演示可以调速，点「快进」移到下一事件，到点仍需自己确认。

## 用它做一顿饭

1. 从九道菜里挑选。用餐人数支持 1～4 人，按一位厨师安排。大份快炒分两批，炖菜请自己核对锅具容量。
2. 手机点「查看菜单」，调整锅、灶眼和独立电饭煲。指定时间已过时按明天处理，也可选「改为现在开始」。
3. 生成计划后查看备料、操作和设备占用。时长包含切配和换锅清理。时间不足时可返回换菜。
4. 按真实进度点击开始和完成。炖煮与煮饭会在前一步确认后开始计时。晚了可以延长，误操作可撤销上一步。
5. 最近菜单可复用。设置里可以清空烹饪数据。清空浏览器数据或系统清理站点也可能丢失进度。

## 测试和生产预览

```sh
npm run demo:schedule
npm run demo:delay
npm test
npx playwright install chromium webkit
npm run verify
npm run preview
```

`npm run verify` 依次检查代码、单元测试、类型、生产构建和浏览器流程。也可只运行 `npm run build` 后预览。PWA 缓存在生产构建启用，首次联网后在设置中看到「离线资源已准备好」即可断网重新打开。需要 HTTPS 或 localhost。

## 使用边界

- 应用不需要账号或密钥，菜单和记录仅缓存在本浏览器。静态托管方可能留存请求日志。
- 用时和份量为估计，菜谱尚未经过真实厨房校准。请核对熟度、保存条件和设备安全。
- 锁屏、后台休眠和省电模式可能影响常亮、提醒和振动。重要检查请同时设置系统闹钟。暂停提醒不会停止加热。
- 排程使用有限候选方案，无法保证全局最短。切换设备需重新配置。

[架构](docs/architecture.md) · [排程](docs/scheduling.md) · [发布和试用](docs/release.md) · [代码许可](LICENSE) · [内容许可](CONTENT_LICENSE.md) · [第三方声明](THIRD_PARTY.md)
