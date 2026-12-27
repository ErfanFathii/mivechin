import { home, market, fruit, about } from './market.js'
import { auth, account, addressForm, receipt } from './account.js'
import { planner, freshness, kitchen, recipePage } from './tools.js'
import { preview } from './schedule.js'
import { cart, checkout } from './checkout.js'
import { layout } from './layout.js'
import { empty } from '../public/js/shared.js'

// Every link requests a new HTML document. Query parameters preserve filters.
export function resolve(path, params, shop) {
  switch (path) {
    case '/': return home(shop)
    case '/market': return market(shop, params)
    case '/planner': return planner()
    case '/schedule': return preview(params)
    case '/fresh': return freshness(shop)
    case '/kitchen': return kitchen(shop, params)
    case '/about': return about()
    case '/cart': return cart()
    case '/checkout': return checkout(shop)
    case '/account': return account(shop)
    case '/login':
    case '/register':
    case '/reset': {
      const next = params.get('next') || ''
      const safe = /^\/[a-z0-9/-]+(\?[^#]*)?$/.test(next) && !next.startsWith('//') && !next.includes('\\')
      return auth(path.slice(1), safe ? next : '/account')
    }
  }

  const match = path.match(/^\/(fruit|recipe|orders|account|address)\/([a-z0-9-]+)$/)
  if (!match) return
  const [, group, id] = match
  if (group === 'fruit') return fruit(shop, id)
  if (group === 'recipe') return recipePage(shop, id, params)
  if (group === 'orders') return receipt(shop, id, params.has('success'))
  if (group === 'account') return account(shop, id)
  if (group === 'address') return addressForm(shop, id, params.get('from') === 'checkout')
}

export function servePage(url, shop, response) {
  const path = url.pathname
  if (!shop.user && /^\/(checkout|orders|account|address)(\/|$)/.test(path)) {
    const next = encodeURIComponent(path + url.search)
    return response.writeHead(303, { Location: '/login?next=' + next }).end()
  }
  if (shop.user && ['/login', '/register', '/reset'].includes(path)) {
    return response.writeHead(303, { Location: '/account' }).end()
  }

  const page = resolve(path, url.searchParams, shop)
  const missing = { title: 'صفحه پیدا نشد', html: empty('search', 'صفحه پیدا نشد') }
  response.writeHead(page ? 200 : 404, { 'Content-Type': 'text/html; charset=utf-8' })
  response.end(layout(page || missing, shop, url))
}
