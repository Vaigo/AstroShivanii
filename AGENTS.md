<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## Pages whose data is fetched at build time (nightly rebuild)

The site is a static export, rebuilt by `.github/workflows/deploy.yml` on every push **and every night at 00:05 IST**. Several pages
bake data fetched from the GrahaAPI into their HTML so crawlers and no-JS visitors see real answers:

- `/rahu-kaal/[city]`, `/choghadiya/[city]`, `/rashifal/[rashi]` and the three index pages — `lib/baked.ts` (answers + checks), widgets in
  `components/*Live.tsx` (shape/wording in `lib/daily-data.ts`, India-date helpers in `lib/hi-date.ts`, hooks in `lib/useToday.ts`)
- `/muhurta/[slug]` (`lib/muhurta-pages.ts`), `/festivals/[slug]` and `/festivals-<year>` (`lib/festival-pages.ts`, words in `lib/festivals.ts`)
- `/vrat/[slug]` (`lib/vrat-pages.ts`), `/grahan-2027`, `/gochar-2027` with its `shani` and `guru` pages (`lib/gochar.ts`), `/llms.txt`
  (`app/llms.txt/route.ts`, written from the pages' own data). Tithis, sunrise, moonrise and puja hours of a year: `lib/sky-year.ts`

Rules that keep a bad build from shipping wrong or empty pages:

- **Every build-time API call goes through `buildPost` / `bakeOr` in `lib/build-api.ts`** (timeout, retries, circuit breaker, refuses
  test-mode sample answers, unique request id so Next's fetch cache can never replay an old answer). Never `fetch` the API directly in a page.
- **An answer many pages read** (a year's festivals, its sky, a muhurta list) goes through `shared()` in the same file: one worker asks,
  the others read its file. Without it the build asked hundreds of times over and the API timed out (265 s, now about 37 s).
- **Six calls at a time over the whole build** (`MAX_CONCURRENT`, places shared by all workers as files). The API calculates one thing
  after another: more at once only makes each wait past its timeout, and the repeats then queue behind the first attempts. On
  2026-12-29 that published the site without its muhurta dates. Never raise it to make a build faster; make the calls lighter.
- **`BAKE_STRICT=1`** (every run, pushes too since 2026-12-29) turns any failed fetch into a failed build, so the complete pages that are
  live stay there. An urgent fix while the API is down: run the workflow by hand with "strict" unticked.
- **A local build against a local API proves nothing about time:** this computer answers many times faster than the live server.
  Before pushing new build-time calls, build once against `https://api.grahaapi.com`.
- **`scripts/verify-baked.mjs`** runs after the build (CI step) and checks every page above; add a new baked page family there.
  Rehearse failures with `scripts/stub-api.mjs` (hang / 502 / test-mode) — see the header of that file.
- A baked widget compares the baked day with India's date after hydration (`useIstTodayIso`): same day keeps the baked answer, a later
  day re-slices the baked window or fetches live. Its first client render must equal the static HTML (no `Date`/`Intl` in render, use the
  hooks), and widgets are keyed by slug (`key={c.slug}`) so client navigation never carries one city's fetched data to the next.
- A **new daily page** must be registered in three hardcoded places: the families in `scripts/verify-baked.mjs`, `DAILY_SECTIONS` in
  `scripts/indexnow-ping.mjs` (what the nightly IndexNow ping submits) and `DATA_ROUTES` in `app/sitemap.ts` (which hubs carry a `lastmod`).
- Rashifal shows the five areas of life separately, each with its own stars and good/bad word (`starLabelHi/En` in `lib/daily-data.ts`).
  There is deliberately no combined "overall" star, sentence or weekly average.
- The nightly cron is switched off by GitHub after 60 days without repository activity (public repo): re-enable it under Actions.

## Pages of a year (festivals, vrat, grahan, gochar, muhurta)

- **No date is typed by hand.** Every date and hour on these pages comes from the API; the texts say what a festival is, never when.
- **How a year ends:** from the first build of the new year a finished page sends visitors and Google to the same page of the new year
  (`movedTo`: meta refresh + canonical) and leaves the sitemap, menus and lists (`livePages`). Rehearse with `BAKE_DATE_IST=2027-01-02`.
- **Before each October write the next year:** `YEARS` in `lib/festival-pages.ts` and `lib/vrat-pages.ts`, `YEAR_LINKS` in
  `lib/year-links.ts`, the new year's folders beside `app/grahan-2027` and `app/gochar-2027`, the muhurta pages of the year in
  `lib/muhurta-pages.ts`, and the year in the titles of the tools sade-sati, personal-year and varshphal-yearly.
- **Titles and descriptions:** `fit(limit, ...choices)` in `lib/seo.ts` takes the first wording that is short enough for a search result.
- **Words people type:** a muhurta page's own `title` in `lib/muhurta-pages.ts` wins over the usual one; the words come from Search Console
  ("जमीन", "प्लॉट", "गाड़ी", "बाइक"; Dec 2026). Its description names the next real dates.
- **"Meri rashi" on `/rashifal-2027/`** (`RashiFinder.tsx`, `lib/moon-sign.ts`, `lib/rashi-card.ts`): the Moon sign from date, time and place, above the
  twelve books, because they are one per Moon sign and not refunded. Without a birth time it reads the day's first and last minute: one sign all day is
  certain, else both signs are shown with the minute between them. Never guess one. The card is drawn in the browser, its name is sent nowhere, and neither
  birth details nor any word of the year's results stand on it. `chartLayout()` in `components/KundliChart.tsx` gives the chart to page and card alike.
- **Tarot:** `/tools/tarot/`, `/tools/tarot/yes-no/` and `/tools/tarot/daily/` are one page (`TarotPage.tsx`, `TarotTool.tsx`, prop `kind`).
  `lib/tarot-majors.ts` is written from the API's own card data: change a meaning there first, never here.
- **Fonts:** only three are preloaded (`app/layout.tsx`). Ten made the first paint of a slow phone 0.4 to 0.8 s later.
- After a change compare the vrat dates with the published almanac (Delhi), and look at a page of each family at 320 to 412 px.
