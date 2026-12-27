import { page, asset } from './paths.js'

// Formatting functions can run in both Node and the browser.
export const number = value => value.toLocaleString('fa-IR')
export const money = value => `${number(value)} <small>تومان</small>`
export const icon = name => `<svg class="icon" aria-hidden="true"><use href="${asset('/icons.svg')}#${name}"/></svg>`
export const picture = (id, alt = '') => `<img src="${asset('/images/' + id + '.webp')}" alt="${alt}" loading="lazy">`
export const date = time => new Date(time).toLocaleDateString('fa-IR', { day: 'numeric', month: 'long', year: 'numeric' })

export function escape(text = '') {
  return String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;')
}

export function link(url, label, style = 'btn primary') {
  return `<a class="${style}" href="${escape(page(url))}">${label}</a>`
}

export function empty(symbol, title, action = link('/market', 'بازار میوه')) {
  return `<section class="empty">${icon(symbol)}<h2>${title}</h2>${action}</section>`
}

export function totals({ subtotal, savings, shipping, total }) {
  return `<div class="totals">
    <div>قیمت کالاها <span>${money(subtotal + savings)}</span></div>
    ${savings ? `<div class="positive">سود شما <span>${money(savings)}</span></div>` : ''}
    <div>هزینه ارسال <span>${shipping ? money(shipping) : 'رایگان'}</span></div>
    <div class="sum">مبلغ پرداختی <b>${money(total)}</b></div>
  </div>`
}
