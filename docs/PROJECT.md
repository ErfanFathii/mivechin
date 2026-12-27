# What happens after a fruit order?

A student shopping for three people has 550,000 tomans for five days. The cheapest basket may cover everyone and still leave a lot of a single fruit. The planner makes that trade-off visible before the student orders.

| Decision | Page | Data |
| --- | --- | --- |
| What can I buy? | /market and /fruit/:id | Catalog prices, units and taste |
| Which basket fits? | /planner | Budget, preferences, locks and exclusions in the URL |
| Will it last the week? | /schedule | Daily allocation from the selected combination |
| What did I order? | /checkout and /orders/:id | Receipt with item prices and quantities |
| What should I eat first? | /fresh | Unconsumed packs from active orders |
| What can I make? | /kitchen and /recipe/:id | Ingredient quantities scaled to servings |

## A useful test

Put one strawberry pack in the cart. Open the smoothie recipe and add the missing ingredients. Only the banana pack should be added. Buy both, mark the strawberries used and return to the recipe. Only strawberries should be missing. Cancel the purchase and both ingredients should be missing again.

## Assumptions

Each planner portion represents one person's daily share of fruit. Each order line tracks consumption in whole packages. Dates indicate estimated quality. The site simulates purchases with sample data.

In the local app a browser holds the unsent cart, SQLite holds the purchase and the two views calculate remaining packages from it. This keeps the recipe and calendar consistent after an undo or cancellation.
