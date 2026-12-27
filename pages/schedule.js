import { planBasket } from '../public/js/optimizer.js'
import { number, date, picture, icon, link, money, empty } from '../public/js/shared.js'
import { crumbs } from './components.js'

// Use the shortest quality windows first. Work on a copy so a preview
// never changes the catalog, shopping cart or the customer's actual stock.
export function allocateDays(products, people, days) {
  const available = products.map(fruit => ({ fruit, left: fruit.portions }))
  available.sort((a, b) => a.fruit.days - b.fruit.days)
  const schedule = []
  let missing = 0

  for (let day = 0; day < days; day++) {
    const portions = []
    for (let person = 0; person < people; person++) {
      const pack = available.find(p => p.left > 0 && day <= p.fruit.days)
      if (pack) {
        portions.push(pack.fruit)
        pack.left--
      } else {
        portions.push(null)
        missing++
      }
    }
    schedule.push(portions)
  }
  return { schedule, missing, leftovers: available.filter(p => p.left) }
}

function dayRow(portions, index) {
  const day = Date.now() + (index + 1) * 86400000
  const weekday = new Date(day).toLocaleDateString('fa-IR', { weekday: 'long' })
  const slots = portions.map(fruit => fruit
    ? link('/fruit/' + fruit.id, picture(fruit.id, fruit.name), 'portion')
    : '<span class="portion vacant" aria-label="سهم خالی">' + icon('minus') + '</span>')
  const names = new Set(portions.map(fruit => fruit?.name || 'سهم خالی'))
  return `<div class="daily">
    <div><h3>${weekday}</h3><span>${date(day)}</span></div>
    <div class="slots">${slots.join('')}</div>
    <span>${[...names].join('، ')}</span>
  </div>`
}

function bounded(value, max, fallback) {
  const n = Number(value)
  return Number.isInteger(n) && n > 0 && n <= max ? n : fallback
}

export function preview(params) {
  const people = bounded(params.get('people'), 6, 3)
  const days = bounded(params.get('days'), 7, 5)
  const budget = bounded(params.get('budget'), 1800000, 550000)
  const taste = params.get('taste') || 'mix'
  const { candidates } = planBasket({
    people, days, budget, taste,
    keep: params.getAll('keep'), excluded: params.getAll('skip')
  })
  const plan = candidates[Number(params.get('index')) || 0]
  const edit = '/planner?' + params
  const title = 'برنامه روزانه سبد'
  if (!plan) return { title, html: empty('calendar-days', 'سبدی برای نمایش پیدا نشد', link(edit, 'ویرایش سبد')) }

  const { schedule, missing, leftovers } = allocateDays(plan.products, people, days)
  const target = people * days
  const extra = leftovers.reduce((sum, pack) => sum + pack.left, 0)
  return { title, style: 'schedule', html: `
    ${crumbs(link(edit, 'سبد هوشمند', ''), title)}
    <div class="heading between">
      <h1>برنامه ${number(days)} روزه برای ${number(people)} نفر</h1>
      <button class="btn subtle" data-print>${icon('clipboard-list')} چاپ برنامه</button>
    </div>
    <div class="columns">
      <section class="box">
        <h2 class="row">${icon('calendar-range')} از روز تحویل</h2>
        <p class="hint">هر تصویر یک سهم تقریبی است. میوه‌هایی که زودتر تازگی خود را از دست می‌دهند، جلوتر قرار می‌گیرند.</p>
        ${schedule.map(dayRow).join('')}
      </section>
      <aside class="box stack">
        <div>
          <h2>${number(target - missing)} از ${number(target)} سهم</h2>
          <progress value="${target - missing}" max="${target}"></progress>
        </div>
        ${missing ? `<p class="notice">${number(missing)} سهم در بازه تازگی پیشنهادی تأمین نمی‌شود.</p>` : ''}
        ${extra ? `<div><h3>${number(extra)} سهم خارج از برنامه</h3>
          ${leftovers.map(p => `<p>${p.fruit.name} · ${number(p.left)} سهم</p>`).join('')}</div>` : ''}
        <div class="between"><b>جمع با ارسال</b><strong>${money(plan.total)}</strong></div>
        <button class="btn primary" data-list="${plan.products.map(p => p.id).join(',')}">${icon('shopping-basket')} افزودن به سبد</button>
        ${link(edit, icon('sliders-horizontal') + ' ویرایش پیشنهاد', 'btn soft')}
        <p class="hint">این برنامه پیش‌نمایش است. بعد از خرید، موجودی خود را در تقویم تازگی می‌بینید.</p>
      </aside>
    </div>` }
}
