# CookPilot

**One cook. One wok. Four dishes.** Pick a dinner time and get a cooking plan that changes as you cook.

[简体中文](README.zh-CN.md) · [20-second video](docs/cookpilot.mp4) · [Scheduler](docs/scheduling.md) · [Contribute](CONTRIBUTING.md)

<img src="docs/cookpilot.gif" width="280" alt="CookPilot reschedules dinner after the ribs need eight more minutes">

The ribs need eight more minutes. Three minutes of slack absorb part of the delay. Tomato eggs now start at 18:24 and greens at 18:31. Dinner moves from 18:30 to **18:35**. Rice stays warm and completed prep stays done.

## Try it locally

Use Node.js 22.20 or a compatible newer LTS and npm.

```sh
npm ci
npm run dev
```

Open the URL printed by Vite. The interface is currently in Simplified Chinese. Select **体验演示** (demo), **开始模拟烹饪** (start), **跳到排骨延时** (jump to ribs), then **再炖 8 分钟** (simmer eight more minutes). This runs on a separate clock without changing your real meal.

## What works

- Select from nine Chinese home recipes, scale quantities for 1–4 people and check off ingredients.
- Schedule for one cook with up to three wok/burner pairs and an independent rice cooker. Browse actions or equipment occupancy.
- Confirm steps, extend a timer, undo, interrupt and resume. A timer expiring never confirms doneness.
- Keep menus and progress on this device. No sign-in, API keys, analytics or backend. The host may still log web requests.
- Build a static PWA. After a successful first online load and cache installation, reopen offline. Use HTTPS or localhost.

## Develop

```sh
npm run demo:schedule
npm run demo:delay
npm test
npx playwright install chromium webkit
npm run verify
npm run preview
```

Use `npm run build` to produce `dist/`. The manual Pages workflow targets a project subdirectory. See the [release checklist](docs/release.md) and [architecture](docs/architecture.md).

## Limits and safety

Recipe times are estimates pending kitchen trials. The scheduler uses a bounded heuristic. Check food safety, heat and actual equipment capacity yourself. Timers may be throttled in the background. Keep a separate alarm for important checks. Pausing prompts does not turn off a stove. Clearing browser data removes local progress.

[MIT software license](LICENSE) · [CC BY 4.0 recipe and media notes](CONTENT_LICENSE.md) · [Third-party notices](THIRD_PARTY.md)
