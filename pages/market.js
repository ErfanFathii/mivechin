import { byId, products } from '../public/js/catalog.js'
import { recipes } from '../public/js/recipes.js'
import { icon, number, link, escape, empty } from '../public/js/shared.js'
import { cards, price, favorite, sectionTitle, crumbs, recipeCard } from './components.js'

export function home(shop) {
  const features = [
    ['planner', 'سبد هوشمند', 'متناسب با بودجه و سلیقه‌ات', 'ساخت سبد'],
    ['fresh', 'تقویم تازگی', 'اول کدوم میوه رو بخوریم؟', 'برنامه مصرف'],
    ['kitchen', 'آشپزخانه', 'با میوه‌های خونه چی بسازیم؟', 'دیدن دستورها']
  ]
  return {
    title: 'فروشگاه آنلاین میوه', style: 'home',
    html: `
      <section class="hero">
        <img src="/images/orchard.webp" fetchpriority="high" alt="جعبه‌ای از مرکبات تازه در دست باغدار">
        <div class="hero-copy">
          <div class="eyebrow">${icon('sprout')} از باغ‌های ایران</div>
          <h1>طعم واقعی <em>تازگی</em></h1>
          <p>میوه‌های دست‌چین، از باغ تا درِ خانه شما</p>
          <div class="row">
            ${link('/market', 'خرید میوه' + icon('arrow-left'), 'btn yellow')}
            ${link('/planner', icon('sparkles') + 'ساخت سبد هوشمند', 'btn glass')}
          </div>
        </div>
        <a class="origin" href="/market?category=citrus">${icon('map-pin')} مرکبات شمال ${icon('arrow-up-left')}</a>
      </section>
      <section class="features" aria-label="امکانات میوه‌چین">
        ${features.map(([id, title, copy, cta]) => `
          <a class="feature ${id}" href="/${id}">
            <img src="/images/${id}.webp" alt="">
            <div><h2>${title}</h2><p>${copy}</p><span>${cta} ${icon('arrow-left')}</span></div>
          </a>`).join('')}
      </section>
      ${sectionTitle('دست‌چین امروز', '/market', 'همه میوه‌ها')}
      ${cards(products.slice(0, 4), shop)}
      ${sectionTitle('از آشپزخانه میوه‌چین', '/kitchen', 'همه دستورها')}
      <div class="recipes">${recipes.slice(0, 3).map(r => recipeCard(r)).join('')}</div>`
  }
}

const categories = [
  ['all', 'همه میوه‌ها'], ['seasonal', 'فصلی', 'watermelon'], ['tropical', 'استوایی', 'pineapple'],
  ['citrus', 'مرکبات', 'orange'], ['berries', 'توت‌ها', 'strawberry'], ['orchard', 'باغی', 'apple'],
  ['sale', 'تخفیف‌دار']
]

function normalize(text) {
  return text.replaceAll('ي', 'ی').replaceAll('ك', 'ک').replace(/[\s\u200c\u064B-\u065F]/g, '')
}

export function market(shop, params) {
  const query = (params.get('q') || '').trim().slice(0, 60)
  const category = params.get('category') || 'all'
  const sort = params.get('sort')
  const taste = params.get('taste') || ''
  const list = products.filter(p => {
    const matches = category === 'all' || p.category === category || (category === 'sale' && p.discount)
    return matches && (!taste || p.taste === taste) && normalize(p.name + p.origin).includes(normalize(query))
  })
  if (sort === 'cheap') list.sort((a, b) => a.salePrice - b.salePrice)
  if (sort === 'expensive') list.sort((a, b) => b.salePrice - a.salePrice)
  if (sort === 'discount') list.sort((a, b) => b.discount - a.discount)
  if (sort === 'lasting') list.sort((a, b) => b.days - a.days)
  const choices = categories.map(([key, name, photo]) => {
    const search = new URLSearchParams(params)
    search.set('category', key)
    const image = photo ? `<img src="/images/${photo}.webp" alt="">` : icon(key === 'sale' ? 'badge-percent' : 'layout-grid')
    return link('/market?' + search, image + name, 'chip' + (category === key ? ' active' : ''))
  }).join('')
  const sorts = { default: 'پیشنهاد ما', cheap: 'ارزان‌ترین', expensive: 'گران‌ترین', discount: 'بیشترین تخفیف', lasting: 'ماندگاری بیشتر' }
  return { title: 'بازار میوه', html: `
    ${crumbs('بازار میوه')}
    <div class="between heading"><h1>بازار میوه <small>${number(list.length)} محصول</small></h1>
      ${link('/planner', icon('sparkles') + ' سبدم رو بچین', 'btn soft')}</div>
    <div class="chips">${choices}</div>
    <form class="filters row" data-auto action="/market">
      <input type="hidden" name="category" value="${escape(category)}">
      <input type="hidden" name="q" value="${escape(query)}">
      ${icon('sliders-horizontal')}
      <select aria-label="طعم" name="taste">
        <option value="">همه طعم‌ها</option>
        ${['شیرین', 'ترش', 'ملس'].map(t => `<option ${t === taste ? 'selected' : ''}>${t}</option>`).join('')}
      </select>
      <select name="sort" aria-label="مرتب‌سازی">
        ${Object.entries(sorts).map(([id, title]) => `<option value="${id}" ${id === sort ? 'selected' : ''}>${title}</option>`).join('')}
      </select>
      ${query ? `<span>نتایج «${escape(query)}»</span>` : ''}
      ${query || category !== 'all' || taste || sort ? link('/market', 'حذف فیلترها ' + icon('x'), 'more') : ''}
    </form>
    ${list.length ? cards(list, shop) : empty('search', 'میوه‌ای با این ویژگی‌ها پیدا نشد')}
  ` }
}

export function fruit(shop, id) {
  const p = byId(id)
  if (!p) return
  const ideas = recipes.filter(r => r.fruit[id])
  const similar = products.filter(item => item.id !== id && (item.taste === p.taste || item.category === p.category))
  return { title: p.name, html: `
    ${crumbs(link('/market', 'بازار میوه', ''), p.name)}
    <div class="split product-page">
      <div class="fruit-photo">
        ${favorite(p, shop)}
        <img src="/images/${p.id}.webp" alt="${p.name}">
      </div>
      <section class="fruit-copy">
        <div class="eyebrow">${icon('map-pin')} ${p.origin}</div>
        <h1>${p.name}</h1>
        <p>${p.description}</p>
        <div class="facts">
          <div>${icon('scale')}<span>هر بسته</span><b>${p.unit}</b></div>
          <div>${icon('citrus')}<span>طعم</span><b>${p.taste}</b></div>
          <div>${icon('users-round')}<span>مقدار تقریبی</span><b>${number(p.portions)} سهم</b></div>
        </div>
        <p class="notice">${icon('calendar-days')} اولویت مصرف تا حدود ${number(p.days)} روز بعد از تحویل</p>
        <div class="between">${price(p)}<div data-buy="${p.id}" data-full></div></div>
        ${link('/cart','مشاهده سبد خرید ' + icon('arrow-left'), 'more')}
      </section>
    </div>
    ${ideas.length ? sectionTitle('با این میوه درست کن', '/kitchen', 'آشپزخانه') +
      `<div class="recipes">${ideas.map(r => recipeCard(r)).join('')}</div>` : ''}
    ${sectionTitle('میوه‌های مشابه', '/market', 'بازار میوه')}
    ${cards(similar.slice(0, 4), shop)}` }
}

export function about() {
  return { title: 'درباره میوه‌چین', html: `
    ${crumbs('درباره ما')}
    <article class="box prose">
      <h1>درباره میوه‌چین</h1>
      <p>میوه‌چین یک پروژه دانشگاهی برای خرید به اندازه و مصرف میوه در زمان مناسب است. قیمت‌ها، مبدا محصول و زمان‌های مصرف نمونه‌اند. هیچ پرداخت یا ارسال واقعی انجام نمی‌شود.</p>
      <img src="/images/orchard.webp" alt="">
      <h2 id="help">راهنمای خرید</h2>
      <p>از بازار میوه‌ها را انتخاب کنید یا در سبد هوشمند بودجه و تعداد افراد را وارد کنید. برای ثبت سفارش یک حساب با مشخصات آزمایشی بسازید و نشانی و زمان تحویل را انتخاب کنید.</p>
      <p>بعد از خرید، در تقویم تازگی ترتیب مصرف را ببینید. با ثبت مصرف بسته‌ها، پیشنهادهای آشپزخانه هم تغییر می‌کنند.</p>
      ${link('/planner', 'ساخت سبد هوشمند ' + icon('sparkles'))}
    </article>` }
}
