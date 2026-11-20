// One-off drafter for src/data/descriptions.json. Writes only ids that have no description yet,
// so hand edits in descriptions.json are never overwritten. Not part of the build.
// Text stays unit-free (sizes live in the specs table, which follows the US/Metric toggle); only watts are quoted.
import { readFileSync, writeFileSync, existsSync } from 'node:fs'

const LEADS = {
  'Angle Grinder': 'A handheld angle grinder for cutting, grinding and polishing metal, tile and stone.',
  'Marble Cutter': 'A handheld cutter built for clean straight cuts in marble, granite, tile and other stone.',
  'Electric Screw Driver': 'An electric screwdriver for driving and removing screws quickly on assembly and fitting work.',
  'Drill': 'A corded drill for boring holes in wood, metal and plastic.',
  'Impact Drill': 'A corded impact drill that adds a hammer action for drilling into brick and masonry as well as wood and metal.',
  'Rotary Hammer': 'A rotary hammer for drilling and light chiselling in concrete, brick and stone.',
  'Demolition Hammer': 'A heavy demolition hammer for breaking concrete, chasing walls and removing tile.',
  'Cut Off Saw': 'A cut-off saw with an abrasive wheel for fast, square cuts through steel bar, pipe and profiles.',
  'Motorised Cut Off Saw': 'A motor-driven cut-off saw for repeated heavy cuts through steel sections on the shop floor.',
  'Concrete Vibrator': 'A handheld concrete vibrator that settles freshly poured concrete and drives out trapped air.',
  'Groove Cutter': 'A wall groove cutter for chasing channels in brick and concrete for conduit and pipes.',
  'Wall Planer': 'A wall planer for levelling and smoothing plaster and concrete surfaces.',
  'Floor Polisher': 'A floor polisher for grinding and polishing concrete and stone floors.',
  'Slab Cutter': 'A high-power slab cutter for deep cuts through concrete slabs and walls.',
  'Ring Saw': 'A ring saw for very deep cuts in concrete and masonry from one side.',
  'Electric Blower': 'An electric blower for clearing dust and debris from workshops, machines and job sites.',
  'Heat Gun': 'A heat gun for stripping paint, shrinking tubing, bending plastic and loosening adhesives.',
  'Electric Leaf Blower': 'An electric leaf blower for clearing leaves and debris from yards, paths and driveways.',
  'Wood Planer': 'A handheld wood planer for smoothing, levelling and trimming boards and doors.',
  'Bench Grinder': 'A bench grinder for sharpening tools and shaping and deburring metal parts.',
  'Bench Drill 13mm': 'A bench drill for accurate, repeatable vertical holes in metal, wood and plastic.',
  'Cordless Drill Machine': 'A battery-powered drill for drilling and driving without a cord, on site or at home.',
  'Cordless Impact Wrench': 'A battery-powered impact wrench for fastening and loosening nuts and bolts quickly.',
  'Cordless Ratchet Wrench': 'A battery-powered ratchet wrench for working nuts and bolts in tight spaces.',
  'Cordless Rotary Hammer': 'A battery-powered rotary hammer for drilling into concrete and masonry without a cord.',
  'Cordless Tile Vibrator': 'A battery-powered tile vibrator that beds tiles evenly into adhesive and removes air pockets.',
  'Cordless Vibrator': 'A battery-powered concrete vibrator for settling small pours where no power point is nearby.',
  'Cordless Blower': 'A battery-powered blower for clearing leaves, dust and debris without a cord.',
  'Cordless Chainsaw': 'A battery-powered chainsaw for pruning and cutting branches and small logs.',
  'Tea Harvester': 'A battery-powered harvester for trimming and plucking tea leaves and shaping hedges.',
  'Spray Gun': 'A spray gun for applying paint and coatings evenly with compressed air.',
  'Electric Spray Gun': 'An electric spray gun for painting walls, furniture and fences without a separate compressor.',
  'Electric Mixer': 'An electric mixer for blending paint, plaster, mortar and adhesive.',
  'Airless Spray Gun': 'An airless sprayer for fast, even coverage of large walls and ceilings.',
  'Diaphragm Pump': 'A diaphragm paint pump for spraying paints and coatings over large areas.',
  'Road Marking Machine': 'A line marking machine for painting road lines, parking bays and floor markings.',
  'Stone Texture / Mortar Screed Pump': 'A screed pump for spraying stone texture finishes and mortar onto walls.',
  'Chemical / Water-proof Coating Screed Pump': 'A screed pump for spraying waterproofing and chemical coatings.',
  'High Pressure Washer': 'A high-pressure washer for cleaning vehicles, floors, walls and equipment.',
  'Pressure Washer': 'A pressure washer for cleaning cars, patios, driveways and outdoor equipment.',
  'Pressure Washer Gun': 'A replacement trigger gun for pressure washers.',
  'Foam Bottle': 'A foam bottle that attaches to a pressure washer to apply a thick layer of cleaning foam.',
  'Vacuum Cleaner Wet / Dry': 'A wet and dry vacuum cleaner that picks up dust, debris and liquid spills.',
  'Vacuum Cleaner Accessories': 'Hoses, nozzles and attachments for wet and dry vacuum cleaners.',
  'Manual Sweeper': 'A walk-behind sweeper for clearing dust and litter from floors, yards and parking areas.',
  'Floor Cleaner': 'A floor cleaning machine for scrubbing and cleaning large hard floors.',
  'Chain Pulley Block': 'A manual chain pulley block for lifting and lowering heavy loads in workshops and on site.',
  'Mini Wire Rope Hoist': 'A compact electric wire rope hoist for lifting loads in workshops and on site.',
  'Clutch Winch': 'An electric clutch winch for pulling and lifting heavy loads on construction sites.',
  'Pallet Truck': 'A hand pallet truck for lifting and moving loaded pallets around warehouses and loading bays.',
  'Gasoline Chainsaw': 'A gasoline chainsaw for felling trees, cutting logs and clearing land.',
  'Electric Chainsaw 16"': 'An electric chainsaw for cutting firewood, pruning and garden work.',
  'Chainsaw Chain': 'A replacement saw chain for chainsaws.',
  'Chainsaw Guide Bar': 'A replacement guide bar for chainsaws.',
  'HTP Sprayer Pump': 'An HTP sprayer pump for spraying pesticides and fertilizers on crops and orchards.',
  'Gasoline Engine': 'A gasoline engine that powers pumps, sprayers and other farm equipment.',
  'Water Pump': 'A gasoline water pump for irrigation, draining and moving water on farms and sites.',
  'Oil Free Compressor': 'An oil-free air compressor that delivers clean air for spraying, inflating and air tools.',
  'Compressor 30L': 'An air compressor for running air tools, spray guns and inflating tires.',
  'Compressor 50L': 'An air compressor for running air tools, spray guns and inflating tires.',
  'Welding Machine': 'A welding machine for fabricating and repairing steel in workshops and on site.',
  'Diamond Saw Blade': 'A diamond saw blade for cutting tile, stone, brick and concrete.',
  'Concrete Cutter Blade': 'A diamond blade for cutting concrete and reinforced concrete.',
  'Super Thin Turbo': 'A thin turbo diamond blade for fast, chip-free cuts in tile and ceramic.',
  'TCT Saw Blades': 'Tungsten-carbide-tipped saw blades for clean cuts in wood and wood-based boards.',
  'Core Bits': 'Diamond core bits for drilling round holes through concrete, brick and stone.',
  'Wire Brush': 'A wire brush for removing rust, paint and scale from metal surfaces.',
  'Chisels': 'Chisels for rotary and demolition hammers, used to break and shape concrete and masonry.',
  'Door Mortiser': 'A door mortiser for cutting lock and hinge recesses in wooden doors.',
  'Flap Disc': 'A flap disc for grinding, blending and finishing metal on an angle grinder.',
  'Caulking Gun': 'A caulking gun for applying sealant, silicone and adhesive in neat, even beads.',
  'Manual Tile Cutter': 'A manual tile cutter for scoring and snapping straight cuts in ceramic and porcelain tiles.',
  'Steel Bar Bender': 'A steel bar bender for bending rebar to set angles for reinforcement work.',
  'Steel Bar Cutter': 'A steel bar cutter for cutting rebar cleanly and quickly on site.',
  'Portable Bar Bender': 'A portable rebar bender for bending reinforcement bars wherever they are needed on site.',
  'Portable Bar Cutter': 'A portable rebar cutter for cutting reinforcement bars wherever they are needed on site.',
  'Steel Hoop Bar Bender': 'A hoop bender for forming rebar stirrups and rings.',
  'Steel Bar Straightening Machine': 'A machine that straightens coiled steel bar and cuts it to length.',
  'Rebar Straightening Machine': 'A machine that straightens coiled rebar and cuts it to length.',
  'Rebar Threading Machine': 'A machine for rolling threads onto rebar ends for mechanical couplers.',
  'Vibratory Paver Roller': 'A vibratory roller for compacting asphalt, soil and paving.',
  '4KW Cement Spraying Pump': 'A cement spraying pump for spraying concrete and mortar onto walls, slopes and tunnels.',
  '7.5KW Cement Spraying Pump': 'A high-output cement spraying pump for spraying concrete and mortar onto walls, slopes and tunnels.',
  'Suspended Platform': 'A suspended work platform for facade work, painting and cleaning on tall buildings.',
  'Mini Crane': 'A compact crane for lifting building materials up and down on site.',
  'Lifting Platform': 'A lifting platform for raising workers and materials to work at height.',
  'Scissor Lift': 'A scissor lift for raising workers and tools safely to ceiling and facade height.',
  'Tamping Rammer': 'A tamping rammer for compacting soil and gravel in trenches and tight spaces.',
  'Road Roller': 'A road roller for compacting soil, gravel and asphalt.',
  'Plate Compactor': 'A plate compactor for compacting soil, gravel and paving stones.',
  'Power Trowel': 'A power trowel for smoothing and finishing large concrete slabs.',
  'Screed Vibrator': 'A screed vibrator for levelling and compacting fresh concrete floors.',
  'Thruss Screed With Motor': 'An electric truss screed for levelling wide concrete pours in one pass.',
  'Thruss Screed With Engine': 'An engine-driven truss screed for levelling wide concrete pours in one pass.',
  'Concrete Grinding Machine': 'A concrete grinding machine for grinding, levelling and polishing concrete floors.',
  'Road Cutter': 'A walk-behind road cutter for cutting asphalt and concrete for joints and trenches.',
  'Concrete Mixer': 'A concrete mixer for mixing concrete and mortar on site.',
  'Multifunctional Punching & Shearing Machine': 'A machine that punches holes in and shears steel plate, angle and bar.',
  'Portable Light Tower': 'A portable light tower for lighting job sites and outdoor work at night.',
  'Shutter Vibrator': 'A shutter vibrator that clamps to formwork and vibrates concrete from the outside.',
  'Electric Stand Vibrator': 'An electric concrete vibrator unit that drives a flexible needle shaft.',
  'Engine Vibrator': 'An engine-driven concrete vibrator unit for sites without power.',
  'Opel Engine': 'An engine that powers concrete vibrators and other site equipment.',
  'Vibrator Shaft': 'A flexible needle shaft for concrete vibrators.',
  'Bull Float (203mm / 8" Wide)': 'A bull float for leveling and smoothing fresh concrete slabs.',
  'Bull Float (127mm / 5" Wide)': 'A bull float for leveling and smoothing fresh concrete slabs.',
  'High-Carbon Steel Round-Tipped Trowel': 'A round-tipped finishing trowel for smoothing concrete and plaster.',
  'Aluminum Alloy Round Head Handmade Float': 'An aluminum hand float for floating and finishing concrete edges and small areas.',
  'Bull Float': 'A bull float for leveling and smoothing fresh concrete slabs.',
  'Aluminum Alloy Scraping Flat Ruler': 'An aluminum straightedge for screeding and checking concrete and plaster for flatness.',
}

const watts = (power) => {
  if (power.length !== 1) return null
  const m = power[0].match(/^(\d+(?:\.\d+)?)\s*(w|kw)$/i)
  return m ? `${m[1]} ${m[2].toLowerCase() === 'kw' ? 'kW' : 'W'}` : null
}

const { PRODUCTS } = await import('../src/data/catalogue.js')
const file = new URL('../src/data/descriptions.json', import.meta.url)
const existing = existsSync(file) ? JSON.parse(readFileSync(file)) : {}
const missing = []
const out = {}
for (const p of PRODUCTS) {
  if (existing[p.id]) { out[p.id] = existing[p.id]; continue }
  const lead = LEADS[p.name]
  if (!lead) { missing.push(`${p.id} ${p.name}`); continue }
  const w = watts(p.power)
  out[p.id] = w ? `${lead} Rated at ${w}.` : lead
}
writeFileSync(file, JSON.stringify(out, null, 2) + '\n')
console.log(`${Object.keys(out).length} descriptions written${missing.length ? `; no lead for: ${missing.join(', ')}` : ''}`)
