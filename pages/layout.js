import { icon, link, escape } from '../public/js/shared.js'

const logo = '<a class="brand" href="/"><img src="/brand.svg" alt="" width="42" height="45">میوه‌چین</a>'
const navigation = [
  ['/', 'خانه', 'house'], ['/market', 'بازار میوه', 'store'], ['/planner', 'سبد هوشمند', 'sparkles'],
  ['/fresh', 'تقویم تازگی', 'calendar-days'], ['/kitchen', 'آشپزخانه', 'chef-hat']
]

function nav(path) {
  let active = path
  if (path.startsWith('/fruit/')) active = '/market'
  if (path.startsWith('/recipe/')) active = '/kitchen'
  if (path === '/schedule') active = '/planner'
  return navigation.map(([url, name, symbol]) => `
    <a href="${url}" ${url === active ? 'aria-current="page"' : ''}>
      ${icon(symbol)}<span>${name}</span>
    </a>`).join('')
}

export function layout(page, shop, url) {
  const { user } = shop
  const name = user ? (shop.privateView ? 'حساب من' : escape(user.name.split(' ')[0])) : 'ورود و ثبت‌نام'
  const query = escape(url.searchParams.get('q') || '')
  return `<!doctype html>
<html lang="fa" dir="rtl">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#ffffff">
  <title>${escape(page.title)} | میوه‌چین</title>
  <link rel="icon" href="/brand.svg">
  <link rel="stylesheet" href="/css/base.css">
  <link rel="stylesheet" href="/css/layout.css">
  <link rel="stylesheet" href="/css/shop.css">
  <link rel="stylesheet" href="/css/tools.css">
  <link rel="stylesheet" href="/css/account.css">
  <script type="module" src="/js/main.js"></script>
  ${page.script ? `<script type="module" src="/js/${page.script}.js"></script>` : ''}
</head>
<body data-user="${user?.id || ''}">
  <a class="skip" href="#main">رفتن به محتوا</a>
  <header class="site-header">
    <div class="wrap header-inner">
      ${logo}
      <nav class="navigation">${nav(url.pathname)}</nav>
      <form class="search" role="search" action="/market">
        <button aria-label="جستجو">${icon('search')}</button>
        <input type="search" name="q" placeholder="جستجوی میوه…" value="${query}" aria-label="نام میوه" maxlength="60">
      </form>
      <div class="actions">
        <button class="square search-toggle" aria-label="جستجو" aria-expanded="false">${icon('search')}</button>
        <a class="account-link" href="/account" aria-label="حساب کاربری">${icon('user-round')}<span>${name}</span></a>
        <a href="/cart" class="cart-icon square" aria-label="سبد خرید">${icon('shopping-basket')}<b id="count">۰</b></a>
      </div>
    </div>
  </header>
  <main id="main" class="wrap ${page.style || ''}">${page.html}</main>
  <footer>
    <div class="wrap">
      <div>${logo}<p>پروژه دانشگاهی فروشگاه میوه · خرید آزمایشی</p></div>
      <div><h3>خرید میوه</h3>${link('/market', 'بازار میوه', '')}${link('/market?category=sale', 'پیشنهادهای ویژه', '')}
        ${link('/account/orders', 'پیگیری سفارش', '')}</div>
      <div><h3>خدمات میوه‌چین</h3>${link('/planner', 'سبد هوشمند', '')}${link('/fresh', 'تقویم تازگی', '')}
        ${link('/kitchen', 'آشپزخانه', '')}</div>
      <div><h3>راهنما</h3>${link('/about', 'درباره ما', '')}${link('/about#help', 'راهنمای خرید', '')}
        ${link('/account', 'حساب من', '')}</div>
    </div>
  </footer>
  <nav class="bottom-nav" aria-label="صفحات فروشگاه">${nav(url.pathname)}</nav>
  <div id="toast" role="status" hidden></div>
</body>
</html>`
}
