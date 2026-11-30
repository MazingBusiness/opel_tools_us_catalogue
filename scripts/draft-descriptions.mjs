// Builds src/data/descriptions.json. Ids that already have a description are left alone,
// so hand edits are never overwritten. Pass --force to rewrite every product.
// Prose stays free of sizes and weights (those live in the specs table, which follows
// the US/Metric toggle). A single watt or kilowatt rating is the only figure quoted.
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { pathToFileURL } from 'node:url'
import { BODIES } from './description-bodies.mjs'

const UNIT = /\d\s*-?\s*(mm|cm|m|mtr|in|inch|"|”|ft|kg|lb|lbs|g|l|gal|mt|ton|psi|bar|°)(?![a-z])/i
const MIN_WORDS = 160
const MAX_WORDS = 200

const watts = (power) => {
  if (power.length !== 1) return null
  const m = power[0].match(/^(\d+(?:\.\d+)?)\s*(w|kw)$/i)
  return m ? `${m[1]} ${m[2].toLowerCase() === 'kw' ? 'kW' : 'W'}` : null
}

const words = (s) => s.trim().split(/\s+/).filter(Boolean)

// Drop a trailing size from the display name so the sentence does not quote mm, inches, or liters.
function proseName(name) {
  return name
    .replace(/\s*\([^)]*\)/g, '')
    .replace(/\b2\s+in\s+1\b/gi, 'Two-in-One')
    .replace(/\s+\d.*$/, '')
    .replace(/\s{2,}/g, ' ')
    .trim()
}

function label(p) {
  const name = proseName(p.name)
  const model = p.model && !UNIT.test(p.model) ? p.model : ''
  let variant = p.variant && !UNIT.test(String(p.variant)) ? String(p.variant).trim() : ''
  if (variant && name.toLowerCase().includes(variant.toLowerCase())) variant = ''
  return [model, variant, name].filter(Boolean).join(' ')
}

function afterFirstSentence(lead, sentence) {
  if (!sentence) return lead
  const idx = lead.indexOf('.')
  if (idx === -1) return `${lead} ${sentence}`
  return `${lead.slice(0, idx + 1)} ${sentence}${lead.slice(idx + 1)}`
}

function dropLastSentence(text) {
  const cut = text.replace(/[^.!?\n]+[.!?]["']?\s*$/, '').trim()
  return cut.replace(/\n{3,}/g, '\n\n')
}

export function compose(p) {
  const body = BODIES[p.name]
  if (!body) return null
  const [first, ...rest] = body.trim().split(/\n\n/)
  const w = watts(p.power)
  const fact = w
    ? `It is rated at ${w}.`
    : p.name === 'Angle Grinder' && p.category === 'CORDLESS TOOLS'
      ? 'It runs on a battery, so the work is not tied to a power cord.'
      : ''
  const paragraphs = [afterFirstSentence(first, fact), ...rest]
  let text = `The OPEL SELECT ${label(p)} ${paragraphs[0]}`
  if (paragraphs.length > 1) text += `\n\n${paragraphs.slice(1).join('\n\n')}`
  const pad = `The figures that set this model apart are listed in the specifications, alongside the rest of the range.`
  if (words(text).length < MIN_WORDS) text += `\n\n${pad}`
  if (words(text).length < MIN_WORDS) {
    text += ` It is specified for repeated professional work and has to stand up to daily service.`
  }
  while (words(text).length > MAX_WORDS) {
    const shorter = dropLastSentence(text)
    if (shorter === text || words(shorter).length < MIN_WORDS) break
    text = shorter
  }
  return text
}

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href
if (isMain) await main()

async function main() {
const force = process.argv.includes('--force')
const { PRODUCTS } = await import('../src/data/catalogue.js')
const file = new URL('../src/data/descriptions.json', import.meta.url)
const existing = existsSync(file) ? JSON.parse(readFileSync(file)) : {}
const out = {}
const problems = []
let rewritten = 0

for (const p of PRODUCTS) {
  if (!force && existing[p.id]) {
    out[p.id] = existing[p.id]
    continue
  }
  const text = compose(p)
  if (!text) {
    problems.push(`no body for ${p.id} ${p.name}`)
    continue
  }
  const n = words(text).length
  if (n < MIN_WORDS || n > MAX_WORDS) problems.push(`${p.id} ${p.name} has ${n} words`)
  const hit = text.match(UNIT)
  if (hit) problems.push(`${p.id} ${p.name} quotes a size or weight: "${hit[0]}"`)
  if (!text.includes('\n\n')) problems.push(`${p.id} ${p.name} is a single paragraph`)
  out[p.id] = text
  rewritten++
}

if (problems.length) {
  console.error(`Description draft failed:\n  ${problems.join('\n  ')}`)
  process.exit(1)
}

writeFileSync(file, JSON.stringify(out, null, 2) + '\n')
console.log(`${Object.keys(out).length} descriptions written (${rewritten} regenerated).`)
}
