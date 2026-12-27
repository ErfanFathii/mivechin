import { escape, icon, link } from '../public/js/shared.js'
import { crumbs } from './components.js'

export function cart() {
  return { title: 'سبد خرید', script: 'checkout', html: `
    ${crumbs('سبد خرید')}
    <div class="between heading"><h1>سبد خرید</h1>${link('/market', 'ادامه خرید ' + icon('arrow-left'), 'more')}</div>
    <div id="cart"></div>` }
}

export function checkout(shop) {
  const addresses = shop.addresses.map((a, i) => `
    <label class="choice">
      <input type="radio" name="address" value="${a.id}" required ${i === 0 ? 'checked' : ''}>
      <span><b>${escape(a.title)}</b><span>${escape(a.city)}، ${escape(a.street)}</span></span>
    </label>`).join('')
  return { title: 'تکمیل سفارش', script: 'checkout', html: `
    ${crumbs(link('/cart', 'سبد خرید', ''), 'تکمیل سفارش')}
    <h1 class="heading">تکمیل سفارش</h1>
    <form class="columns" id="checkout" method="post">
      <section class="box stack">
        <h2>نشانی تحویل</h2>
        <p>${escape(shop.user.name)} · ${shop.user.phone}</p>
        ${addresses}
        ${link('/address/new?from=checkout', icon('plus') + 'افزودن نشانی', 'btn subtle')}
        <h2>زمان تحویل</h2>
        <label class="choice"><input type="radio" name="slot" value="morning" checked>فردا، ساعت ۹ تا ۱۳</label>
        <label class="choice"><input type="radio" name="slot" value="evening">فردا، ساعت ۱۶ تا ۲۰</label>
      </section>
      <aside class="box stack">
        <h2>خلاصه سفارش</h2>
        <div id="summary"></div>
        <p class="notice">${icon('info')}پرداخت در محل · این سفارش آزمایشی است و ارسال واقعی ندارد.</p>
        <button class="btn primary wide" ${addresses ? '' : 'disabled'}>ثبت نهایی سفارش</button>
        ${link('/cart', 'ویرایش سبد', 'btn text')}
      </aside>
    </form>` }
}
