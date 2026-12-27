import { products, shippingFor } from './catalog.js'

// Try one pack of each distinct fruit, up to five types. For 16 products
// this visits 6,884 combinations, small enough to run while a slider moves.
export function planBasket({ people, days, budget, taste, excluded = [], keep = [] }) {
  const target = people * days
  const allowed = products.filter(p => !excluded.includes(p.id))
  const candidates = []
  let cheapest = null

  function visit(start, basket, subtotal, portions) {
    const total = subtotal + shippingFor(subtotal)
    if (basket.length && keep.every(id => basket.some(p => p.id === id))) {
      const match = basket.filter(p => p.taste === taste).length
      const variety = new Set(basket.map(p => p.category)).size
      const shortfall = Math.max(0, target - portions)
      const extra = Math.max(0, portions - target)
      // Cover the target first, then reward the preferred taste and variety.
      // Charge a small penalty for buying more than the household needs.
      const preference = taste === 'mix' ? variety * 4 : 12 * match / basket.length
      const score = preference + variety * 2 - shortfall * 200 - extra * 5
      const plan = { products: basket, portions, total, score, shortfall }
      // Keep the minimum cost even when it is above the budget. It lets us
      // explain the shortfall without putting an unaffordable plan in the cart.
      if (!shortfall && (!cheapest || total < cheapest.total)) cheapest = plan
      if (total <= budget) candidates.push(plan)
    }
    if (basket.length === 5) return
    for (let i = start; i < allowed.length; i++) {
      const fruit = allowed[i]
      visit(i + 1, [...basket, fruit], subtotal + fruit.salePrice, portions + fruit.portions)
    }
  }

  visit(0, [], 0, 0)
  candidates.sort((a, b) => b.score - a.score || a.total - b.total)
  return { candidates, cheapest }
}
