import { test, expect } from 'vitest'
import { dishes, ingredients } from '../../src/recipes'
test('菜谱唯一且用量有效', () => {
  expect(new Set(dishes.map((d) => d.id)).size).toBe(dishes.length)
  for (const d of dishes) {
    expect(d.ingredients.every(([name, n, u]) => name && n > 0 && u)).toBe(true)
    expect(d.prep[1] * d.finish[1]).toBeGreaterThan(0)
  }
  expect(ingredients(['egg', 'soup'], 2)).toContainEqual(['鸡蛋', 4, '个'])
})
