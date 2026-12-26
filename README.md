# This Digital Planner Life — 2027 Life Planner

A private, mobile-ready planner. Budget and planner entries are stored in this browser on this device. The app has no login, cloud database, Firebase, Supabase, or third-party data API. The service worker downloads only this app's static files so the planner can open offline after its first load.

## Build and check

Requires Node.js 20 or newer. No `npm install` step is needed.

```sh
npm run build:demo
npm run build:buyer
npm run build:online
npm run test:builds
```

Builds are written to `dist/demo`, `dist/buyer`, and `dist/online`. The Online build is a static mobile-ready website; it does not add accounts or remote data storage. All three builds save planner data locally in the browser.

## Preview a build

```sh
npm run preview:buyer
```

Open `http://localhost:8102`. Use `npm run preview:demo` on port 8101 or `npm run preview:online` on port 8103. Install prompts and service workers require localhost or HTTPS. See [DEPLOYMENT.md](DEPLOYMENT.md) for edition details, installation instructions, backups, and static Vercel deployment.
