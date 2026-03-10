## Cursor Cloud specific instructions

This is a static front-end landing page project ("Miami") built on the Mate Academy layout boilerplate. It uses Parcel v2 as the bundler with SCSS support.

### Quick reference

- **Dev server:** `npm start` — starts Parcel on port 8080 with hot reload
- **Lint:** `npm run lint` — runs ESLint, Stylelint, and linthtml via `mate-scripts lint`
- **Build:** `npm run build` — production build via `mate-scripts build`
- **Test:** `npm test` — runs lint + `mate-scripts test`; the `test:only` step requires Jest which is not installed for layout-type projects, so lint is the meaningful check

### Caveats

- Node.js 20.x is required (per CI config). The environment uses nvm; run `nvm use 20` if the shell defaults to a different version.
- `npm install` runs a `postinstall` hook (`npm run update` → `mate-scripts update`) that may update `@mate-academy/scripts`, copy config files, and install git hooks. This is expected and idempotent.
- The dev server binds to port **8080** (not the Parcel default of 1234).
