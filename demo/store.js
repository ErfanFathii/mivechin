import { byId, calculate } from '../public/js/catalog.js'

// One fictional customer per browser. The demo never collects credentials.
const key = 'mivechin.pages.v2'
export const customer = { id: 1, name: 'مهمان میوه‌چین', phone: '۰۹۱۲•••••••' }
const addresses = [
  { id: 1, title: 'خانه', city: 'تهران', street: 'خیابان نمونه، پلاک ۱' },
  { id: 2, title: 'دانشگاه', city: 'تهران', street: 'دانشکده مهندسی، ساختمان نمونه' }
]

export function readShop() {
  const saved = JSON.parse(localStorage.getItem(key) || '{}')
  return { user: customer, addresses, favorites: saved.favorites || [],
    baskets: saved.baskets || [], orders: saved.orders || [] }
}

function checkout(shop, data) {
  const address = addresses.find(a => a.id === Number(data.address))
  if (!address || !data.items.length) throw Error('نشانی و سبد را بررسی کنید.')
  const items = data.items.map(({id, quantity}) => {
    const fruit = byId(id)
    return { product: id, quantity, used: 0, name: fruit.name, unit: fruit.unit, price: fruit.salePrice }
  })
  const { shipping, total } = calculate(data.items)
  const id = (shop.orders[0]?.id || 0) + 1
  shop.orders.unshift({ id, items, shipping, total, canceled: 0, slot: data.slot,
    recipient: customer.name, destination: address.city + '، ' + address.street, created: Date.now() })
  return { orderId: id, total }
}

export function demoAction(action, data) {
  const shop = readShop()
  let result = {}
  switch (action) {
    case 'favorite':
      shop.favorites = shop.favorites.filter(id => id !== data.product)
      if (data.saved) shop.favorites.push(data.product)
      break
    case 'save-basket': {
      const ids = data.ids.sort().join(',')
      const existing = shop.baskets.find(b => b.product_ids === ids)
      if (existing) existing.title = data.title
      else shop.baskets.unshift({ id: Date.now(), title: data.title, product_ids: ids })
      break
    }
    case 'delete-basket':
      shop.baskets = shop.baskets.filter(b => b.id !== Number(data.id))
      break
    case 'order':
      result = checkout(shop, data)
      break
    case 'cancel': {
      const order = shop.orders.find(o => o.id === Number(data.id))
      if (order) order.canceled = 1
      break
    }
    case 'consume': {
      const order = shop.orders.find(o => o.id === Number(data.order) && !o.canceled)
      const pack = order?.items.find(i => i.product === data.product)
      if (!pack || ![1, -1].includes(data.step) || pack.used + data.step < 0 ||
          pack.used + data.step > pack.quantity) throw Error('تعداد بسته را بررسی کنید.')
      pack.used += data.step
      break
    }
    default: throw Error('این گزینه در نسخه محلی فعال است.')
  }
  const { orders, favorites, baskets } = shop
  localStorage.setItem(key, JSON.stringify({ orders, favorites, baskets }))
  return result
}

export function clearDemo() {
  localStorage.removeItem(key)
  localStorage.removeItem('mivechin.v2.cart.1')
}
