import { products, byId } from '../public/js/catalog.js'
import { recipes, shoppingList } from '../public/js/recipes.js'
import { icon, picture, link, escape, date, empty, number } from '../public/js/shared.js'
import { crumbs, infoBanner, recipeCard, sectionTitle } from './components.js'

export function planner() {
  const pills = ['ترکیبی', 'شیرین', 'ترش', 'ملس'].map((name, i) => `
    <label><input type="radio" name="taste" value="${i ? name : 'mix'}" ${!i ? 'checked' : ''}><span>${name}</span></label>`)
  return { title: 'سبد هوشمند', script: 'planner', html: `
    ${crumbs('سبد هوشمند')}
    ${infoBanner('سبد هوشمند', 'برای هر نفر، روزی یک سهم میوه در نظر می‌گیریم.', 'planner')}
    <div class="split planner-page">
      <form class="box stack" id="preferences">
        <h2 class="row">${icon('sliders-horizontal')} سلیقه شما</h2>
        <div class="pair">
          <label>تعداد نفرات
            <select name="people">${[1,2,3,4,5,6].map(n => `<option value="${n}" ${n === 3 ? 'selected' : ''}>${number(n)} نفر</option>`).join('')}</select>
          </label>
          <label>برای چند روز؟
            <select name="days">${[1,2,3,4,5,6,7].map(n => `<option value="${n}" ${n === 5 ? 'selected' : ''}>${number(n)} روز</option>`).join('')}</select>
          </label>
        </div>
        <label><span class="between">بودجه با ارسال <b id="budget"></b></span>
          <input type="range" min="100000" max="1800000" step="500" value="550000" name="budget">
        </label>
        <fieldset><legend>چه طعمی دوست دارید؟</legend><div class="pills">${pills.join('')}</div></fieldset>
        <details id="exclude">
          <summary>میوه‌هایی که نمی‌خواهم <span id="exclusion-count"></span></summary>
          <div class="omit">${products.map(p => `<label><input type="checkbox" name="skip" value="${p.id}">${p.name}</label>`).join('')}</div>
        </details>
        <div class="between"><span id="goal"></span><button class="btn text" type="reset">${icon('rotate-ccw')}بازنشانی</button></div>
        <a href="#suggestion" class="btn primary jump">دیدن پیشنهاد</a>
      </form>
      <section id="suggestion" class="box"></section>
    </div>
    <details class="box explain"><summary>این پیشنهاد چطور ساخته می‌شود؟</summary>
      <p>تا پنج نوع میوه، از هر نوع یک بسته، بررسی می‌شود. از میان ترکیب‌های در بودجه، اول تأمین تعداد سهم‌ها مهم است، سپس طعم، تنوع و کمتر بودن مقدار اضافه. در امتیاز برابر، سبد ارزان‌تر جلوتر است. تعداد سهم‌ها تقریبی است. بودجه فقط برای همین ترکیب است.</p>
    </details>` }
}

const oneDay = 86400000

// The simulated delivery is the day after ordering. Sort the remaining
// packs by their suggested use date so a shopper knows what to pick first.
export function inventory(orders = []) {
  const packs = []
  const stock = {}
  for (const order of orders) {
    if (order.canceled) continue
    for (const item of order.items) {
      const fruit = byId(item.product)
      const left = item.quantity - item.used
      stock[fruit.id] = (stock[fruit.id] || 0) + left
      const useBy = order.created + (1 + fruit.days) * oneDay
      packs.push({ order: order.id, fruit, left, used: item.used, useBy })
    }
  }
  packs.sort((a, b) => a.useBy - b.useBy)
  return { packs, stock }
}

function rankedRecipes(stock) {
  return recipes.map(recipe => {
    const ids = Object.keys(recipe.fruit)
    const have = ids.filter(id => stock[id]).length
    return { recipe, have, count: ids.length }
  }).sort((a, b) => b.have / b.count - a.have / a.count)
}

function packRow({ fruit, left, order, used, useBy }) {
  const change = (step, text) => `<button data-consume="${step}" data-order="${order}" data-product="${fruit.id}"
      class="btn ${step === 1 ? 'soft' : 'text'}">${text}</button>`
  return `<article class="item" data-day="${date(useBy)}">
      <a href="/fruit/${fruit.id}">${picture(fruit.id, fruit.name)}</a>
      <div>
        <h3>${fruit.name}</h3>
        <p>${number(left)} بسته باقی مانده · <a href="/orders/${order}">سفارش ${number(order)}</a></p>
        ${left ? `<b>${icon('calendar-days')} ${date(useBy)}</b>` : '<b>مصرف شد</b>'}
      </div>
      <div class="pack-actions">
        ${left ? change(1, icon('check') + 'یک بسته مصرف شد') : ''}
        ${used ? change(-1, icon('undo-2') + 'برگرداندن') : ''}
      </div>
    </article>`
}

function calendar(list, now) {
  const cells = []
  for (let offset = 0; offset < 14; offset++) {
    const time = new Date(now + offset * oneDay)
    const label = date(time)
    const day = time.toLocaleDateString('fa-IR', { day: 'numeric', month: 'short' })
    const weekday = offset ? time.toLocaleDateString('fa-IR', { weekday: 'short' }) : 'امروز'
    const items = list.filter(entry => date(entry.useBy) === label)
    const preview = items.length ? picture(items[0].fruit.id) : ''
    const others = items.length > 1 ? '+' + number(items.length - 1) : ''
    cells.push(`<button data-date="${label}" aria-pressed="false" ${items.length ? '' : 'disabled'}>
      <small>${weekday}</small><b>${day}</b><span>${preview}${others}</span></button>`)
  }
  return `<div class="calendar">${cells.join('')}</div>`
}

export function freshness(shop) {
  const { packs, stock } = inventory(shop.orders)
  const remaining = packs.filter(p => p.left)
  const finished = packs.filter(p => !p.left)
  const suggested = rankedRecipes(stock).filter(r => r.have).slice(0, 3)
  const guest = !shop.user
  const now = Date.now()
  const example = ['strawberry', 'banana', 'orange', 'apple'].map(byId)
    .map(fruit => ({ fruit, useBy: now + (fruit.days + 1) * oneDay }))
  const demo = example.map(({fruit, useBy}) => `
    <div class="item" data-day="${date(useBy)}">${picture(fruit.id)}
      <div><h3>${fruit.name}</h3><p>تا حدود ${number(fruit.days)} روز بعد از تحویل</p></div>
      <b>${date(useBy)}</b>
    </div>`).join('')
  return { title: 'تقویم تازگی', html: `
    ${crumbs('تقویم تازگی')}
    ${infoBanner('تقویم تازگی', 'از میوه‌هایی شروع کنید که زودتر تازگی خود را از دست می‌دهند.', 'fresh')}
    <div class="columns">
      <section class="box">
        <div class="between">
          <h2>${packs.length ? 'برنامه دو هفته آینده' : 'نمونه برنامه مصرف'}</h2>
          <button class="btn text" data-date="" aria-pressed="true">همه روزها</button>
        </div>
        ${calendar(packs.length ? remaining : example, now)}
        <p class="hint" id="day-label" aria-live="polite">برای دیدن میوه‌های هر روز، روی تاریخ آن بزنید.</p>
        ${packs.length ? `
          ${remaining.map(packRow).join('') || '<p>تمام بسته‌ها را مصرف کرده‌اید.</p>'}
          ${finished.length ? `<details><summary>مصرف شده‌ها (${number(finished.length)})</summary>${finished.map(packRow).join('')}</details>` : ''}`
          : demo}
      </section>
      <aside class="box stack">
        <h2>${packs.length ? 'برنامه من' : 'تقویم شخصی شما'}</h2>
        <p>${packs.length ? 'با ثبت هر بسته مصرف‌شده، موجودی شما در آشپزخانه به‌روز می‌شود.' : 'وقتی سفارش ثبت کنید، اینجا برنامه مخصوص خرید خود را می‌بینید.'}</p>
        <p>مبنای محاسبه، روز بعد از ثبت سفارش است. تاریخ‌ها برآورد کیفیت در این نسخه آزمایشی‌اند و تاریخ انقضا نیستند.</p>
        ${guest ? link('/login?next=/fresh', 'ورود به حساب') : link('/planner', 'ساخت سبد بعدی')}
        ${link('/kitchen', icon('chef-hat') + 'آشپزی با موجودی من', 'btn soft')}
      </aside>
    </div>
    ${suggested.length ? sectionTitle('با میوه‌های من', '/kitchen', 'آشپزخانه') +
      `<div class="recipes">${suggested.map(x => recipeCard(x.recipe, x.have === x.count ? 'همه میوه‌ها را دارید' : number(x.count - x.have) + ' نوع میوه کم دارید')).join('')}</div>` : ''}` }
}

export function kitchen(shop, params) {
  const { stock } = inventory(shop.orders)
  const filter = params.get('type') || 'همه'
  const types = ['همه', 'با موجودی من', 'نوشیدنی', 'صبحانه', 'سالاد']
  const visible = rankedRecipes(stock).filter(({ recipe, have }) =>
    filter === 'همه' || recipe.type === filter || (filter === types[1] && have > 0))
  const items = visible.map(({recipe, have, count}) =>
    recipeCard(recipe, have ? `${number(have)} از ${number(count)} نوع میوه را دارید` : '')).join('')
  return { title: 'آشپزخانه', html: `
    ${crumbs('آشپزخانه')}
    ${infoBanner('آشپزخانه میوه‌چین', 'دستورهایی که با میوه‌های شما جورترند، اول نمایش داده می‌شوند.', 'kitchen')}
    <div class="chips">
      ${types.map(t => link('/kitchen?type=' + encodeURIComponent(t), t, 'chip' + (t === filter ? ' active' : ''))).join('')}
    </div>
    <div class="recipes">${items || empty('chef-hat', 'فعلاً دستوری با موجودی شما پیدا نشد', link('/fresh', 'تقویم تازگی'))}</div>` }
}

export function recipePage(shop, id, params) {
  const recipe = recipes.find(r => r.id === id)
  if (!recipe) return
  const { stock } = inventory(shop.orders)
  const guests = Math.min(8, Math.max(1, parseInt(params.get('people')) || 2))
  const ingredients = shoppingList(recipe, guests, stock)
  const missing = ingredients.filter(item => item.missing).map(item => item.id + ':' + item.missing)
  const labels = ingredients.map(({id, grams, missing}) => `
    <li><a href="/fruit/${id}">${picture(id)} ${byId(id).name}</a>
      <span>${number(grams)} گرم</span><small>${missing ? number(missing) + ' بسته نیاز دارید' : 'در خانه دارید'}</small></li>`)
  return { title: recipe.title, html: `
    ${crumbs(link('/kitchen', 'آشپزخانه', ''), recipe.title)}
    <div class="split recipe-page">
      <img class="dish" src="/images/${recipe.id}.webp" alt="${recipe.title}">
      <section class="stack">
        <div class="eyebrow">${icon('clock-3')}${number(recipe.minutes)} دقیقه · ${recipe.type}</div>
        <h1>${recipe.title}</h1>
        <form data-auto class="row">
          <label>مقدار مواد برای <select name="people">
            ${Array.from({ length: 8 }, (_, i) => `<option value="${i+1}" ${i+1 === guests ? 'selected' : ''}>${number(i+1)} نفر</option>`).join('')}
          </select></label>
        </form>
        <ul class="ingredients">${labels.join('')}</ul>
        <p>مواد دیگر · ${recipe.extras.map(([name, amount, unit]) => name + ' ' + number(amount * guests) + ' ' + unit).join('، ')}</p>
        ${missing.length ? `<button class="btn primary" data-missing data-list="${missing.join(',')}">${icon('shopping-basket')} افزودن میوه‌های کسری</button>` :
          link('/fresh', 'همه میوه‌ها را دارید · مشاهده تقویم', 'btn soft')}
        <p class="hint">تعداد بسته بر اساس موجودی تقویم برآورد می‌شود. هنگام افزودن، بسته‌های داخل سبد هم محاسبه می‌شوند.</p>
      </section>
    </div>
    <article class="box prose method"><h2>طرز تهیه</h2>
      <ol>${recipe.steps.map(step => `<li>${step}</li>`).join('')}</ol>
    </article>` }
}
