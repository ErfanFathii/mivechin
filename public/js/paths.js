// The local server lives at /. GitHub Pages serves a folder per screen.
export const base = globalThis.document?.documentElement.dataset.base || ''
export const asset = path => base ? base + '/public' + path : path

export function page(path) {
  if (!base) return path
  const url = new URL(path, location.origin)
  const receipt = url.pathname.match(/^\/orders\/(\d+)$/)
  if (receipt) {
    url.pathname = '/orders'
    url.searchParams.set('id', receipt[1])
  }
  return base + url.pathname.replace(/\/?$/, '/') + url.search + url.hash
}

export function currentPath() {
  const path = location.pathname.slice(base.length).replace(/\/$/, '') || '/'
  if (base && path === '/orders') return '/orders/' + new URLSearchParams(location.search).get('id')
  return path
}
