import { resolve } from '../pages/routes.js'
import { layout } from '../pages/layout.js'
import { readShop, clearDemo } from './store.js'
import { base, asset, page, currentPath } from '../public/js/paths.js'
import { empty } from '../public/js/shared.js'

const shop = readShop()
const path = currentPath()
const url = new URL(location.href)
url.pathname = path
const screen = resolve(path, url.searchParams, shop) ||
  { title: 'یافت نشد', html: empty('search', 'این مورد روی این مرورگر وجود ندارد') }

// Reuse the local shop's markup, then adapt its root-relative links before
// inserting the content. The static HTML already contains the head and CSS.
const html = layout(screen, shop, url)
const template = document.createElement('template')
template.innerHTML = html.split(/<body[^>]*>/)[1].split('</body>')[0]
const content = template.content
for (const el of content.querySelectorAll('a[href^="/"]')) {
  const href = el.getAttribute('href')
  if (!href.startsWith(base + '/')) el.href = page(href)
}
for (const image of content.querySelectorAll('img[src^="/"]')) {
  const src = image.getAttribute('src')
  if (!src.startsWith(base + '/')) image.src = asset(src)
}
for (const form of content.querySelectorAll('form[action]')) {
  form.action = page(form.getAttribute('action'))
}

for (const reset of content.querySelectorAll('[data-logout], [data-clear-demo]')) {
  reset.removeAttribute('data-logout')
  reset.textContent = 'پاک کردن اطلاعات آزمایشی'
  reset.onclick = () => {
    if (!confirm('همه اطلاعات آزمایشی این مرورگر، شامل پروفایل، نشانی‌ها، سفارش‌ها، سبدها و علاقه‌مندی‌ها پاک شوند؟')) return
    clearDemo()
    location.replace(page('/'))
  }
}
document.title = screen.title + ' | میوه‌چین'
document.body.dataset.user = shop.user.id
document.body.append(content)
await import('../public/js/main.js')
if (screen.script === 'planner') await import('../public/js/planner.js')
if (screen.script === 'checkout') await import('../public/js/checkout.js')
if (location.hash === '#help') document.getElementById('help')?.scrollIntoView()
