# Present Mivechin in four minutes

Open [the homepage](http://127.0.0.1:3220/) in a fresh browser session. Keep the editor open to `public/js/optimizer.js`, `orders.js` and `pages/tools.js`. For a repeat run, use a different fictional mobile number to start with an empty order history.

## 0:00–0:25 · Introduce the problem

“Imagine buying strawberries for a smoothie and forgetting you already have bananas. Mivechin connects three decisions. What should I buy with this budget? What should I eat first? Which ingredients am I missing?”

Show the three tools on the homepage. Click the market and open a fruit. Point out that the browser URL changes and each fruit has its own page.

## 0:25–1:20 · Compare two decisions

Open [the planner](http://127.0.0.1:3220/planner) with three people, five days, mixed taste and a 550,000 toman budget. The target is 15 portions.

| Option | Contents | Portions | Total including delivery |
| --- | --- | ---: | ---: |
| Preferred | Strawberry, apple, pomegranate, lemon | 15 | 478,500 |
| Economy | Apple, watermelon | 18 | 302,500 |

Switch to the economy basket and open its daily schedule. It saves 176,000 tomans, includes three extra apple portions and has less variety. Each fruit image represents one portion. Return to the planner, lock a fruit and try another combination. Open [a low budget](http://127.0.0.1:3220/planner?budget=100000) to show a 202,500 toman gap. Increasing the limit is the shopper's choice. Leave the cart empty for the next step.

## 1:20–2:30 · Make one purchase

1. [Register](http://127.0.0.1:3220/register) using fictional data. For example, use the name Demo Student, mobile number 09120000000 and a new test-only password of eight or more characters. No SMS is sent.
2. Open [the strawberry page](http://127.0.0.1:3220/fruit/strawberry) and add a single pack. Click the heart to save it to favorites.
3. Open [the smoothie](http://127.0.0.1:3220/recipe/pink) for two people. Add the missing fruit. The cart should contain one strawberry pack and one banana pack. The existing strawberry pack is counted once.
4. Proceed to checkout. Add an address such as Home, Tehran, Example Street 12. Pick a time and confirm the test order. The receipt shows 144,000 + 148,000 + 45,000 = **337,000 tomans**.

## 2:30–3:25 · Show what changes after checkout

Open [the calendar](http://127.0.0.1:3220/fresh) from the receipt. Select a highlighted date to filter the list. Return to all days. Strawberries come before bananas. Open the smoothie again and show that the customer already has the fruit.

Mark one strawberry pack as used in the calendar. Reopen the smoothie. Only strawberries are missing now. Change the recipe to eight servings to show how one kilogram of strawberries becomes two 500 g packs. Undo the consumption in the calendar by expanding the used items list.

## 3:25–4:00 · Explain one function

Open `inventory()` in `pages/tools.js`. It skips canceled orders, subtracts used packages from purchased ones and adds the remainders by fruit ID. The calendar sorts by date. Recipes use the same totals. Canceling the order on its receipt removes its contribution from both pages.

## If the instructor asks

**How does the planner work?** In `planBasket()`, each recursive call starts after the last chosen product. This avoids counting apple plus pear again as pear plus apple. The 16-item catalog has 16 + 120 + 560 + 1,820 + 4,368 = 6,884 nonempty combinations of up to five types. With exclusions the search is smaller. Each type contributes one package. A larger inventory would need a different search strategy.

**Why two results?** The preference score rewards taste and variety. It subtracts 200 per missing portion and 5 per excess portion. Equal scores favor the lower delivered total. The economy result is tracked separately and must reach the serving target. The weights and portions are design choices for this demo.

**Why have both a preview and a calendar?** The planner compares total portions and prices. In `pages/schedule.js`, `allocateDays()` checks whether those portions fit within estimated quality windows by allocating the shortest-lived fruit first. This is a preview. The calendar uses actual test purchases and tracks consumption by package.

**How do you avoid overbuying?** In `shoppingList()`, multiply grams per person by the number of people, divide by the pack weight and round up. Subtract remaining packs at home. In `changeCart()`, the missing-only mode keeps the larger of that number and the quantity already in the cart.

**Why calculate prices twice?** The customer needs instant feedback. The server needs a reliable receipt even if the submitted total is wrong. Both use the same catalog function. `saveOrder()` in `orders.js` writes the order and all items in one transaction.

**Where was AI used?** AI assisted with the prototype, code, tests, generated photos and documentation. The shopping recommendations use a transparent rules-based algorithm. No model or remote API runs during the demo.

**What would you improve next?** A partially eaten package currently counts as either used or unused. Recording remaining grams would make shopping estimates more precise. A real store would also need verified fulfillment and a production payment flow.
