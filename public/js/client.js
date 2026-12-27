import { base } from './paths.js'
import { number, icon, link, escape } from './shared.js'
import { byId } from './catalog.js'

export const userId = Number(document.body.dataset.user)
const key = 'mivechin.v2.cart.' + (userId || 'guest')

export function cartItems() {
  const values = JSON.parse(localStorage.getItem(key) || '{}')
  return Object.entries(values)
    .filter(([id, n]) => byId(id) && Number.isInteger(n) && n > 0 && n <= 20)
    .map(([id, quantity]) => ({ id, quantity }))
}

export function mergeGuestCart() {
  if (!userId || !localStorage.getItem('mivechin.v2.cart.guest')) return
  const guest = JSON.parse(localStorage.getItem('mivechin.v2.cart.guest'))
  const cart = JSON.parse(localStorage.getItem(key) || '{}')
  for (const [id, quantity] of Object.entries(guest)) {
    if (byId(id)) cart[id] = Math.min(20, (cart[id] || 0) + quantity)
  }
  localStorage.setItem(key, JSON.stringify(cart))
  localStorage.removeItem('mivechin.v2.cart.guest')
}

export function changeCart(changes, onlyMissing = false) {
  const cart = Object.fromEntries(cartItems().map(i => [i.id, i.quantity]))
  for (const { id, quantity } of changes) {
    const current = cart[id] || 0
    const next = onlyMissing ? Math.max(current, quantity) : current + quantity
    if (next > 20) throw new Error('حداکثر ۲۰ بسته از هر محصول قابل سفارش است.')
    if (next <= 0) delete cart[id]
    else cart[id] = next
  }
  localStorage.setItem(key, JSON.stringify(cart))
  document.dispatchEvent(new Event('cart-change'))
}

export function clearCart() {
  localStorage.removeItem(key)
}

export function controls(id, full = false) {
  const quantity = cartItems().find(item => item.id === id)?.quantity || 0
  const name = byId(id).name
  if (!quantity) return `<button class="primary ${full ? 'btn' : 'square'}"
      data-delta="1" data-id="${id}" aria-label="افزودن ${name}">${icon('plus')}${full ? 'افزودن به سبد' : ''}</button>`
  return `<div class="stepper">
    <button class="square" aria-label="افزایش ${name}" data-delta="1" data-id="${id}">${icon('plus')}</button>
    <b>${number(quantity)}</b>
    <button class="square" aria-label="کاهش ${name}" data-delta="-1" data-id="${id}">
      ${icon(quantity === 1 ? 'trash-2' : 'minus')}
    </button>
  </div>`
}

export async function post(action, data = {}) {
  if (base) {
    const { demoAction } = await import('../../demo/store.js')
    return demoAction(action, data)
  }
  const response = await fetch('/api/' + action, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ ...data, userId })
  })
  const result = await response.json()
  if (!response.ok) throw new Error(result.error)
  return result
}

let timer
export function notify(text, cart = false) {
  const area = document.querySelector('#toast')
  area.innerHTML = escape(text) + (cart ? link('/cart', 'دیدن سبد', '') : '')
  area.hidden = false
  clearTimeout(timer)
  timer = setTimeout(() => { area.hidden = true }, 3400)
}

export function errorMessage(error) {
  notify(error instanceof TypeError ? 'ارتباط با فروشگاه برقرار نشد.' : error.message)
}
