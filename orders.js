import { calculate, byId, products } from './public/js/catalog.js'
import { field, requireValue, InputError } from './validation.js'

function saveOrder(db, form, user) {
  const address = db.prepare('SELECT * FROM addresses WHERE id = ? AND user_id = ?')
    .get(Number(form.address), user.id)
  requireValue(address, 'یک نشانی معتبر انتخاب کنید.')
  requireValue(['morning', 'evening'].includes(form.slot), 'زمان تحویل را انتخاب کنید.')
  requireValue(Array.isArray(form.items) && form.items.length > 0 && form.items.length <= products.length,
    'سبد خرید معتبر نیست.')

  // The browser sends product ids and counts. Look up every price here.
  const lines = []
  for (const item of form.items) {
    const product = products.find(p => p.id === item?.id)
    requireValue(product && !lines.some(line => line.id === item.id), 'کالای نامعتبر یا تکراری است.')
    const quantity = item.quantity
    requireValue(Number.isInteger(quantity) && quantity >= 1 && quantity <= 20,
      'تعداد هر کالا باید بین ۱ تا ۲۰ باشد.')
    lines.push({ ...product, quantity })
  }

  const { shipping, total } = calculate(lines)
  const recipient = user.name + ' · ' + user.phone
  const destination = address.city + '، ' + address.street

  // Store the receipt and all its lines together or roll the whole change back.
  db.exec('BEGIN')
  try {
    const receipt = db.prepare(`
      INSERT INTO orders (user_id, created, recipient, destination, slot, shipping, total)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(user.id, Date.now(), recipient, destination, form.slot, shipping, total)
    const orderId = receipt.lastInsertRowid
    const insertItem = db.prepare('INSERT INTO order_items (order_id, product, name, unit, price, quantity) VALUES (?, ?, ?, ?, ?, ?)')
    for (const line of lines) {
      insertItem.run(orderId, line.id, line.name, line.unit, line.salePrice, line.quantity)
    }
    db.exec('COMMIT')
    return { orderId, total }
  } catch (error) {
    db.exec('ROLLBACK')
    throw error
  }
}

export function orderHistory(db, userId) {
  const orders = db.prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY id DESC').all(userId)
  const items = db.prepare('SELECT * FROM order_items WHERE order_id = ?')
  for (const order of orders) order.items = items.all(order.id)
  return orders
}

export function shopAction(db, action, form, user) {
  switch (action) {
    case 'consume': {
      const step = form.step
      requireValue((step === 1 || step === -1) && byId(form.product), 'تغییر مقدار معتبر نیست.')
      const changed = db.prepare(`
        UPDATE order_items SET used = used + ?
        WHERE order_id = ? AND product = ? AND used + ? BETWEEN 0 AND quantity
          AND order_id IN (SELECT id FROM orders WHERE user_id = ? AND canceled = 0)
      `).run(step, Number(form.order), form.product, step, user.id)
      requireValue(changed.changes, 'امکان تغییر این بسته وجود ندارد.')
      return {}
    }
    case 'save-basket': {
      const title = field(form.title, 2, 48, 'نام سبد')
      const ids = form.ids
      requireValue(Array.isArray(ids) && ids.length > 0 && ids.length <= 5 &&
        ids.every(byId) && new Set(ids).size === ids.length, 'ترکیب سبد معتبر نیست.')
      db.prepare(`
        INSERT INTO baskets (user_id, title, product_ids) VALUES (?, ?, ?)
        ON CONFLICT (user_id, product_ids) DO UPDATE SET title = excluded.title
      `).run(user.id, title, ids.sort().join(','))
      return {}
    }
    case 'delete-basket': {
      const result = db.prepare('DELETE FROM baskets WHERE id = ? AND user_id = ?').run(Number(form.id), user.id)
      requireValue(result.changes, 'سبد پیدا نشد.')
      return {}
    }
    case 'favorite': {
      requireValue(products.some(p => p.id === form.product), 'میوه پیدا نشد.')
      if (form.saved) {
        db.prepare('INSERT OR IGNORE INTO favorites VALUES (?, ?)').run(user.id, form.product)
      } else {
        db.prepare('DELETE FROM favorites WHERE user_id = ? AND product = ?').run(user.id, form.product)
      }
      return {}
    }
    case 'address': {
      const title = field(form.title, 2, 24, 'عنوان نشانی')
      const city = field(form.city, 2, 40, 'شهر')
      const street = field(form.street, 8, 250, 'نشانی')
      if (form.id) {
        const updated = db.prepare('UPDATE addresses SET title = ?, city = ?, street = ? WHERE id = ? AND user_id = ?')
          .run(title, city, street, Number(form.id), user.id)
        requireValue(updated.changes, 'نشانی پیدا نشد.')
        return { id: Number(form.id) }
      }
      const result = db.prepare('INSERT INTO addresses (user_id, title, city, street) VALUES (?, ?, ?, ?)')
        .run(user.id, title, city, street)
      return { id: result.lastInsertRowid }
    }
    case 'delete-address': {
      const deleted = db.prepare('DELETE FROM addresses WHERE id = ? AND user_id = ?').run(Number(form.id), user.id)
      requireValue(deleted.changes, 'نشانی پیدا نشد.')
      return {}
    }
    case 'order':
      return saveOrder(db, form, user)
    case 'cancel': {
      const canceled = db.prepare('UPDATE orders SET canceled = 1 WHERE id = ? AND user_id = ? AND canceled = 0')
        .run(Number(form.id), user.id)
      requireValue(canceled.changes, 'این سفارش قابل لغو نیست.')
      return {}
    }
    default:
      throw new InputError('مسیر درخواست پیدا نشد.', 404)
  }
}
