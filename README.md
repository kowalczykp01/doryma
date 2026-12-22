# DoRyma

**Live: https://doryma.pl**

[![CI/CD](https://github.com/kowalczykp01/doryma/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/kowalczykp01/doryma/actions/workflows/ci.yml)

Multi-syllable rhyme highlighting for Polish rap lyrics. Type or paste lyrics verse by verse and DoRyma colors the syllables that rhyme by their vowels: the same vowel pattern gets the same color across the whole text. Rhymes are searched within quatrains (four verses) and across their borders.

- Runs entirely in the browser; the lyrics never leave the device.
- PWA: can be installed on a phone and used offline.
- Pronunciation of foreign words goes in asterisks: `power point *pałer pojnt*`. Numbers are read aloud automatically (`300` = "trzysta").
- Warns when the text does not look Polish and points out words that may need a pronunciation.
- The landing page (`/`) explains how the app works; the app itself lives at `/#/app`.

The user interface and the project documentation in `docs/` are in Polish.

## Where it runs

| What | Address |
| --- | --- |
| Production (`main`) | https://doryma.pl (`www.doryma.pl` redirects here) |
| Privacy page | https://doryma.pl, footer link „Prywatność” |
| Contact | kontakt@doryma.pl |
| UAT (`uat`) | local only, see [Branches and deployment](#branches-and-deployment) |

Hosting: Cloudflare Workers with static assets (ADR 0007). Visit statistics: Cloudflare Web Analytics, loaded only on `doryma.pl`, no cookies (spec 006, ADR 0009). The domain is registered at Hostido; DNS, e-mail forwarding and the `www` redirect are set up in Cloudflare.

## Getting started

Requires Node.js 22 (see `.nvmrc`).

```bash
npm ci
npm run dev
```

The app runs at http://localhost:5173.

| Command | Description |
| --- | --- |
| `npm test` | tests (Vitest) |
| `npm run typecheck` | type check |
| `npm run build` | production build to `dist/` |
| `npm run preview` | preview the build |

## Branches and deployment

Cloudflare Workers with static assets (config in `wrangler.jsonc`), deployed by GitHub Actions (`.github/workflows/ci.yml`, ADR 0008).

| Branch | Where it runs |
| --- | --- |
| `main` | production, https://doryma.pl (GitHub environment `production`) |
| `uat` | locally only, never deployed |
| `feature/…`, `hotfix/…` | locally |

1. Create `feature/…` (or `hotfix/…`) **from `main`**.
2. Open a PR into `uat`. CI runs type check, tests and build. Merge with a **merge commit** (no squash or rebase).
3. Run UAT locally and check the change:

   ```bash
   git switch uat && git pull --ff-only && npm ci && npm run build && npm run preview
   ```

   Add `-- --host` to open it from a phone on the same network (no service worker over plain `http`, so no PWA install or offline mode there).
4. Open a PR from the same branch (or from `uat`) into `main`. The `promotion-guard` check passes only if every commit of the PR is already on `uat` and `uat` passes CI; if CI on `uat` was still running, re-run the job. Merge with a merge commit; the production deploy waits for the owner's approval.

CI needs the `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` secrets in the `production` GitHub environment.

## Documentation (Polish)

- [Rhyme specification](docs/rhyme-spec.md)
- [Product vision](docs/vision.md)
- [Architecture](docs/architecture.md)
- [User interface](docs/ui.md)
- [Architecture decision records](docs/adr/)
- [Feature specifications](docs/specs/)
