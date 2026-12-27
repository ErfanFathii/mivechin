# Mivechin · Version 2

[Open the demo](https://erfanfathii.github.io/mivechin/) · [Try the planner](https://erfanfathii.github.io/mivechin/planner/) · [Read the build prompts](https://erfanfathii.github.io/mivechin/guide/) · [View merged pull requests](https://github.com/ErfanFathii/mivechin/pulls?q=is%3Apr+is%3Amerged)

A Persian fruit shop that helps households decide what to buy, when to use it and which recipe fits what they already have. This is an undergraduate course project.

[![Mivechin homepage with the planner, calendar and kitchen](docs/homepage.png)](https://erfanfathii.github.io/mivechin/)

## Try the classroom demo

Compare the two baskets for three people over five days. Open the daily schedule to see where the extra portions go. Then try the [smoothie recipe](https://erfanfathii.github.io/mivechin/recipe/pink/), buy its two fruit ingredients and mark one pack as used in the calendar. Revisit the recipe to see what changed.

The public demo starts with a fictional shopper and two editable sample addresses. Use a nickname and fictional addresses. Profile edits, addresses, orders, favorites, baskets and consumption stay in that browser. Account security lets you hide display details and reset demo data. The local version includes registration, password changes, recovery and SQLite storage. Both versions simulate purchases.

The first three pull requests import the approved prototype. Each of the nine numbered commits includes an AI-assisted reconstruction of its build prompt. The subsequent pull requests adapt the site to GitHub Pages and automate deployment.

## Run locally

Use Node.js 24. No package installation, API key or separate database service is needed. Extract the entire folder first.

- On Windows, double-click **Start Mivechin.cmd**.
- From a terminal in this folder, run `node server.js` and open [the shop](http://127.0.0.1:3220/). Keep the terminal open. Press Ctrl+C to stop.
- Run `node --test` for the automated checks. The tests use isolated in-memory databases.
- Run `node demo/build.js` to generate the public version in `_site`. GitHub Actions runs tests on pull requests and publishes successful builds from main at the `/mivechin/` project path.
- Start with a fictional account or explore as a guest. There is no preconfigured administrator or shared login.

## Review materials

- [Four-minute presentation and code walkthrough](docs/DEMO.md)
- [Copyable build prompts](docs/Build%20Guide.html) can be opened directly in a browser. The [Markdown version](docs/BUILD-PROMPTS.md) is easy to review in a code editor.
- [Image-generation prompts and asset credits](docs/IMAGE-PROMPTS.md)

## Pages and code

| Where to look | What to explain |
| --- | --- |
| `server.js`, `app.js` | Listen on loopback, load SQLite, handle HTTP requests, serve files from public and dispatch JSON actions. |
| `pages/routes.js`, `pages/layout.js` | Resolve each URL to a separate HTML document, share navigation and protect private pages. |
| `pages/market.js`, `public/js/catalog.js` | Home, market, 16 fruit pages, search, discount and delivery pricing. |
| `accounts.js`, `pages/account.js` | Registration, login, recovery, dashboard, profile, addresses, favorites, baskets and receipts. |
| `public/js/client.js`, `public/js/checkout.js`, `orders.js` | Guest and customer carts, checkout, server totals, transactions, cancellation and reordering. |
| `public/js/optimizer.js`, `public/js/planner.js` | Search combinations, rank them and compare the lowest-cost qualifying plan with the preferred option. |
| `pages/schedule.js` | Preview daily servings before purchase, starting with the shortest quality window. |
| `pages/tools.js`, `public/js/recipes.js` | Planner markup, calendar, remaining packs, recipe matching and shopping quantities. |
| `public/js/main.js`, `public/css/` | Shared actions, form submissions, responsive layout and right-to-left styling. |
| `schema.sql`, `tests/` | Seven related tables, local server tests and browser demo checks. |

## From a click to a receipt

The server answers ordinary links with full HTML. Market filters, serving counts and planning preferences live in the URL. The browser handles interactive controls and sends changes as JSON to the local server. A session cookie identifies the account. The server verifies ownership, recalculates product totals and records an order and all its lines in one transaction.

SQLite stores users, sessions, addresses, favorites, named baskets, orders and order items in `data/shop.sqlite`, created on first run. A saved basket stores a set of fruit IDs and uses today's prices. The order receipt keeps a snapshot of the purchase. Each order line has a used count. The calendar and recipes both derive remaining quantities from those lines.

The cart stays in local browser storage, separately for the guest and each user ID. Signing in merges the guest cart once. Carts do not synchronize across browsers. A copied planner link carries the settings and result index. A link pointing to 127.0.0.1 works on a machine running this project.

## Scope and credits

The data set, prices, regions, serving sizes and quality windows are classroom examples. Delivery is simulated for the next day. Stock becomes available in the demonstration immediately after checkout. The calendar gives estimated quality dates. It cannot determine food safety. Payments, delivery, SMS and phone verification are simulated or omitted. Recovery uses a code generated ahead of time in account settings. Use fictional details only.

The local development copy uses the owner's IRANYekanX font. The portable copy looks for installed IRANYekanX FaNum faces and falls back to the included Vazirmatn. It excludes the private webfont and local customer database.

AI assisted with the design, source code, testing, illustrations and documentation. The website itself runs deterministic JavaScript and SQLite locally. The staged prompts document a proposed way to rebuild the prototype. They were prepared after prototyping. Keep any required original chat record separate.
