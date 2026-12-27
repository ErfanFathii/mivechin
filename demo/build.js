import { cpSync, mkdirSync, writeFileSync } from 'node:fs'
import { products } from '../public/js/catalog.js'
import { recipes } from '../public/js/recipes.js'
import { accountPaths } from '../pages/account.js'

// Each URL has a physical document, so refresh and direct links work on Pages.
const base = '/mivechin'
const routes = ['', 'market', 'about', 'cart', 'checkout', 'orders',
  ...accountPaths, 'address/new', 'address/edit', 'planner', 'fresh',
  'schedule', 'kitchen', ...products.map(p => 'fruit/' + p.id),
  ...recipes.map(r => 'recipe/' + r.id)]

for (const folder of ['pages', 'public']) {
  cpSync(folder, '_site/' + folder, { recursive: true,
    filter: file => !file.includes('IRANYekan') })
}
mkdirSync('_site/demo', { recursive: true })
for (const file of ['start.js', 'store.js']) cpSync('demo/' + file, '_site/demo/' + file)
for (const file of ['Lucide-LICENSE.txt', 'Vazirmatn-LICENSE.txt']) cpSync('docs/' + file, '_site/' + file)
mkdirSync('_site/guide', { recursive: true })
cpSync('docs/Build Guide.html', '_site/guide/index.html')
const styles = ['base', 'layout', 'shop', 'tools', 'account']
const shell = `<!doctype html>
<html lang="fa" dir="rtl" data-base="${base}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex">
  <meta name="referrer" content="no-referrer">
  <meta http-equiv="Content-Security-Policy" content="default-src 'self'; object-src 'none'; form-action 'self'; base-uri 'none'">
  <title>میوه‌چین</title>
  <link rel="icon" href="${base}/public/brand.svg">
  ${styles.map(name => '<link rel="stylesheet" href="' + base + '/public/css/' + name + '.css">').join('\n  ')}
  <script type="module" src="${base}/demo/start.js"></script>
</head>
<body>
  <noscript>برای نمایش فروشگاه، جاوااسکریپت مرورگر را فعال کنید.</noscript>
</body>
</html>`
for (const route of routes) {
  mkdirSync('_site/' + route, { recursive: true })
  writeFileSync('_site/' + route + '/index.html', shell)
}
console.log('Built', routes.length, 'Pages routes')
