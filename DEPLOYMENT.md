# Build and deployment guide

## Local-only editions

| Build | Features | Data storage |
| --- | --- | --- |
| Free Demo | Sample entries and core planner sections, with demo limits and premium sections gated. | This browser and device |
| Buyer Version | All planner features unlocked, no login required. | This browser and device; JSON backup and restore |
| Mobile Web Version | Full planner, packaged as a static website that can be installed from a mobile browser. | This browser and device; no account or remote database |

All three editions are local-only. Planner entries use browser storage. The app has no Supabase, Firebase, authentication, cloud sync, or third-party data API. The Mobile Web Version is called “online” only because its static app files can be hosted at a website; planner entries remain in the user's browser.

The Buyer Version keeps the original local storage key so existing planner entries can still load. Demo and Mobile Web builds use their own edition keys.

## Build and preview

Use Node.js 20 or newer. The build uses Node built-ins; it has no package installation step.

```sh
npm run build:demo
npm run build:buyer
npm run build:online
npm run test:builds
```

Outputs are `dist/demo`, `dist/buyer`, and `dist/online`. The smoke check builds each edition and verifies local-only configuration, JavaScript syntax, shared assets, PWA manifests, cache versions, and icons.

Preview Buyer Version locally:

```sh
npm run preview:buyer
```

Open `http://localhost:8102`. Demo runs on port 8101 and Mobile Web on port 8103. PWA installation and the service worker need localhost or HTTPS; opening files directly still allows local planner use but does not enable the install flow.

## Static Vercel deployments

Create three Vercel projects connected to this repository: `paper-petal-demo`, `paper-petal-buyer`, and `paper-petal-mobile`. Each config builds and serves only static app files:

| Project | Build command | Output folder | Config |
| --- | --- | --- | --- |
| Demo | `npm run build:demo` | `dist/demo` | `vercel.demo.json` |
| Buyer | `npm run build:buyer` | `dist/buyer` | `vercel.buyer.json` |
| Mobile Web | `npm run build:online` | `dist/online` | `vercel.online.json` |

For CLI deployments from the repository root:

```sh
vercel deploy --prod --local-config vercel.demo.json --project <demo-project-id>
vercel deploy --prod --local-config vercel.buyer.json --project <buyer-project-id>
vercel deploy --prod --local-config vercel.online.json --project <mobile-project-id>
```

The configs select build and output settings using Vercel's [`vercel.json` configuration](https://vercel.com/docs/project-configuration/vercel-json) and [`--local-config` CLI option](https://vercel.com/docs/cli/global-options). For Git deployments, set the matching build command and output directory in each Vercel project. Vercel serves the app shell only; planner entries are not uploaded to Vercel.

## Install on phones and computers

Serve a build over HTTPS or localhost. Each build includes a web app manifest, edition-specific service worker cache, 192px and 512px app icons, and an Apple touch icon.

- **Android:** use the install prompt or the browser menu.
- **Windows:** use Chrome or Edge's Install app option.
- **macOS:** use Chrome or Edge's Install app option; Safari users can use Add to Dock.
- **iPhone/iPad:** in Safari, choose Share → Add to Home Screen. The app's Install button also shows these steps.

After the first load, the service worker caches the app shell and icons for offline launch. All planner edits stay in browser storage on that device. Use Settings → Export backup to move or preserve a copy; backups are not synced automatically.
