import { createServer } from 'node:http'
import { readFileSync } from 'node:fs'
import { extname } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { deliveryFee, freeDeliveryAt, products } from './public/js/catalog.js'
import { accountAction, currentUser } from './accounts.js'
import { shopAction, orderHistory } from './orders.js'
import { requireValue, InputError } from './validation.js'
import { servePage } from './pages/routes.js'

const fileTypes = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2'
}

function serveFile(path, response) {
  const type = fileTypes[extname(path)]
  // Only serve simple relative file names inside public/.
  if (!type || !/^\/[a-zA-Z0-9_/-]+\.[a-z0-9]+$/.test(path)) {
    return response.writeHead(404).end()
  }
  try {
    const file = readFileSync(new URL('./public' + path, import.meta.url))
    response.writeHead(200, { 'Content-Type': type }).end(file)
  } catch {
    response.writeHead(404).end()
  }
}

async function readForm(request) {
  requireValue(request.headers['content-type'] === 'application/json', 'فرمت درخواست درست نیست.')
  let text = ''
  request.setEncoding('utf8')
  for await (const chunk of request) {
    text += chunk
    requireValue(text.length < 16000, 'حجم اطلاعات بیش از حد مجاز است.')
  }
  let form
  try {
    form = JSON.parse(text)
  } catch {
    throw new InputError('درخواست معتبر نیست.')
  }
  requireValue(form && typeof form === 'object' && !Array.isArray(form), 'اطلاعات ناقص است.')
  return form
}

function loadShop(db, user) {
  const shop = { products, deliveryFee, freeDeliveryAt, user }
  if (user) {
    shop.favorites = db.prepare('SELECT product FROM favorites WHERE user_id = ?')
      .all(user.id).map(row => row.product)
    shop.addresses = db.prepare('SELECT id, title, city, street FROM addresses WHERE user_id = ? ORDER BY id DESC')
      .all(user.id)
    shop.orders = orderHistory(db, user.id)
    shop.baskets = db.prepare('SELECT id, title, product_ids FROM baskets WHERE user_id = ? ORDER BY id DESC').all(user.id)
  }
  return shop
}

export function createShop(databasePath) {
  const db = new DatabaseSync(databasePath)
  db.exec(readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'))
  const server = createServer(async (request, response) => {
    response.setHeader('X-Content-Type-Options', 'nosniff')
    response.setHeader('Content-Security-Policy', "default-src 'self'; object-src 'none'; frame-ancestors 'none'; base-uri 'none'")
    try {
      const url = new URL(request.url, 'http://127.0.0.1')
      const path = url.pathname
      if (extname(path)) return serveFile(path, response)
      response.setHeader('Content-Type', 'application/json; charset=utf-8')
      response.setHeader('Cache-Control', 'no-store')
      const session = request.headers.cookie?.match(/(?:^|; )mivechin_v2=([a-f0-9]+)/)?.[1] || ''
      if (request.method === 'GET' && !path.startsWith('/api/')) {
        return servePage(url, loadShop(db, currentUser(db, session)), response)
      }
      if (request.method === 'GET' && path === '/api/shop') {
        return response.end(JSON.stringify(loadShop(db, currentUser(db, session))))
      }

      requireValue(request.method === 'POST' && path.startsWith('/api/'), 'درخواست نامعتبر است.', 405)
      const form = await readForm(request)
      const user = currentUser(db, session)
      const action = path.slice('/api/'.length)
      if (!['register', 'login', 'reset'].includes(action)) {
        requireValue(user && form.userId === user.id, 'نشست شما تغییر کرده است. صفحه را تازه کنید.', 401)
      }

      const result = accountAction(db, action, form, user, session, response)
        ?? shopAction(db, action, form, user)
      response.end(JSON.stringify(result))
    } catch (error) {
      if (!(error instanceof InputError)) console.error(error)
      response.statusCode = error.status || 500
      const message = error instanceof InputError ? error.message : 'مشکلی در سرور پیش آمد. دوباره تلاش کنید.'
      response.end(JSON.stringify({ error: message }))
    }
  })
  server.on('close', () => db.close())
  return server
}
