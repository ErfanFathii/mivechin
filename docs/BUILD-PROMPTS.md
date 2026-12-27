# Mivechin · Technical build prompts

These example conversations were reconstructed with AI after the prototype was built. The questions, replies and follow-ups are illustrative. The original stage commits retain the earlier prompt drafts.

Copy a request, read the answer you get and adapt the follow-up. Each check describes what to verify. The code links open the corresponding implementation in version 2.0.0.

## Start here · Project brief

**Request**

> i have a course project and lets assume we're gonna sell fruits on a persian website. the shopping part is pretty straightforward. what i want to work on is how much i should buy in the first place and what i can actually use from my previous orders.
>
> i'm a ce student and she may ask me to open any part of the code and explain it. before implementing anything, give me the stack you'd choose for this scope and walk me through one request from the browser to the database and back.

**Example reply**

Node.js 24 can serve complete HTML pages and use its built-in SQLite module. For checkout, the browser sends product IDs and quantities. The server identifies the customer, calculates the total and saves the receipt. The browser then opens its URL.

**Follow-up**

> ok. keep it in plain js modules. i want to see where rendering ends and the business logic starts. for instance i should be able to test the basket algorithm without opening chrome or starting the server.

**Check** · Trace one request through the local app.

[app.js](https://github.com/ErfanFathii/mivechin/blob/v2.0.0/app.js) · [orders.js](https://github.com/ErfanFathii/mivechin/blob/v2.0.0/orders.js) · [public/js/optimizer.js](https://github.com/ErfanFathii/mivechin/blob/v2.0.0/public/js/optimizer.js)

## Stage 01 · Architecture and data ownership

**Request**

> what i have in mind is a multi page website. if i open a product in a new tab or refresh the checkout i should still be on that page. do the routing on node and share the layout between pages.
>
> now about the data, tell me which parts you'd put in sqlite, which ones you'd keep in the browser and what you wouldn't store at all. consider the guest cart and the account cart separately.

**Example reply**

The browser keeps a cart for each user ID and a separate guest cart. Sign-in merges the guest cart once. SQLite holds accounts, orders and their items. The calendar can calculate remaining packs from those items whenever it loads.

**Follow-up**

> yeap. one thing though, if i edit my address tomorrow i dont want yesterday's invoice to show the new address. same goes for price. show me how you'd model that in orders and order_items and why a foreign key alone wouldn't be enough.

**Check** · Change an address after checkout. The original delivery details and unit prices should stay on the receipt.

[schema.sql](https://github.com/ErfanFathii/mivechin/blob/v2.0.0/schema.sql) · [public/js/client.js](https://github.com/ErfanFathii/mivechin/blob/v2.0.0/public/js/client.js) · [pages/routes.js](https://github.com/ErfanFathii/mivechin/blob/v2.0.0/pages/routes.js) · [Commit 5cbf60f](https://github.com/ErfanFathii/mivechin/commit/5cbf60fac790da6e76937e8e7f0c03bcbc04a55a)

## Stage 02 · Persian UI and mobile navigation

**Request**

> for the ui lets go with iranyekan locally and vazirmatn as fallback, a dark green background for the main banner and keep the fruit image on the left. the persian title should be actual text on the right so i can change it without editing the photo.
>
> i want the market, planner, calendar and kitchen to be accessible from any page. how would you handle the navigation on a 375px screen without squeezing the desktop header into it?

**Example reply**

The shared layout can use a compact header and a bottom navigation bar on mobile. Product pages can keep the market tab active, and recipe pages can keep the kitchen tab active.

**Follow-up**

> ok go for it. also rtl doesnt mean everything should be reversed. check the phone input, prices and the plus and minus buttons. try it with the longest product name and an item already in the cart. thats where the quantity controls take more space. check keyboard focus too.

**Check** · At 320, 375 and 1440 pixels, check the selected tab, visible focus, cart controls and whether fixed navigation covers the last action.

[pages/layout.js](https://github.com/ErfanFathii/mivechin/blob/v2.0.0/pages/layout.js) · [public/css/layout.css](https://github.com/ErfanFathii/mivechin/blob/v2.0.0/public/css/layout.css) · [public/css/shop.css](https://github.com/ErfanFathii/mivechin/blob/v2.0.0/public/css/shop.css) · [Commit 0454ab7](https://github.com/ErfanFathii/mivechin/commit/0454ab79fc66df667575226005f4eea5bc3b8a2e)

## Stage 03 · Search, filters and product pages

**Request**

> lets say i searched for kiwi, filtered by taste and sorted by price. i open a product and go back. why would i have to apply my filters again?
>
> keep q, taste, category and sort in the query string so i can share that exact result too. do the sorting on the final price after discount. use numbers internally and format them in persian when rendering.

**Example reply**

The market route reads URLSearchParams. It can normalize Arabic and Persian character variants for matching while preserving the original spelling for display. The filtered list can then be sorted by salePrice.

**Follow-up**

> what about the arabic and persian forms of yeh and kaf? and half spaces in fruit names? keep the normalization in one function. also the search term goes back into an input and the results heading. show me where you escape it in both places. normalizing a string for search doesnt make it safe to render.

**Check** · Try alternate spellings and an empty result. Refresh, open a product and go back. Check the original query and the order of the results.

[pages/market.js](https://github.com/ErfanFathii/mivechin/blob/v2.0.0/pages/market.js) · [pages/layout.js](https://github.com/ErfanFathii/mivechin/blob/v2.0.0/pages/layout.js) · [public/js/shared.js](https://github.com/ErfanFathii/mivechin/blob/v2.0.0/public/js/shared.js) · [Commit c235129](https://github.com/ErfanFathii/mivechin/commit/c235129d8e3d733558ad3de42077ef3f4be80816)

## Stage 04 · Accounts and security layers

**Request**

> now about the accounts. use salted scrypt hashes for passwords and keep the sessions on the server. the browser should only get a random session token in an HttpOnly cookie. set SameSite and an expiry too. we're testing on localhost so explain what you'd change if the backend was behind https.
>
> i also need profile, addresses, favorites and password recovery. we dont have an sms service. how can we do recovery locally without storing a readable recovery code?

**Example reply**

On the local server, use a seven-day HttpOnly cookie with SameSite=Strict. For HTTPS, add Secure. Generate a one-time recovery code after checking the current password and store its hash. A reset consumes the code and invalidates earlier sessions.

**Follow-up**

> ok but i saw userId in the request body. why do we need it if we already have a session? lets say i have two tabs open and i login with another account in one of them. what happens if i submit the old checkout form?
>
> also show me the actual sql for editing an address. a parameterized query handles the values, where are we checking that this address belongs to the logged in user?

**Check** · Use two test accounts. The session identifies the user, the submitted ID checks for a stale tab, and the address query must match the owner. Verify that a recovery code works only once.

[accounts.js](https://github.com/ErfanFathii/mivechin/blob/v2.0.0/accounts.js) · [app.js](https://github.com/ErfanFathii/mivechin/blob/v2.0.0/app.js) · [orders.js](https://github.com/ErfanFathii/mivechin/blob/v2.0.0/orders.js) · [tests/shop.test.js](https://github.com/ErfanFathii/mivechin/blob/v2.0.0/tests/shop.test.js) · [Commit 2328867](https://github.com/ErfanFathii/mivechin/commit/23288678ed7d8be5e19dc012a51f3f95cdacd623)

## Stage 05 · Checkout and transaction boundaries

**Request**

> i want the cart total to update instantly but the final amount should be calculated on the server. can we use the same pricing function in both places? send the product ids and quantities, look up the prices again on node and keep everything in integer tomans.
>
> delivery is 45,000 and from 600,000 onwards its free. apply that on the discounted subtotal. what happens if the order is inserted and one of its items fails?

**Example reply**

saveOrder validates the lines, then writes the order and its items inside one SQLite transaction. If an insert fails, it rolls back. The browser clears its cart after the server returns the order ID.

**Follow-up**

> hold on. if we send an invalid quantity and it gets rejected before BEGIN, how does that prove rollback works? separate those two cases in the test plan. also check 599,999 and 600,000 exactly. i want to see what the customer pays on each side of the threshold.

**Check** · For a unit test, use 599,999 and 600,000 as subtotals. The expected totals are 644,999 and 600,000 tomans. To exercise rollback, make the second insert fail after the first succeeds. The existing invalid-line test covers validation before the transaction.

[public/js/catalog.js](https://github.com/ErfanFathii/mivechin/blob/v2.0.0/public/js/catalog.js) · [orders.js](https://github.com/ErfanFathii/mivechin/blob/v2.0.0/orders.js) · [public/js/checkout.js](https://github.com/ErfanFathii/mivechin/blob/v2.0.0/public/js/checkout.js) · [tests/shop.test.js](https://github.com/ErfanFathii/mivechin/blob/v2.0.0/tests/shop.test.js) · [Commit be04f4d](https://github.com/ErfanFathii/mivechin/commit/be04f4d2565d6b65e9c68357d2224667631b0023)

## Stage 06 · Basket search and daily scheduling

**Request**

> lets assume we're 3 people and i have 550 thousand toman for 5 days including delivery. i want two answers. what fits my taste and whats the least i could spend to cover the same 15 portions?
>
> we have 16 products. if we limit it to 5 different fruits and one pack of each, how many combinations are we actually checking? i want to know if a simple recursive search is enough here.

**Example reply**

There are 6,884 nonempty combinations. Starting each recursive call after the last chosen index avoids duplicate permutations. One result ranks affordable baskets by portions, taste and variety. Another tracks the lowest delivered price that covers the target.

**Follow-up**

> ok now look at the free delivery rule. if the current basket is over budget after adding delivery, is it always safe to stop searching that branch? use a hypothetical subtotal of 570 thousand with a 600 thousand budget and then add another 30 thousand.
>
> also keep the minimum full basket cost even if its over budget so i know how much i'm short. and show me the daily allocation. having 15 portions in total doesnt necessarily mean they cover all 5 days.

**Check** · In the hypothetical example, 615,000 drops to 600,000 when delivery becomes free. For the actual default catalog, compare 478,500 for 15 portions with 302,500 for 18. Inspect the extra portions in the schedule.

[public/js/optimizer.js](https://github.com/ErfanFathii/mivechin/blob/v2.0.0/public/js/optimizer.js) · [public/js/planner.js](https://github.com/ErfanFathii/mivechin/blob/v2.0.0/public/js/planner.js) · [pages/schedule.js](https://github.com/ErfanFathii/mivechin/blob/v2.0.0/pages/schedule.js) · [Commit 29f2a15](https://github.com/ErfanFathii/mivechin/commit/29f2a1548ab2033bb243dfac7a31d793b4d03820)

## Stage 07 · Freshness and concurrent updates

**Request**

> for the persian calendar what i want to avoid is updating the same inventory in two places. cant we calculate it from quantity minus used on each order item and skip canceled orders?
>
> also if i bought strawberries twice in different weeks, the kitchen can sum them up but the calendar should know which pack came from which order. how would you keep that distinction?

**Example reply**

The calendar can keep the order ID and product ID for each line. The kitchen can aggregate those same lines by fruit. Suggested use dates come from the simulated delivery date and each fruit’s estimated quality window.

**Follow-up**

> lets say there's one pack left and i have the calendar open in two tabs. if both tabs show one remaining, checking it in js wont be enough. put the remaining quantity condition in the UPDATE itself. check the owner and cancellation status there too. what do we return if zero rows changed?

**Check** · Try consuming the final pack twice, then undo once. The second update should fail. Cancel the order and check both the calendar and the recipe.

[pages/tools.js](https://github.com/ErfanFathii/mivechin/blob/v2.0.0/pages/tools.js) · [orders.js](https://github.com/ErfanFathii/mivechin/blob/v2.0.0/orders.js) · [schema.sql](https://github.com/ErfanFathii/mivechin/blob/v2.0.0/schema.sql) · [Commit 86925fc](https://github.com/ErfanFathii/mivechin/commit/86925fcaeea885eb282e4760a5e84b4348a3b385)

## Stage 08 · Recipe quantities and cart behavior

**Request**

> about the kitchen, i want the recipe quantities in grams but we sell in packs. a smoothie takes 125g of strawberries per person and we sell 500g packs. for 6 people how many should i add if i already have one unopened pack at home?
>
> keep this calculation in a function that takes the recipe, number of people and stock. i should be able to test it with plain objects.

**Example reply**

Six servings need 750 g. Math.ceil(750 / 500) gives two packs. With one at home, one pack is missing. The cart still needs to check whether that pack is already in it.

**Follow-up**

> exactly. now assume i clicked add missing ingredients twice. the second click shouldnt increase the quantity. meanwhile the normal plus button should still work as before. show me where you use Math.max(current, missing) and where you actually add the quantities.
>
> what assumption are we making if half a pack is left at home?

**Check** · With one pack at home and one already in the cart, the cart stays at one. With two in the cart it stays at two. This model tracks whole packs only.

[public/js/recipes.js](https://github.com/ErfanFathii/mivechin/blob/v2.0.0/public/js/recipes.js) · [public/js/client.js](https://github.com/ErfanFathii/mivechin/blob/v2.0.0/public/js/client.js) · [pages/tools.js](https://github.com/ErfanFathii/mivechin/blob/v2.0.0/pages/tools.js) · [Commit df62699](https://github.com/ErfanFathii/mivechin/commit/df626995d505ca9c18525a363ea1c849c7a1e200)

## Stage 09 · Tests and the class demo

**Request**

> run the tests on an in memory sqlite database. for the account tests i want two separate clients with their own cookies. also send an incorrect total with a valid order and see what actually gets saved.
>
> then try the whole flow in chrome from an empty cart. include a refresh on the receipt and go back to the recipe after marking one pack as used. tell me which of these cases are covered by node --test and which ones you checked in the browser.

**Example reply**

The Node suite checks the API, database and calculation functions. One test submits a total of 1 toman for a mango and strawberries and checks that the saved receipt still shows 474,000. Browser checks cover rendered controls, page navigation and localStorage.

**Follow-up**

> i have around 4 minutes to present it. lets use one order throughout the demo. if she asks how the recipe knows i used the strawberries, which function should i open first and how do i trace it back to the sql update? give me the file names and one actual set of numbers i can verify myself.

**Check** · For a two-person smoothie, 144,000 + 148,000 + 45,000 gives 337,000 tomans. Follow consume in orders.js, inventory in pages/tools.js and shoppingList in recipes.js.

[tests/shop.test.js](https://github.com/ErfanFathii/mivechin/blob/v2.0.0/tests/shop.test.js) · [orders.js](https://github.com/ErfanFathii/mivechin/blob/v2.0.0/orders.js) · [pages/tools.js](https://github.com/ErfanFathii/mivechin/blob/v2.0.0/pages/tools.js) · [public/js/recipes.js](https://github.com/ErfanFathii/mivechin/blob/v2.0.0/public/js/recipes.js) · [Commit 21d3149](https://github.com/ErfanFathii/mivechin/commit/21d3149e650ecbc318e3057c0d050334af118461)

## Review · Code review

**Request**

> before we call it done, pick one request and trace it all the way through. lets use saving an address. what does the form send, how does the server identify me and which values end up in the database?
>
> i want to see the lines responsible for input validation, parameterized sql and escaping the address when we display it again. also explain what the content security policy is doing here.

**Example reply**

The form handler sends JSON. The local server resolves the session and checks the current user. The address handler validates fields and binds values to SQL parameters. The page escapes the stored text before rendering. The response also sets a content security policy.

**Follow-up**

> now try a normal address with an apostrophe and an ampersand in it. i want it to look exactly the same when i edit it again. if i see the literal text "&amp;amp;" in the input, where would you check for double escaping?

**Check** · Compare the original text, the database value and the value shown after reopening the form. Escaping belongs at the output boundary.

[public/js/main.js](https://github.com/ErfanFathii/mivechin/blob/v2.0.0/public/js/main.js) · [app.js](https://github.com/ErfanFathii/mivechin/blob/v2.0.0/app.js) · [orders.js](https://github.com/ErfanFathii/mivechin/blob/v2.0.0/orders.js) · [pages/account.js](https://github.com/ErfanFathii/mivechin/blob/v2.0.0/pages/account.js)

## After approval · GitHub and deployment

**Request**

> this version is approved. i want the github work organized in branches and prs. keep the related prompt with each feature commit and make it clear that we're importing the version we already built locally.
>
> one thing about github pages though. our backend is node and sqlite. what exactly is going to run there and how much of the frontend can we reuse without maintaining two separate websites?

**Example reply**

The static build reuses the page templates, catalog and planner. A browser-local store provides one fictional customer and sample addresses. Registration, recovery and private account data stay in the local server version.

**Follow-up**

> ok keep the demo clearly labeled. dont collect any credentials there. run the tests on pull requests and deploy only after a successful build on main. check the generated files for the database and the private font.
>
> also open a recipe directly under /mivechin/ and refresh it. testing just the homepage wont tell us if the nested routes and asset paths work.

**Check** · Open a nested recipe URL in a fresh browser session. Refresh, place a sample order and reset the demo. Confirm the local app still supports full accounts.

[demo/build.js](https://github.com/ErfanFathii/mivechin/blob/v2.0.0/demo/build.js) · [demo/store.js](https://github.com/ErfanFathii/mivechin/blob/v2.0.0/demo/store.js) · [public/js/paths.js](https://github.com/ErfanFathii/mivechin/blob/v2.0.0/public/js/paths.js) · [.github/workflows/pages.yml](https://github.com/ErfanFathii/mivechin/blob/v2.0.0/.github/workflows/pages.yml)

[Asset prompts](IMAGE-PROMPTS.md) · [Demo](DEMO.md) · [Setup](../README.md)
