import { icon, link, escape, number, money, picture } from '../public/js/shared.js'

export function crumbs(...parts) {
  return `<nav class="crumbs" aria-label="مسیر صفحه"><a href="/">خانه</a>
    ${parts.map(part => icon('chevron-left') + part).join('')}</nav>`
}

export function sectionTitle(title, path, text) {
  return `<div class="section-title between"><h2>${title}</h2>
    ${path ? link(path, text + icon('arrow-left'), 'more') : ''}</div>`
}

export function favorite(product, shop) {
  const saved = shop.favorites?.includes(product.id) || false
  return `<button class="favorite square" data-favorite="${product.id}" aria-pressed="${saved}"
      aria-label="علاقه‌مندی، ${product.name}">${icon('heart')}</button>`
}

export function price(product) {
  return `<div class="price">${product.discount ? `<del>${number(product.price)}</del>` : ''}
    <strong>${money(product.salePrice)}</strong></div>`
}

export function cards(list, shop) {
  return `<div class="products">${list.map(p => `
    <article class="product">
      ${favorite(p, shop)}
      ${p.discount ? `<b class="discount">${number(p.discount)}٪</b>` : ''}
      <a class="product-link" href="/fruit/${p.id}">
        ${picture(p.id)}
        <h3>${p.name}</h3>
        <span>${p.unit} · ${p.origin}</span>
      </a>
      <div class="between">${price(p)}<div data-buy="${p.id}"></div></div>
    </article>`).join('')}</div>`
}

export function recipeCard(recipe, match = '') {
  return `<a class="recipe-card" href="/recipe/${recipe.id}">
    ${picture(recipe.id)}
    <div><p>${icon('clock-3')}${number(recipe.minutes)} دقیقه · ${recipe.type}</p>
    <h3>${recipe.title}</h3>${match ? `<b>${match}</b>` : ''}</div>
  </a>`
}

export function infoBanner(title, copy, image) {
  return `<div class="banner ${image}">
    <img alt="" src="/images/${image}.webp">
    <div><h1>${escape(title)}</h1><p>${escape(copy)}</p></div>
  </div>`
}
