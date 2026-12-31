# Cuwan site

The public product site for Cuwan: the home page, download, docs, pricing, a risk page, privacy and terms, in English
(`/en`) and Indonesian (`/id`), live at [cuwan.efolusi.com](https://cuwan.efolusi.com).
It is a Next.js site built with OpenNext and served by the Cloudflare Worker `cuwan` (`wrangler.jsonc`).

The pages show the open-source command line [`cuwan`](https://github.com/sgnd/cuwan) as released
(`RELEASE_VERSION` in `src/lib/copy.ts`): how a grid places its orders, who approves a live start, where the keys stay,
the guards, the exchanges and computers it runs on, the install lines and the files of the release, the docs of each
part and the free plan. A part not built yet (the free web and phone apps, the paid hosted bots and sync, Windows, Hyperliquid mainnet and the
exchanges after Binance) carries a "Coming soon" label, and a test checks that it is named only beside that label.
The risk page describes the command line at the commit it was written from, and the home page says next to its
first action that trading can lose all the money put in.

The isometric pictures are drawn by `src/art/scenes.js` while the pages are prerendered, from the parts of the
released command line, in the colours of `src/app/globals.css`. `src/art/scenes.test.ts` holds the rules of their
links and labels: on the ground, centre to centre, along the axes, under every part, never across a label, and
labels of 11 px and more on a phone.

The text lives in one typed file, `src/lib/copy.ts`. A test keeps every command and flag in the text in line with the
command line's own command list. The site holds no keys, runs no bots and has no sign-in.

The theme is light or dark. `public/theme.js` sets it before the page paints, from Meridian's theme contract: the
choice made with the theme button in the header (`efolusi-theme` in this browser, then the `efolusi_theme` cookie
that every Efolusi site shares), else the device's theme. Without JavaScript the device's theme decides.

The header is Meridian's `SiteHeader` (`src/components/SiteChrome.tsx`): the brand, four links, and the header tools
given as data (`tools`: the language button, the theme button, GitHub and the one Download button), folding into the
phone menu at 872 px and below (`fold={872}` with `site-header-folds/872.css`). It also draws the skip link.

Colours, type, spacing and corners come from the Meridian design system (`@efolusi/meridian`, pinned to an exact
version in `package.json`). `src/app/globals.css` imports its tokens and base layer (`base.css`, which also draws the
one focus ring of every control; the site draws no ring of its own and only sets `--focus-ring-color`) and reads the tokens by name; Cuwan's green is mixed from `--success-600`, as Meridian has no green ramp,
and the pictures take Meridian's `--illustration-*` tokens. Icons are Meridian's, drawn on the server
(`src/components/Icon.tsx`); the three Meridian does not have are drawn there on its grid. The table of the two plans
on the pricing page is Meridian's `FeatureMatrix`: a phone shows one plan at a time, also without JavaScript. The
reset of margin and padding sits in the `base` layer, under Meridian's, so its components keep their spacing. The copy
buttons and the pause buttons of the moving pictures are small client components
(`src/components/client`) that show only once JavaScript runs. A test fails when a token it reads is not in the installed version, and another when
the browser bar colour in `src/lib/metadata.ts` no longer matches the page colour.

Each language is its own root layout (`src/app/en`, `src/app/id`), so every page is prerendered with the right `<html lang>`.
The language switch in the header goes to the same page in the other language (`/en/risk` to `/id/risk`).
The root `/` is only the picker: the middleware sends it with a `307` and `Cache-Control: private, no-store` to the
language that Meridian's `chooseLanguage` (`@efolusi/meridian/lang`) picks: the `lang` cookie, then the browser's
`Accept-Language`, then the Cloudflare country, then English. So an English browser in Indonesia lands on `/en`.
An old address without a prefix (`/docs`, `/pricing` and the other pages) answers a permanent `308` to the same page
under `/en`, the same for everyone. Pages under `/en` and `/id` never redirect and never set a cookie: once a page has
loaded, its script stores the language in the `lang` cookie (`languageCookie`, one year), so the root finds the
reader's choice next time. Every page names `/` as its `x-default` alternate.

## Search and AI readers

Every page has its own title and description, a canonical address, both languages as alternates and a place in
`/sitemap.xml`. Each page carries JSON-LD in its served HTML (`src/lib/json-ld.ts`), in the shape every Efolusi site
shares: the home page names the website (published by PT Efolusi Dunia Teknologi) and the command line (made, held and
published by Sugeng Agung Suganda), with its version, systems, free price, licence and the questions the page shows;
every other page has a breadcrumb, and the docs page a TechArticle. `/llms.txt` (`src/lib/llms.ts`) says what Cuwan is
and lists every page with its description; `/llms-full.txt` (`src/lib/llms-full.ts`) holds the full text of every page in
both languages as Markdown, built from the data the pages render (copy, compare and legal). `/.well-known/agent-skills/index.json`
(`src/lib/agent-skills.ts`) names the agent skill the site serves at `/.well-known/agent-skills/cuwan/SKILL.md`, a copy
of `skills/cuwan/SKILL.md` at tag `v<RELEASE_VERSION>` (`src/lib/skill-md.ts`), with its digest; a test holds the copy to
the command line's file. The llms files are built from the text the pages show, and tests keep them in line.

The tab icons (`src/app/favicon.ico`, `icon.svg`, `apple-icon.png`) and the icons of `/manifest.webmanifest`
(`public/icon-192.png`, `icon-512.png`, `icon-maskable-512.png`) are copied byte for byte from
`brand/logos/favicons/cuwan` in efolusi/efolusi; a test pins each file's SHA-256.

## Develop

Node 26.13.1 and pnpm 11.24.0 (`npm install -g pnpm@11.24.0`).

```bash
pnpm install
pnpm dev        # http://localhost:3200
pnpm test
pnpm preview    # OpenNext + wrangler, the way Cloudflare runs it
```

`pnpm test` also reads the Go source of the command line when `CUWAN_CLI_DIR` names a checkout of it.
CI checks out `sgnd/cuwan` at the commit the risk page names (`CHECKED_COMMIT` in `src/lib/copy.ts`) and sets that variable.
To check the page against a newer command line, change `CHECKED_COMMIT` and the `ref` of that step in `.github/workflows/ci.yml` together: a test fails when they differ.

## Look and accessibility

CI serves the build and runs `scripts/check-look.mjs` in a pinned headless Chrome: the measured look rules, a keyboard
walk of the header, and axe-core on every page under `/en` and `/id`, light and dark, at 390 and 1280 px. A violation
of impact `serious` or `critical` under WCAG 2.0, 2.1 or 2.2 A and AA fails the job; `moderate` and `minor` ones are
printed (`scripts/axe-check.mjs`). An automatic check finds only part of the problems, so the keyboard and screen reader
walks by hand still apply.

## Security headers and health

Every response carries the headers in `src/lib/security-headers.ts`, the static files (`public/_headers`) and the
redirects (`worker.ts`) too: a Content-Security-Policy, HSTS, `nosniff`,
a referrer policy, a permissions policy, frame protection and a cross-origin opener policy.
The policy allows only what the pages load: their own scripts, styles, fonts and favicon, and, because every page is
prerendered and cannot carry a nonce, the inline data scripts Next writes into it. A page that needs more fails
`src/csp.test.ts`; change the policy and its test together.

`pnpm run check:build` reads a build, not the source: after `pnpm run build` it checks the `.next` output, and after
`opennextjs-cloudflare build` it checks the Worker bundle with `CUWAN_BUILD_DIR=.open-next pnpm run check:build`.
CI runs it on both. It fails when the headers did not reach the routes manifest, when a page needs something the policy
forbids, when a route other than `/healthz` is rendered on demand, or when `/en` or `/id` loads more than 115 kB of
script first (gzipped, the First Load JS that `next build` prints).

`GET /healthz` answers `{"ok":true,"release":"<commit>"}` and is never cached. The commit is `GITHUB_SHA`, inlined at
build time (`dev` for a build outside CI). After a deploy, compare it with the commit of the tag.

## Deploy

The version of the site is its tag; `package.json` names none. `.github/workflows/deploy.yml` deploys from a `v*` tag on `main`, with the `CLOUDFLARE_API_TOKEN` secret and the
`CLOUDFLARE_ACCOUNT_ID` variable of the `production` environment. Every change reaches `main` through a pull request.

A deploy never goes backwards. Before it deploys, the workflow reads the commit live now from `/healthz` and runs
`scripts/check-deploy.sh` (a copy of the 2ndBrain kit's tool, pinned by its hash in `src/deploy-workflow.test.ts`),
which refuses a tag older than that commit. An answer it cannot read stops the deploy. Only a run started by hand
may name the live commit itself (`live_commit`, `none` before a first deploy) or put an older release live on
purpose (`rollback`).

Pages (HTML and the RSC payload), `/llms.txt`, `/llms-full.txt`, `/.well-known/agent-skills/index.json`, `/.well-known/agent-skills/cuwan/SKILL.md`, `/sitemap.xml`, `/robots.txt`, `/manifest.webmanifest` and the share pictures under `/og/` leave the Worker with `public, max-age=0, must-revalidate` (`worker.ts`,
`src/lib/page-cache.ts`); every other answer of the Worker is left as it is. The files under `/_next/static`, whose names
carry a hash or the build id, never reach the Worker: `public/_headers` gives them `public, max-age=31536000, immutable`.
The other files of `public/` keep their names and are asked for again. Every page names its commit in
`<meta name="release">`. After a deploy, `scripts/check-live-pages.mjs` reads `/healthz`, every page those four files and a `/_next/static` file for about
3 minutes and fails when one is still of an older build, lacks the cache rule, or came from a Cloudflare cache.

## Security

Report a security problem privately: [SECURITY.md](SECURITY.md).

## License

The site is under the Efolusi Reference License in `LICENSE`.

The files `src/lib/legal-base-en.js`, `src/lib/legal-base-id.js`, `src/lib/legal-compose.js` and
`src/lib/legal-inline.js` are copied from efolusi/efolusi and stay under the Efolusi Reference License of that
repository. They may stay, unchanged, in this repository and its forks, and may not be used for another product, site
or service.

A change to these four files is made in efolusi/efolusi and copied here at a new commit; do not edit or reformat them
here.
