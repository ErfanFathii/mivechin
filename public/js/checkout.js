import { page } from './paths.js'
import { cartItems, controls, clearCart, post, errorMessage } from './client.js'
import { number, link, empty, icon, money, picture, totals } from './shared.js'
import { byId, calculate, freeDeliveryAt } from './catalog.js'

const cart = document.querySelector('#cart')
const checkout = document.querySelector('#checkout')

function cartRow({ id, quantity }) {
  const fruit = byId(id)
  return `<div class="item cart-item">
    <a href="${page('/fruit/' + id)}">${picture(id, fruit.name)}</a>
    <div><a href="${page('/fruit/' + id)}"><h3>${fruit.name}</h3></a><p>${fruit.unit}</p></div>
    ${controls(id)}
    <strong>${money(quantity * fruit.salePrice)}</strong>
  </div>`
}

function render() {
  const items = cartItems()
  const amounts = calculate(items)
  if (cart) {
    const remaining = freeDeliveryAt - amounts.subtotal
    cart.innerHTML = items.length ? `
      <div class="columns">
        <section class="box">
          <div class="notice">${icon('truck')}
            ${remaining > 0 ? money(remaining) + ' تا ارسال رایگان' : 'ارسال این سبد رایگان است'}
            <progress max="${freeDeliveryAt}" value="${amounts.subtotal}"></progress>
          </div>
          ${items.map(cartRow).join('')}
        </section>
        <aside class="box stack">
          <h2>صورت‌حساب</h2>
          ${totals(amounts)}
          ${link('/checkout', 'ادامه و تکمیل سفارش ' + icon('arrow-left'), 'btn primary wide')}
          <p class="hint">پرداخت هنگام تحویل · خرید آزمایشی</p>
        </aside>
      </div>` : empty('shopping-basket', 'سبد خرید شما خالی است', link('/planner', 'پیشنهاد سبد هوشمند'))
  } else {
    if (!items.length) return location.replace(page('/cart'))
    const lines = items.map(i => `
      <div class="between"><span>${byId(i.id).name}</span><b>× ${number(i.quantity)}</b></div>`)
    document.querySelector('#summary').innerHTML = lines.join('') + totals(amounts)
  }
}

if (checkout) {
  checkout.onsubmit = async event => {
    event.preventDefault()
    if (checkout.ariaBusy === 'true') return
    checkout.ariaBusy = 'true'
    try {
      const details = Object.fromEntries(new FormData(checkout))
      const { orderId } = await post('order', { ...details, items: cartItems() })
      clearCart()
      location.replace(page('/orders/' + orderId + '?success=1'))
    } catch (error) {
      checkout.ariaBusy = 'false'
      errorMessage(error)
    }
  }
}
document.addEventListener('cart-change', render)
render()
