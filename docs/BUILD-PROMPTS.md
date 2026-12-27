# Mivechin · Build prompts

These are AI-assisted reconstructions of how to ask for each part of the approved prototype. They were written after the build. The Git history records the staged import and subsequent work.

Send the brief first. Then work through the numbered stages one at a time.

## Project brief

> i have a course project and what i have in mind is a web shop. lets assume we're gonna sell fruits on it. i want it to be persian and use iranyekan. also remember i may have to scroll on the codes and explain whatever she asks me so keep that in mind while writing them.

## 1. Design a shop that helps after checkout

> what i was thinking is as i am using ai to build the website then what i have actually added to a normal web shop matters more. lets say i bought some fruits today. what use would the website have for me tomorrow?
> 
> plan it around that. also tell me what pages we're gonna have and what we should keep in the database.

**Check** · I should be able to trace one package of strawberries from the catalog to a receipt, the calendar and a recipe, including what happens if I cancel the order.

Branch `docs/product-plan`  
Commit `docs: map household needs to pages and data`

## 2. Build the Persian site structure

> ok go for it. call it mivechin. i want the first page to look like a real fruit shop. use a proper image there and work on the font and colors.
> 
> also i dont want everything to happen on a single page. i should be able to open each section separately and send its link to someone. check it on phone too.

**Check** · Load a page by URL in a new tab. Turn off internet access and verify that the local images and type still appear. Check the header and bottom navigation at 375 pixels.

Branch `feat/persian-shop`  
Commit `feat: serve independent RTL pages with shared navigation`

## 3. Give the market real product pages

> now complete the shop itself. put like 16 different fruits there with a photo for each one, weight and price in toman. i should know if i am paying for a kilo or a pack.
> 
> also lets say i filtered the cheaper ones and opened one of them. when i go back i want to be exactly where i was.

**Check** · Sort by the lowest sale price and open a fruit. Going back should restore the order and filters. Check that 20% off 180,000 gives 144,000 tomans.

Branch `feat/persian-shop`  
Commit `feat: add a searchable fruit market and product pages`

## 4. Build accounts that keep each user's data separate

> work on the accounts section. by complete i mean i should be able to register with my mobile number, edit my profile, have more than one address, save the fruits i like and recover my password too.
> 
> we're gonna test it local so how do we do the recovery without sending sms? also test it with two different accounts.

**Check** · A second user must be unable to edit the first user's address. A duplicate mobile number must fail. Resetting with a recovery code should end the old session and the same code must fail on reuse.

Branch `feat/persian-shop`  
Commit `feat: add customer sessions and account management`

## 5. Complete the order and receipt flow

> i added two things to my cart and now you want me to login to complete my order. what happens to those two?
> 
> keep them there. also let me choose the address and delivery time and see the order later on my account. lets assume delivery is 45 thousand and over 600 thousand its free. do the calculation on the server too. payment is just for the demo.

**Check** · One mango and one discounted strawberry pack should cost 474,000 tomans including delivery. Editing the address later must leave the original receipt intact.

Branch `feat/persian-shop`  
Commit `feat: save validated orders and itemized receipts`

## 6. Compare two ways to fill a basket

> lets assume we're 3 people and i have 550 thousand toman to buy fruits for 5 days. what should i buy?
> 
> i want the website to answer this. give me a suggestion based on what i like and meanwhile show me how much cheaper i could do it. include delivery too. if i liked the apple in your suggestion i should be able to keep it and change the rest.
> 
> also show me day by day how these are gonna be enough for us. i may want to save or print it. keep the logic somewhere i can easily explain it.

**Check** · For three people and five days, try 550,000 tomans and compare the two totals. Lock a fruit and try another combination. Then try 100,000 tomans with no locks. Nothing above budget should enter the cart automatically.

Branch `feat/persian-shop`  
Commit `feat: compare preferred and minimum-cost fruit baskets`

## 7. Turn completed checkouts into a freshness calendar

> ok now i have bought strawberries and apples. obviously i would prefer to have the strawberries first. can we have a persian calendar based on what i have actually ordered and show me what to have first?
> 
> if i used one pack i should be able to mark it there and undo it too. also what happens if i cancel the order?

**Check** · Purchase strawberries and bananas together. Strawberries should appear first. Use a pack, undo the action and cancel the order. The calendar should stop counting both packs.

Branch `feat/persian-shop`  
Commit `feat: derive a two-week fruit calendar from purchases`

## 8. Make recipes aware of the customer's fruit

> what if we add a kitchen section too? lets say i want to make a strawberry banana smoothie for 2 and i already have bananas from my last order. why should it add bananas to my cart again?
> 
> use the same information we have in the calendar. see whats in my cart too. also change the amounts if i say we're 6 instead of 2. add a few more recipes with photos.

**Check** · For a two-person strawberry and banana smoothie, start with a strawberry pack in the cart. Only bananas should be added. Order both and mark strawberries used. The same recipe should now ask for strawberries alone.

Branch `feat/persian-shop`  
Commit `feat: scale recipes and add only missing fruit`

## 9. Prepare a repeatable demonstration

> now go through the whole thing as if you're the one buying. start with an empty cart, order something, use it in the calendar and see what happens to the recipes.
> 
> also i may have like 4 minutes to present it. tell me what to show her and which parts of the code i should be ready to explain. try running it from the zip on a clean folder too.

**Check** · A classmate with Node.js 24 should be able to extract the project, start it with no package installation, create a new account and reproduce the smoothie demonstration.

Branch `test/classroom-demo`  
Commit `test: verify the shopping journey and document the demo`

## Check a change

> did you actually test it? show me one example with the numbers and go through the part of the code that does it. also see what happens if i change my mind and go back a step.

## After approval

> this version is approved. do the github work for it. i want the prompts along with their related commits and i want the branches, prs and merges to be organized too.
> 
> also deploy it on github pages. check the link yourself and tell me what works differently there compared to the one i have local.

[Asset prompts](IMAGE-PROMPTS.md) · [Demo](DEMO.md) · [Setup](../README.md)
