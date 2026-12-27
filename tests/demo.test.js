import test from 'node:test'
import assert from 'node:assert/strict'
import { readShop, demoAction, clearDemo } from '../demo/store.js'
import { resolve } from '../pages/routes.js'
import { accountPaths, receipt } from '../pages/account.js'

// Isolate the browser demo from real browser storage and the SQLite tests.
const data = new Map()
Object.defineProperty(globalThis, 'localStorage', {
  configurable: true,
  value: {
    getItem: key => data.get(key),
    setItem: (key, value) => data.set(key, value),
    removeItem: key => data.delete(key)
  }
})

test('All account sections resolve in the public demo without credential fields', () => {
  for (const section of ['security', 'profile', 'addresses']) {
    assert.ok(accountPaths.includes('account/' + section))
  }
  for (const path of accountPaths) {
    const screen = resolve('/' + path, new URLSearchParams(), readShop())
    assert.ok(screen?.title, path)
    assert.doesNotMatch(screen.html, /type="(password|tel)"/)
  }
})

test('Sample profile and address edits reach checkout and privacy mode hides receipt details', () => {
  const address = { title: 'Studio', city: 'Tehran', street: 'Example Street 1' }
  demoAction('profile', { name: 'Test Shopper' })
  demoAction('address', address)
  const id = readShop().addresses[0].id
  demoAction('address', { ...address, id, street: 'New Street 42' })
  demoAction('order', { address: id, items: [{ id: 'mango', quantity: 1 }], slot: 'morning' })
  demoAction('delete-address', { id })
  assert.equal(readShop().addresses.length, 2)
  const order = receipt(readShop(), '1').html
  assert.match(order, /New Street 42/)
  assert.match(order, /Test Shopper/)
  demoAction('privacy', { privateView: 'on' })
  assert.doesNotMatch(receipt(readShop(), '1').html, /Test Shopper|New Street 42/)
  clearDemo()
  assert.equal(readShop().orders.length, 0)
  assert.equal(readShop().privateView, false)
  assert.notEqual(readShop().user.name, 'Test Shopper')
})
