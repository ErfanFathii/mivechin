import { byId, calculate } from '../public/js/catalog.js'
import { escape, link, icon, number, date, picture, empty, money } from '../public/js/shared.js'
import { cards, crumbs, sectionTitle } from './components.js'

function phoneInput(value = '') {
  return `<label>شماره موبایل
    <input name="phone" type="tel" dir="ltr" autocomplete="tel" placeholder="09123456789"
      maxlength="11" minlength="11" value="${value}" required>
  </label>`
}

function details(user = {}) {
  return `<label>نام و نام خانوادگی
      <input name="name" autocomplete="name" value="${escape(user.name)}" required minlength="2" maxlength="60">
    </label>${phoneInput(user.phone)}`
}

function password(label, name = 'password', current = false) {
  return `<label>${label}
    <span class="password">
      <input type="password" dir="ltr" name="${name}" required minlength="8" maxlength="128"
        autocomplete="${current ? 'current-password' : 'new-password'}">
      <button class="square" type="button" aria-label="نمایش رمز عبور" data-reveal>${icon('eye')}</button>
    </span>
  </label>`
}

export function auth(mode, next) {
  const register = mode === 'register'
  const reset = mode === 'reset'
  const login = mode === 'login'
  const title = register ? 'ساخت حساب کاربری' : reset ? 'بازیابی رمز عبور' : 'ورود به میوه‌چین'
  const target = '?next=' + encodeURIComponent(next)
  return { title, html: `
    <div class="auth split box">
      <div>
        <img src="/brand.svg" alt="" width="58" height="62">
        <h1>${title}</h1>
        <form data-api="${mode}" method="post" data-next="${escape(next)}">
          ${next.startsWith('/checkout') ? '<p>برای ادامه خرید وارد شوید. سبدتان محفوظ است.</p>' : ''}
          ${reset ? '<p>کد یک‌بارمصرفی را که در بخش امنیت حساب ساخته‌اید، وارد کنید.</p>' : ''}
          ${register ? details() : phoneInput()}
          ${reset ? '<label>کد بازیابی<input name="code" dir="ltr" maxlength="20" required></label>' : ''}
          ${password(login ? 'رمز عبور' : 'رمز عبور جدید (حداقل ۸ نویسه)', 'password', login)}
          ${login ? link('/reset' + target, 'رمز عبور را فراموش کرده‌ام', 'more') : ''}
          <button class="btn primary wide">${login ? 'ورود' : reset ? 'تغییر رمز و ورود' : 'ثبت‌نام'}</button>
          ${login ? link('/register' + target, 'حساب ندارید؟ ثبت‌نام کنید', 'btn text') :
            link('/login' + target, 'بازگشت به ورود', 'btn text')}
        </form>
      </div>
      <img src="/images/citrus.webp" alt="">
    </div>` }
}

const menu = [
  ['home', 'layout-grid', 'پیشخوان'], ['orders', 'package', 'سفارش‌های من'],
  ['baskets', 'bookmark', 'سبدهای ذخیره‌شده'], ['favorites', 'heart', 'علاقه‌مندی‌ها'],
  ['addresses', 'map-pin', 'نشانی‌ها'], ['profile', 'user-round', 'مشخصات فردی'],
  ['security', 'key-round', 'امنیت حساب']
]

// The static build and the account menu must expose the same destinations.
export const accountPaths = menu.map(([id]) => id === 'home' ? 'account' : 'account/' + id)

function demoProfile(shop) {
  return `<form class="box" method="post" data-api="profile" data-next="/account/profile" autocomplete="off">
    <p class="notice">از نام مستعار استفاده کنید. این اطلاعات فقط در همین مرورگر ذخیره می‌شود.</p>
    <label>نام نمایشی
      <input name="name" value="${escape(shop.user.name)}" required minlength="2" maxlength="60">
    </label>
    <div><h3>شماره نمونه</h3><p><bdi dir="ltr">${shop.user.phone}</bdi></p></div>
    <button class="btn primary">ذخیره تغییرات</button>
  </form>`
}

function demoSecurity(shop) {
  return `<form class="box" method="post" data-api="privacy" data-next="/account/security">
    <h2 class="row">${icon('shield-check')} حریم خصوصی در این مرورگر</h2>
    <p>حساب آزمایشی رمز عبور ندارد. تغییر رمز و بازیابی حساب در نسخه محلی فروشگاه در دسترس است.</p>
    <label class="choice">
      <input type="checkbox" name="privateView" ${shop.privateView ? 'checked' : ''}>
      <span><b>مخفی کردن مشخصات هنگام نمایش</b>
        <span>نام در بالای سایت و پنل حساب، و نام و نشانی روی رسیدها پنهان می‌شود. این گزینه دسترسی به اطلاعات را قفل نمی‌کند.</span>
      </span>
    </label>
    <button class="btn primary">ذخیره تنظیمات</button>
  </form>
  <section class="box stack">
    <h3>پاک‌سازی این مرورگر</h3>
    <p>با بازنشانی، تغییرات پروفایل، نشانی‌ها، سفارش‌ها، سبدها و علاقه‌مندی‌های شما حذف می‌شوند.</p>
    <button class="btn danger subtle" data-clear-demo>پاک کردن اطلاعات آزمایشی</button>
  </section>`
}

export function account(shop, section = 'home') {
  const current = menu.find(row => row[0] === section)
  if (!current) return
  const titles = menu.map(([id, image, label], index) => link('/' + accountPaths[index],
    icon(image) + label, section === id ? 'selected' : '')).join('')
  const content = {
    home: dashboard, orders: orders, baskets: saved, addresses: addresses, security: shop.demo ? demoSecurity : security,
    profile: shop.demo ? demoProfile : data => `<form class="box" method="post" data-api="profile">
      ${details(data.user)}<button class="btn primary">ذخیره تغییرات</button></form>`,
    favorites: data => !data.favorites.length ? empty('heart', 'هنوز میوه‌ای ذخیره نکرده‌اید') :
      cards(data.favorites.map(byId), data)
  }
  return { title: current[2], html: `
    ${crumbs('حساب کاربری', current[2])}
    <div class="account-grid">
      <aside class="box">
        <div class="identity row">${icon('circle-user-round')}
          <div><h3>${shop.privateView ? 'حساب من' : escape(shop.user.name)}</h3><p><bdi dir="ltr">${shop.user.phone}</bdi></p></div>
        </div>
        <nav>${titles}${link('/fresh', icon('calendar-days') + 'تقویم تازگی', '')}
          ${shop.demo && section === 'security' ? '' : `<button class="danger" data-logout>${icon('log-out')}خروج از حساب</button>`}
        </nav>
      </aside>
      <section><h1>${current[2]}</h1>${content[section](shop)}</section>
    </div>` }
}

function dashboard(shop) {
  const active = shop.orders.filter(order => !order.canceled)
  const amount = active.reduce((sum, order) => sum + order.total, 0)
  return `<div class="stats">
      <a href="/account/orders"><b>${number(active.length)}</b>سفارش فعال</a>
      <a href="/account/favorites"><b>${number(shop.favorites.length)}</b>میوه محبوب</a>
      <a href="/account/orders"><b>${money(amount)}</b>جمع خریدهای فعال</a>
    </div>
    <a class="strip" href="/fresh">${icon('calendar-days')} تقویم تازگی میوه‌های من ${icon('arrow-left')}</a>
    ${sectionTitle('آخرین سفارش', '/account/orders', 'همه سفارش‌ها')}
    ${orders(shop, 1)}`
}

function orders(shop, limit = shop.orders.length) {
  if (!shop.orders.length) return empty('package', 'هنوز سفارشی ندارید')
  return shop.orders.slice(0, limit).map(order => `
    <a class="record box" href="/orders/${order.id}">
      <div class="between"><h3>سفارش ${number(order.id)}</h3>
        <b class="${order.canceled ? 'danger' : 'positive'}">${order.canceled ? 'لغو شده' : 'ثبت شده'}</b>
      </div>
      <div class="row fruit-line">${order.items.map(i => picture(i.product, i.name)).join('')}</div>
      <div class="between"><p>${date(order.created)}</p><strong>${money(order.total)} ${icon('chevron-left')}</strong></div>
    </a>`).join('')
}

export function receipt(shop, id, success) {
  const order = shop.orders.find(o => o.id === Number(id))
  if (!order) return
  const title = 'سفارش ' + number(order.id)
  return { title, html: `
    ${crumbs(link('/account/orders', 'سفارش‌های من', ''), title)}
    ${success && !order.canceled ? `<div class="strip">${icon('circle-check')} سفارش آزمایشی شما ثبت شد.
      ${link('/fresh', 'برنامه مصرف میوه‌ها ' + icon('arrow-left'), 'more')}</div>` : ''}
    <div class="columns">
      <section class="box">
        <div class="between"><h1>${title}</h1>
          <b class="${order.canceled ? 'danger' : 'positive'}">${order.canceled ? 'لغو شده' : 'ثبت شده'}</b></div>
        <p>تاریخ ثبت ${date(order.created)}</p>
        ${order.items.map(i => `
          <div class="item"><a href="/fruit/${i.product}">${picture(i.product, i.name)}</a>
            <div><h3>${i.name}</h3><p>${number(i.quantity)} × ${i.unit}</p></div>
            <strong>${money(i.price * i.quantity)}</strong></div>`).join('')}
        <div class="between tools">
          <button class="btn primary" data-list="${order.items.map(i => i.product + ':' + i.quantity).join(',')}">خرید مجدد با قیمت روز</button>
          ${order.canceled ? '' : `<button class="btn danger" data-remove="cancel" data-id="${order.id}">لغو سفارش</button>`}
        </div>
      </section>
      <aside class="box stack">
        <h2>اطلاعات تحویل</h2>
        ${shop.privateView ? link('/account/security', icon('eye-off') + ' مشخصات پنهان است · تنظیمات', 'more')
          : `<p>${escape(order.recipient)}<br>${escape(order.destination)}</p>`}
        <p>${date(order.created + 86400000)}، ساعت ${order.slot === 'morning' ? '۹ تا ۱۳' : '۱۶ تا ۲۰'}</p>
        <div class="between">ارسال<span>${order.shipping ? money(order.shipping) : 'رایگان'}</span></div>
        <div class="between"><b>پرداخت در محل</b><strong>${money(order.total)}</strong></div>
        ${link('/fresh', icon('calendar-days') + ' تقویم تازگی', 'btn soft')}
      </aside>
    </div>` }
}

function saved(shop) {
  if (!shop.baskets.length) return empty('bookmark', 'هنوز سبدی ذخیره نکرده‌اید', link('/planner', 'ساخت سبد هوشمند'))
  return shop.baskets.map(basket => {
    const items = basket.product_ids.split(',').map(id => ({ id, quantity: 1 }))
    return `<article class="box record">
      <div class="between"><h2>${escape(basket.title)}</h2>
        <button class="square danger" aria-label="حذف سبد" data-remove="delete-basket" data-id="${basket.id}">${icon('trash-2')}</button></div>
      <div class="row fruit-line">${items.map(i => `<a href="/fruit/${i.id}">${picture(i.id, byId(i.id).name)}</a>`).join('')}</div>
      <div class="between"><p>با ارسال، به قیمت امروز <b>${money(calculate(items).total)}</b></p>
        <button class="btn primary" data-list="${basket.product_ids}">افزودن به سبد</button></div>
    </article>`
  }).join('')
}

function addresses(shop) {
  const rows = shop.addresses.map(a => `<div class="record box">
    <h3>${escape(a.title)}</h3>
    <p>${escape(a.city)}، ${escape(a.street)}</p>
    <div class="between">
      ${link('/address/' + a.id, icon('pencil') + 'ویرایش', 'btn text')}
      <button class="btn danger" data-remove="delete-address" data-id="${a.id}">${icon('trash-2')}حذف</button>
    </div>
  </div>`)
  return rows.join('') + link('/address/new', icon('plus') + 'افزودن نشانی')
}

export function addressForm(shop, id, checkout) {
  const address = id === 'new' ? {} : shop.addresses.find(a => a.id === Number(id))
  if (!address) return
  const back = checkout ? '/checkout' : '/account/addresses'
  const title = address.id ? 'ویرایش نشانی' : 'نشانی جدید'
  return { title, html: `
    ${crumbs(link(back, checkout ? 'تکمیل سفارش' : 'نشانی‌ها', ''), title)}
    <form class="box narrow" method="post" data-api="address" data-next="${back}" ${shop.demo ? 'autocomplete="off"' : ''}>
      <h1>${title}</h1>
      ${shop.demo ? '<p class="notice">برای خرید آزمایشی از نشانی ساختگی استفاده کنید. اطلاعات فقط در این مرورگر می‌ماند.</p>' : ''}
      <input type="hidden" name="id" value="${address.id || ''}">
      <label>عنوان نشانی<input name="title" value="${escape(address.title)}" placeholder="خانه، محل کار و …"
        required minlength="2" maxlength="24"></label>
      <label>شهر<input name="city" value="${escape(address.city)}" autocomplete="${shop.demo ? 'off' : 'address-level2'}"
        required minlength="2" maxlength="40"></label>
      <label>نشانی کامل<textarea name="street" rows="3" autocomplete="${shop.demo ? 'off' : 'street-address'}"
        placeholder="خیابان، کوچه، پلاک و واحد" required minlength="8" maxlength="250">${escape(address.street)}</textarea></label>
      <div class="row"><button class="btn primary">ذخیره نشانی</button>${link(back, 'انصراف', 'btn subtle')}</div>
    </form>` }
}

function security() {
  return `<form class="box" method="post" data-api="password">
      ${password('رمز عبور فعلی', 'current', true)}
      ${password('رمز جدید (حداقل ۸ نویسه)')}
      <p>با تغییر رمز، کد بازیابی قبلی و نشست‌های دیگر باطل می‌شوند.</p>
      <button class="btn primary">تغییر رمز عبور</button>
    </form>
    <form class="box" method="post" data-api="recovery">
      <h2>کد بازیابی یک‌بارمصرف</h2>
      <p>برای بازیابی رمز یک کد بسازید و در جای امن نگه دارید. کد جدید جایگزین کد قبلی می‌شود.</p>
      ${password('رمز عبور فعلی', 'current', true)}
      <button class="btn subtle">ساخت کد بازیابی</button>
      <output hidden></output>
    </form>`
}
