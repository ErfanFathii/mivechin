import test from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { createShop } from '../app.js'
import { inventory } from '../pages/tools.js'
import { allocateDays } from '../pages/schedule.js'
import { planBasket } from '../public/js/optimizer.js'
import { recipes, shoppingList } from '../public/js/recipes.js'
import { calculate } from '../public/js/catalog.js'

// Each test gets a new in-memory database and an available loopback port.
async function startTest(t) {
  const server = createShop(':memory:')
  server.listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(() => server.close())
  const url = 'http://127.0.0.1:' + server.address().port

  return function customer() {
    let cookie = ''
    let userId
    async function request(route, form, expected = 200) {
      const response = await fetch(url + '/api/' + route, {
        method: form ? 'POST' : 'GET',
        headers: { 'Content-Type': 'application/json', cookie },
        body: form ? JSON.stringify({ userId, ...form }) : undefined
      })
      const data = await response.json()
      assert.equal(response.status, expected, route + ' ' + (data.error || ''))
      if (response.headers.has('set-cookie')) {
        cookie = response.headers.get('set-cookie').split(';')[0]
      }
      if (route === 'shop') userId = data.user?.id
      return data
    }
    return request
  }
}

const demo = { name: 'Demo Student', phone: '09120000000', password: 'LocalTest12' }
const address = { title: 'Home', city: 'Tehran', street: 'Example Street, 12' }
const order = {
  address: 1, slot: 'morning',
  items: [{ id: 'mango', quantity: 1 }, { id: 'strawberry', quantity: 1 }]
}

async function register(client, phone = demo.phone) {
  await client('register', { ...demo, phone })
  return client('shop')
}

test('Guests can read the catalog. Orders require a login.', async t => {
  const customer = await startTest(t)
  const guest = customer()
  const data = await guest('shop')
  assert.equal(data.products.length, 16)
  assert.equal(data.user, null)
  await guest('order', order, 401)
})

test('Registration normalizes Persian digits and rejects duplicate accounts.', async t => {
  const customer = await startTest(t)
  const { user } = await register(customer(), '۰۹۱۲۰۰۰۰۰۰۰')
  assert.equal(user.phone, demo.phone)
  assert.deepEqual(Object.keys(user).sort(), ['id', 'name', 'phone'])
  await customer()('register', demo, 409)
  await customer()('register', { ...demo, phone: '1234' }, 400)
})

test('Recovery codes work once. Reset signs out the old session.', async t => {
  const customer = await startTest(t)
  const first = customer()
  const second = customer()
  await register(first)
  const { code } = await first('recovery', { current: demo.password })
  const reset = { phone: demo.phone, code, password: 'NewLocalPassword' }
  await second('reset', reset)
  assert.equal((await first('shop')).user, null)
  await first('reset', reset, 400)
  await first('login', demo, 400)
  await first('login', reset)
  await first('shop')
  await first('logout', {})
  assert.equal((await first('shop')).user, null)
})

test('The server calculates discounts, shipping and the stored receipt.', async t => {
  const customer = await startTest(t)
  const client = customer()
  await register(client)
  await client('address', address)
  const result = await client('order', { ...order, total: 1, shipping: 0 })
  assert.equal(result.total, 285000 + 144000 + 45000)
  await client('delete-address', { id: 1 })
  const receipt = (await client('shop')).orders[0]
  assert.equal(receipt.total, 474000)
  assert.equal(receipt.items.length, 2)
  assert.ok(receipt.destination.includes(address.street))
  await client('cancel', { id: receipt.id })
  assert.equal((await client('shop')).orders[0].canceled, 1)
})

test('Shipping is free above the threshold and invalid lines leave no partial order.', async t => {
  const customer = await startTest(t)
  const client = customer()
  await register(client)
  await client('address', address)
  for (const quantity of [-1, 0, 0.5, 21, '2']) {
    await client('order', { ...order, items: [{ id: 'mango', quantity }] }, 400)
  }
  await client('order', { ...order, items: [...order.items, order.items[0]] }, 400)
  await client('order', { ...order, items: [{ id: 'not-a-fruit', quantity: 1 }] }, 400)
  assert.equal((await client('shop')).orders.length, 0)
  const result = await client('order', { ...order, items: [{ id: 'mango', quantity: 3 }] })
  assert.equal(result.total, 855000)
})

test('Customers can only see and change their own data.', async t => {
  const customer = await startTest(t)
  const sara = customer()
  const reza = customer()
  await register(sara)
  await sara('favorite', { product: 'peach', saved: true })
  await sara('address', address)
  const receipt = await sara('order', order)
  const other = await register(reza, '09120000001')
  assert.deepEqual(other.favorites, [])
  assert.deepEqual(other.addresses, [])
  assert.deepEqual(other.orders, [])
  await reza('cancel', { id: receipt.orderId }, 400)
  await reza('delete-address', { id: 1 }, 400)
  await reza('address', { ...address, id: 1 }, 400)
  await reza('order', order, 400)
  const original = await sara('shop')
  assert.equal(original.orders[0].canceled, 0)
  assert.deepEqual(original.favorites, ['peach'])
})

const preferences = { people: 3, days: 5, budget: 550000, taste: 'mix' }

test('The economy option meets the target at the lowest delivered price', () => {
  const { candidates, cheapest } = planBasket(preferences)
  assert.equal(candidates[0].portions, 15)
  assert.equal(cheapest.total, 302500)
  for (const plan of candidates) {
    const items = plan.products.map(p => ({ id: p.id, quantity: 1 }))
    assert.equal(plan.total, calculate(items).total)
    assert.ok(plan.total <= preferences.budget)
    if (plan.portions >= 15) assert.ok(plan.total >= cheapest.total)
  }
  const low = planBasket({ ...preferences, budget: 100000 })
  assert.equal(low.candidates.length, 0)
  assert.equal(low.cheapest.total, cheapest.total)
})

test('Locks, exclusions and impossible goals apply to both kinds of basket', () => {
  const { candidates, cheapest } = planBasket({ ...preferences, keep: ['apple'], excluded: ['watermelon'] })
  assert.ok(candidates.length > 1)
  for (const plan of [...candidates, cheapest]) {
    const ids = plan.products.map(p => p.id)
    assert.ok(ids.includes('apple') && !ids.includes('watermelon'))
    assert.ok(ids.length <= 5 && new Set(ids).size === ids.length)
  }
  const large = planBasket({ ...preferences, people: 6, days: 7 })
  assert.equal(large.cheapest, null)
  assert.ok(large.candidates[0].shortfall > 0)
})

test('Daily preview uses fragile fruit first and accounts for leftovers and empty slots', () => {
  const { candidates, cheapest } = planBasket(preferences)
  const preferred = allocateDays(candidates[0].products, 3, 5)
  assert.equal(preferred.schedule[0][0].id, 'strawberry')
  assert.equal(preferred.missing, 0)
  assert.equal(preferred.leftovers.length, 0)
  const affordable = allocateDays(cheapest.products, 3, 5)
  assert.equal(affordable.leftovers[0].left, 3)
  const short = allocateDays([{ days: 1, portions: 3 }], 1, 3)
  assert.equal(short.schedule[2][0], null)
  assert.equal(short.missing, 1)
  assert.equal(short.leftovers[0].left, 1)
})

test('Saving the same combination in another order renames it for its owner', async t => {
  const customer = await startTest(t)
  const first = customer()
  const second = customer()
  await register(first)
  await register(second, '09120000001')
  await first('save-basket', { title: 'Weekend', ids: ['apple', 'mango'] })
  await first('save-basket', { title: 'Picnic', ids: ['mango', 'apple'] })
  await first('save-basket', { title: 'Duplicate', ids: ['pear', 'pear'] }, 400)
  const { baskets } = await first('shop')
  assert.equal(baskets.length, 1)
  assert.equal(baskets[0].title, 'Picnic')
  assert.deepEqual((await second('shop')).baskets, [])
  await second('delete-basket', { id: baskets[0].id }, 400)
  await first('delete-basket', { id: baskets[0].id })
  assert.deepEqual((await first('shop')).baskets, [])
})

test('A receipt supplies the calendar and recipe, with bounded use, undo and cancellation', async t => {
  const customer = await startTest(t)
  const owner = customer()
  const other = customer()
  await register(owner)
  await register(other, '09120000001')
  await owner('address', address)
  const { orderId } = await owner('order', order)
  const read = async () => inventory((await owner('shop')).orders)
  const { packs, stock } = await read()
  assert.equal(packs[0].fruit.id, 'strawberry')
  const smoothie = recipes.find(recipe => recipe.id === 'pink')
  const missing = (people, stock) => shoppingList(smoothie, people, stock).map(line => line.missing)
  assert.deepEqual(missing(2, stock), [0, 1])
  assert.deepEqual(missing(8, stock), [1, 1])
  const use = { order: orderId, product: 'strawberry', step: 1 }
  const undo = { ...use, step: -1 }
  await other('consume', use, 400)
  await owner('consume', undo, 400)
  await owner('consume', use)
  assert.deepEqual(missing(2, (await read()).stock), [1, 1])
  await owner('consume', use, 400)
  await owner('consume', undo)
  assert.equal((await read()).stock.strawberry, 1)
  await owner('cancel', { id: orderId })
  assert.deepEqual((await read()).packs, [])
  await owner('consume', use, 400)
})
