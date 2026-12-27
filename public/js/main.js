import { page, currentPath } from './paths.js'
import { userId, post, notify, errorMessage, controls, cartItems, changeCart, mergeGuestCart } from './client.js'
import { icon, number } from './shared.js'

function updateCart() {
  const count = cartItems().reduce((sum, item) => sum + item.quantity, 0)
  document.querySelector('#count').textContent = number(count)
  document.querySelectorAll('[data-buy]').forEach(area => {
    area.innerHTML = controls(area.dataset.buy, area.hasAttribute('data-full'))
  })
}

async function toggleFavorite(button) {
  if (!userId) {
    sessionStorage.setItem('save-favorite', button.dataset.favorite)
    location.href = '/login?next=' + encodeURIComponent(currentPath() + location.search)
    return
  }
  const saved = button.getAttribute('aria-pressed') !== 'true'
  await post('favorite', { product: button.dataset.favorite, saved })
  if (currentPath() === '/account/favorites') return location.reload()
  button.setAttribute('aria-pressed', saved)
  notify(saved ? 'به علاقه‌مندی‌ها اضافه شد' : 'از علاقه‌مندی‌ها حذف شد')
}

// One click handler works for both server-rendered buttons and new cart controls.
async function click(button) {
  const data = button.dataset
  if ('print' in data) window.print()
  if ('date' in data) {
    document.querySelectorAll('[data-date]').forEach(day => day.setAttribute('aria-pressed', day === button))
    document.querySelectorAll('section > [data-day]').forEach(row => {
      row.hidden = Boolean(data.date && row.dataset.day !== data.date)
    })
    document.querySelector('#day-label').textContent = data.date || 'همه میوه‌ها به ترتیب اولویت مصرف'
  }
  if (data.delta) {
    changeCart([{ id: data.id, quantity: Number(data.delta) }])
    if (data.delta === '1' && currentPath() !== '/cart') notify('به سبد اضافه شد', true)
  }
  if (data.list) {
    const items = data.list.split(',').map(line => {
      const [id, count = 1] = line.split(':')
      return { id, quantity: Number(count) }
    })
    changeCart(items, 'missing' in data)
    location.href = page('/cart')
  }
  if (data.favorite) await toggleFavorite(button)
  if (data.consume) {
    await post('consume', { order: data.order, product: data.product, step: Number(data.consume) })
    location.reload()
  }
  if (data.remove) {
    const message = data.remove === 'cancel' ? 'این سفارش لغو شود؟' : 'این مورد حذف شود؟'
    if (confirm(message)) {
      await post(data.remove, { id: data.id })
      location.replace(page(currentPath()))
    }
  }
  if ('logout' in data) {
    await post('logout')
    sessionStorage.removeItem('save-favorite')
    location.replace(page('/'))
  }
  if ('reveal' in data) {
    const input = button.previousElementSibling
    const show = input.type === 'password'
    input.type = show ? 'text' : 'password'
    button.setAttribute('aria-label', show ? 'پنهان کردن رمز عبور' : 'نمایش رمز عبور')
    button.innerHTML = icon(show ? 'eye-off' : 'eye')
  }
}

document.addEventListener('click', async event => {
  const button = event.target.closest('button')
  if (!button || button.ariaBusy === 'true') return
  button.ariaBusy = 'true'
  try {
    await click(button)
  } catch (error) {
    errorMessage(error)
  } finally {
    button.ariaBusy = 'false'
  }
})

document.querySelectorAll('form[data-api]').forEach(form => {
  form.addEventListener('submit', async event => {
    event.preventDefault()
    if (form.ariaBusy === 'true') return
    form.ariaBusy = 'true'
    const action = form.dataset.api
    try {
      const result = await post(action, Object.fromEntries(new FormData(form)))
      if (action === 'recovery') {
        form.reset()
        const output = form.querySelector('output')
        output.textContent = result.code
        output.hidden = false
        return
      }
      if (['profile', 'password', 'privacy', 'address'].includes(action)) sessionStorage.setItem('flash', 'تغییرات ذخیره شد')
      location.replace(page(form.dataset.next || '/account'))
    } catch (error) {
      if (error instanceof TypeError) return errorMessage(error)
      const message = form.querySelector('[role=alert]') || document.createElement('p')
      message.setAttribute('role', 'alert')
      message.className = 'danger'
      message.textContent = error.message
      form.prepend(message)
      message.scrollIntoView({ block: 'center' })
    } finally {
      form.ariaBusy = 'false'
    }
  })
})

for (const form of document.querySelectorAll('form[data-auto]')) {
  form.onchange = () => form.requestSubmit()
}
document.querySelector('.search-toggle').onclick = event => {
  const form = document.querySelector('.search')
  const visible = form.classList.toggle('open')
  event.currentTarget.setAttribute('aria-expanded', visible)
  if (visible) form.querySelector('input').focus()
}

mergeGuestCart()
updateCart()
// On phones the account menu scrolls horizontally. Keep the current tab visible.
const selected = document.querySelector('.account-grid nav .selected')
if (selected && selected.parentElement.scrollWidth > selected.parentElement.clientWidth) {
  selected.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'instant' })
}
document.addEventListener('cart-change', updateCart)
window.addEventListener('storage', () => document.dispatchEvent(new Event('cart-change')))
window.addEventListener('pageshow', event => { if (event.persisted) location.reload() })

const flash = sessionStorage.getItem('flash')
if (flash) {
  notify(flash)
  sessionStorage.removeItem('flash')
}
const pending = sessionStorage.getItem('save-favorite')
if (pending && userId) {
  sessionStorage.removeItem('save-favorite')
  const heart = [...document.querySelectorAll('[data-favorite]')].find(b => b.dataset.favorite === pending)
  if (heart && heart.getAttribute('aria-pressed') === 'false') toggleFavorite(heart).catch(errorMessage)
}
