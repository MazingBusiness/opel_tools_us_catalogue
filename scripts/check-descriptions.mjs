// Fails when a product has no description, a description key matches no product,
// a description is outside 150–220 words, or a description quotes a size or weight
// (those belong in the specs table, which follows the US/Metric toggle).
import { readFileSync } from 'node:fs'

const products = JSON.parse(readFileSync(new URL('../src/data/products.json', import.meta.url)))
const descriptions = JSON.parse(readFileSync(new URL('../src/data/descriptions.json', import.meta.url)))
const ids = new Set(products.map((p) => p.id))
const UNIT = /\d\s*-?\s*(mm|cm|m|mtr|in|inch|"|”|ft|kg|lb|lbs|g|l|gal|mt|ton|psi|bar|°)(?![a-z])/i
const words = (text) => text.trim().split(/\s+/).filter(Boolean)
const problems = []

for (const id of ids) if (!descriptions[id]?.trim()) problems.push(`${id} has no description`)
for (const [id, text] of Object.entries(descriptions)) {
  if (!ids.has(id)) problems.push(`description key ${id} matches no product`)
  if (typeof text !== 'string') {
    problems.push(`description ${id} is not text`)
    continue
  }
  const n = words(text).length
  if (n < 150) problems.push(`description ${id} has ${n} words, under 150`)
  if (n > 220) problems.push(`description ${id} has ${n} words, over 220`)
  if (UNIT.test(text)) problems.push(`description ${id} quotes a size or weight: "${text.match(UNIT)[0]}"`)
}

if (problems.length) {
  console.error(`Description check failed:\n  ${problems.join('\n  ')}`)
  process.exit(1)
}
console.log(`Descriptions OK: ${ids.size} products.`)
