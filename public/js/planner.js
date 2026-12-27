import { page } from './paths.js'
import { planBasket } from './optimizer.js'
import { byId, calculate } from './catalog.js'
import { money, icon, number, picture, link, escape } from './shared.js'
import { userId, post, notify, errorMessage } from './client.js'

const form = document.querySelector('#preferences')
const output = document.querySelector('#suggestion')
const query = new URLSearchParams(location.search)
let keep = query.getAll('keep').filter(id => byId(id))
let index = Number(query.get('index')) || 0
let results = []
let cheapest

// Restore only values permitted by the controls, including shared links.
for (const name of ['people', 'days', 'taste']) {
  const input = form.elements[name]
  const value = query.get(name)
  if (value && [...form.querySelectorAll('[name=' + name + ']')].some(control =>
    control.value === value || [...(control.options || [])].some(o => o.value === value))) input.value = value
}
if (query.has('budget')) form.elements.budget.value = query.get('budget')
for (const box of form.elements.skip) box.checked = query.getAll('skip').includes(box.value)

function calculatePlans() {
  const fields = new FormData(form)
  const people = Number(fields.get('people'))
  const days = Number(fields.get('days'))
  const budget = Number(fields.get('budget'))
  const excluded = fields.getAll('skip')
  keep = keep.filter(id => !excluded.includes(id))
  document.querySelector('#budget').innerHTML = money(budget)
  document.querySelector('#goal').textContent = 'هدف شما · ' + number(people * days) + ' سهم'
  document.querySelector('#exclusion-count').textContent = excluded.length ? '(' + number(excluded.length) + ')' : ''
  const search = planBasket({ people, days, budget, taste: fields.get('taste'), excluded, keep })
  results = search.candidates
  cheapest = search.cheapest
  render()
}

function comparison() {
  const gap = cheapest?.total - Number(form.elements.budget.value)
  if (!cheapest) return '<p class="notice">با محدودیت‌های فعلی و حداکثر پنج میوه، تأمین تمام سهم‌ها ممکن نیست.</p>'
  if (gap > 0) return `<div class="notice">برای تأمین همه سهم‌ها، حداقل ${money(cheapest.total)} لازم است.
      <button class="btn text" data-raise>تنظیم بودجه · ${money(gap)} بیشتر لازم است</button></div>`

  const option = (plan, label) => {
    const position = results.indexOf(plan)
    return `<button data-choose="${position}" aria-pressed="${index === position}">
      <b>${label}</b><strong>${money(plan.total)}</strong>
      <span>${number(plan.portions)} سهم · ${number(plan.products.length)} نوع میوه</span>
    </button>`
  }
  if (cheapest === results[0]) {
    return `<button class="btn soft wide" data-choose="0">پیشنهاد اول، ارزان‌ترین سبد کامل · ${money(cheapest.total)}</button>`
  }
  return `<div class="compare">${option(results[0], 'طبق سلیقه شما')}${option(cheapest, 'اقتصادی‌ترین')}</div>`
}

function row(product) {
  const pinned = keep.includes(product.id)
  return `<div class="item planner-item">
    <a href="${page('/fruit/' + product.id)}">${picture(product.id, product.name)}</a>
    <div><h3>${product.name}</h3>
      <p>${product.unit} · ${number(product.portions)} سهم · ${product.taste}</p>
    </div>
    <strong>${money(product.salePrice)}</strong>
    <button class="square pin" data-keep="${product.id}" aria-pressed="${pinned}"
      aria-label="ثابت نگه داشتن ${product.name}" title="ثابت نگه داشتن">${icon('lock-keyhole')}</button>
    <button class="square" data-skip="${product.id}" aria-label="حذف ${product.name}" title="حذف و پیشنهاد دوباره">${icon('x')}</button>
  </div>`
}

function render() {
  if (!results[index]) index = 0
  const params = new URLSearchParams(new FormData(form))
  keep.forEach(id => params.append('keep', id))
  params.set('index', index)
  history.replaceState(null, '', page('/planner?' + params))
  const plan = results[index]
  if (!plan) {
    output.innerHTML = `<div class="empty">${icon('shopping-basket')}
      <h2>ترکیبی با این شرایط پیدا نشد</h2>${comparison()}
      <button class="btn soft" data-again>بازنشانی تنظیمات</button></div>`
    return
  }
  const ids = plan.products.map(p => p.id)
  const { shipping, total } = calculate(ids.map(id => ({ id, quantity: 1 })))
  const title = 'سبد ' + number(Number(form.elements.days.value)) + ' روزه من'
  output.innerHTML = `
    <div class="between">
      <h2 class="row">${icon('sparkles')} پیشنهاد میوه‌چین</h2>
      <button class="btn text" data-next-plan ${results.length < 2 ? 'disabled' : ''}>${icon('shuffle')}ترکیب بعدی</button>
    </div>
    ${comparison()}
    <div class="between">
      <p class="hint">با قفل، میوه دلخواهتان را ثابت نگه دارید.</p>
      ${link('/schedule?' + params, icon('calendar-range') + ' برنامه روزانه این سبد ' + icon('arrow-left'), 'more')}
    </div>
    ${plan.products.map(row).join('')}
    <div class="plan-result">
      <span>${number(plan.portions)} سهم از ${number(ids.length)} نوع میوه</span>
      <b>${money(total)}</b>
    </div>
    <p class="hint">شامل ${shipping ? money(shipping) + ' ارسال' : 'ارسال رایگان'} · ${money(Number(form.elements.budget.value) - total)} بودجه باقی‌مانده</p>
    ${plan.shortfall ? `<p class="notice">این سبد ${number(plan.shortfall)} سهم کمتر از هدف شماست.</p>` : ''}
    <div class="row tools">
      <button class="btn primary" data-list="${ids.join(',')}">${icon('shopping-basket')} افزودن به سبد</button>
      <button class="square subtle" data-save aria-label="ذخیره سبد" title="ذخیره سبد">${icon('bookmark')}</button>
      <button class="square subtle" data-share aria-label="کپی لینک برنامه" title="کپی لینک برنامه">${icon('share-2')}</button>
    </div>
    <div id="save-form" hidden>
      ${userId ? `<form class="row" id="name-basket"><input aria-label="نام سبد" name="title" value="${escape(title)}" minlength="2" maxlength="48" required>
        <button class="btn primary">ذخیره</button></form>` :
        link('/login?next=' + encodeURIComponent(location.pathname + location.search), 'ورود برای ذخیره در حساب', 'btn soft')}
    </div>`
}

form.oninput = () => { index = 0; calculatePlans() }
form.onreset = () => {
  keep = []
  index = 0
  setTimeout(calculatePlans, 0)
}
output.onclick = async event => {
  const button = event.target.closest('button')
  if (!button) return
  const data = button.dataset
  if ('again' in data) form.reset()
  if ('choose' in data) {
    index = Number(data.choose)
    render()
  }
  if ('raise' in data) {
    const slider = form.elements.budget
    slider.value = Math.ceil(cheapest.total / slider.step) * slider.step
    index = 0
    calculatePlans()
    index = results.indexOf(cheapest)
    render()
  }
  if ('nextPlan' in data) {
    index = (index + 1) % results.length
    render()
  }
  if (data.keep) {
    const current = results[index]
    keep = keep.includes(data.keep) ? keep.filter(id => id !== data.keep) : [...keep, data.keep]
    const ids = current.products.map(p => p.id).join()
    calculatePlans()
    index = results.findIndex(plan => plan.products.map(p => p.id).join() === ids)
    render()
  }
  if (data.skip) {
    for (const box of form.elements.skip) if (box.value === data.skip) box.checked = true
    index = 0
    calculatePlans()
  }
  if ('save' in data) {
    const area = document.querySelector('#save-form')
    area.hidden = !area.hidden
    if (!area.hidden) area.querySelector('input, a').focus()
  }
  if ('share' in data) {
    try {
      await navigator.clipboard.writeText(location.href)
      notify('لینک این برنامه کپی شد')
    } catch { window.prompt('لینک این برنامه', location.href) }
  }
}

output.onsubmit = async event => {
  event.preventDefault()
  const ids = results[index].products.map(p => p.id)
  const title = new FormData(event.target).get('title')
  try {
    await post('save-basket', { title, ids })
    location.href = page('/account/baskets')
  } catch (error) { errorMessage(error) }
}
calculatePlans()
