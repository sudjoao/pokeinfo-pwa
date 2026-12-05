#!/usr/bin/env node
/**
 * Gera src/data/generated/locations/: onde cada espécie aparece nos jogos que a PokéAPI não cobre
 * (Brilliant Diamond/Shining Pearl, Legends: Arceus, Scarlet/Violet e Legends: Z-A, com DLCs).
 *
 * A fonte é a seção "Game locations" da página de cada espécie na Bulbapedia: uma linha
 * `{{Availability/Entry1|v=Versão|area=…}}` (ou `Entry2|v=…|v2=…`) por jogo; o sufixo `/None`
 * marca o que não se captura no jogo (troca, HOME, evento, "Unobtainable"). O texto do local vai
 * em inglês, limpo da marcação, uma linha por `<br>`.
 *
 * Saída, separada por faixa de espécies para a ficha baixar só um pedaço pequeno:
 * - `locations/shard-N.ts`: espécies de N*128+1 a (N+1)*128.
 * - `locations/pages.ts`: título da página na Bulbapedia quando ele não sai do slug da espécie.
 *
 * Uso: node scripts/gen-locations.mjs [--check] [--cache <pasta>]
 *   --check  compara com os arquivos atuais e não escreve (sai com código 1 se houver diferença).
 *   --cache  guarda/reaproveita o wikitext das páginas nessa pasta (útil ao ajustar o script).
 *
 * São ~22 requisições à API MediaWiki (50 páginas por vez, com pausa) e uma à PokéAPI.
 */
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { GAMES } from '../src/data/games.ts'
import { readTemplate } from './lib/wikitext.mjs'

const API = 'https://bulbapedia.bulbagarden.net/w/api.php'
const POKEAPI = 'https://pokeapi.co/api/v2'
const USER_AGENT = 'PokeInfo/1.0 (https://github.com/sudjoao/pokeinfo)'
const OUT_DIR = fileURLToPath(new URL('../src/data/generated/locations/', import.meta.url))
const LIST_PAGE = 'List of Pokémon by National Pokédex number'

/** Espécies por arquivo (tem de bater com `SHARD_SIZE` em src/utils/staticLocations.ts). */
const SHARD_SIZE = 128
const BATCH = 50

/**
 * Versão da Bulbapedia (`v=`) -> jogo e versão do app. `dlc` = título exibido no selo; sem `version`, a
 * DLC vale para as duas versões. Jogos que a PokéAPI já cobre ficam em `IGNORED`.
 */
const AREA_ZERO = 'The Hidden Treasure of Area Zero'
const VERSIONS = {
  'Brilliant Diamond': { game: 'brilliant-diamond-shining-pearl', version: 'brilliant-diamond' },
  'Shining Pearl': { game: 'brilliant-diamond-shining-pearl', version: 'shining-pearl' },
  'Legends: Arceus': { game: 'legends-arceus', version: 'legends-arceus' },
  Scarlet: { game: 'scarlet-violet', version: 'scarlet' },
  Violet: { game: 'scarlet-violet', version: 'violet' },
  'The Hidden Treasure of Area Zero': { game: 'scarlet-violet', dlc: AREA_ZERO },
  'The Hidden Treasure of Area Zero (Scarlet)': {
    game: 'scarlet-violet',
    dlc: AREA_ZERO,
    version: 'scarlet',
  },
  'The Hidden Treasure of Area Zero (Violet)': {
    game: 'scarlet-violet',
    dlc: AREA_ZERO,
    version: 'violet',
  },
  'The Teal Mask': { game: 'scarlet-violet', dlc: 'The Teal Mask' },
  'The Indigo Disk': { game: 'scarlet-violet', dlc: 'The Indigo Disk' },
  'Legends: Z-A': { game: 'legends-za', version: 'legends-za' },
  'Mega Dimension': { game: 'legends-za', dlc: 'Mega Dimension' },
}
const IGNORED = new Set([
  'Sword',
  'Shield',
  'Expansion Pass',
  'Sword Expansion Pass',
  'Shield Expansion Pass',
])

for (const { game, version } of Object.values(VERSIONS)) {
  const known = GAMES.find((g) => g.slug === game)
  if (!known) throw new Error(`Jogo ${game} não existe em src/data/games.ts`)
  if (version && !known.versions.some((v) => v.slug === version)) {
    throw new Error(`Versão ${version} não existe em ${game}`)
  }
}

// ---------------------------------------------------------------------------------------------
// Wikitext -> linhas de texto
// ---------------------------------------------------------------------------------------------

const TIMES = { M: 'Morning', D: 'Day', E: 'Evening', N: 'Night' }
const WEEKDAYS = {
  Mo: 'Monday',
  Tu: 'Tuesday',
  We: 'Wednesday',
  Th: 'Thursday',
  Fr: 'Friday',
  Sa: 'Saturday',
  Su: 'Sunday',
}
/** `{{sup/9|S}}`: só nesta versão. */
const SV_VERSIONS = { S: 'Scarlet', V: 'Violet' }
/** Notas de rodapé (`{{tt|*|…}}`) mais longas que isso são explicação, não condição: saem. */
const MAX_NOTE = 90

const unknownTemplates = new Map()

/** Um template sem `{{ }}` aninhado -> texto. */
function template(inner) {
  const [rawName, ...rest] = inner.split('|')
  const name = rawName.trim()
  const params = rest.map((part) => part.trim()).filter((part) => !/^\w+=/.test(part))
  const last = params.at(-1) ?? ''
  switch (name.toLowerCase()) {
    case 'rt':
      return `Route ${params[0]}`
    case 'rtn':
      return params[0]
    case 'tt':
      if (params[0] !== '*') return params[0]
      return params[1] && params[1].length <= MAX_NOTE ? ` (${params[1]})` : ''
    case 'sup/t': {
      const code = params[0] ?? 'M'
      const times = TIMES[code] ? [TIMES[code]] : [...code].map((c) => TIMES[c]).filter(Boolean)
      return times.length ? ` (${times.join('/')})` : ''
    }
    case 'sup/9':
      return SV_VERSIONS[params[0]] ? ` (${SV_VERSIONS[params[0]]})` : ''
    case 'dotw':
      return WEEKDAYS[params[0]] ?? params[0]
    case 'rf':
      return `${params[0]} Form`
    case 'female':
      return '♀'
    case 'male':
      return '♂'
    case 'shiny':
      return 'Shiny'
    case 'pkmn2':
      return params.length > 1 ? last : `${params[0]} Pokémon`
    case 'g':
      return `Pokémon ${params[0]}`
    case 'tm':
      return `TM${params[0]} (${params[1]})`
    case 'obp':
      return params[0]
    case '!':
      return '|'
    case 'pdollar':
      return '₽'
    case 'player':
      return 'the player'
    case 'p':
    case 'm':
    case 'a':
    case 'i':
    case 't':
    case 'pkmn':
    case 'dl':
    case 'si':
    case 'kal':
    case 'pal':
    case 'gal':
    case 'aj':
    case 'mdc':
    case 'type':
    case 'tc':
    case 'ka':
    case 'item':
    case 'game':
    case 'tera':
    case 'ball':
      return last
    default:
      unknownTemplates.set(name, (unknownTemplates.get(name) ?? 0) + 1)
      return last
  }
}

/** Valor de `area=` -> linhas de texto simples (uma por `<br>`). */
export function areaLines(raw) {
  let text = raw
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<ref[\s\S]*?(<\/ref>|\/>)/g, '')
    .replace(/\[\[File:[^\]]*\]\]/g, (file) => (/Alpha/.test(file) ? ' (Alpha)' : ''))
    .replace(/\[\[(?:[^|\]]*\|)?([^\]]*)\]\]/g, '$1')
  // Templates de dentro para fora: o `[[a|b]]` já saiu, então `|` só separa parâmetros.
  for (let previous = ''; previous !== text;) {
    previous = text
    text = text.replace(/\{\{([^{}]*)\}\}/g, (_, inner) => template(inner))
  }
  return text
    .replace(/<sup[^>]*>([\s\S]*?)<\/sup>/g, ' ($1)')
    .replace(/<div[^>]*>\s*<\/div>/g, '<br>')
    .replace(/<\/?(?:small|span|sub|b|i|big)(?:\s[^>]*)?>/g, '')
    .replace(/'''?/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/‚/g, ',')
    .split(/<br\s*\/?>/)
    .map((line) =>
      line
        .replace(/\s+/g, ' ')
        .replace(/\s+([,.)])/g, '$1')
        .replace(/\(\s+/g, '(')
        .replace(/\(\((.*?)\)\)/g, '($1)')
        .trim(),
    )
    .filter(Boolean)
}

// ---------------------------------------------------------------------------------------------
// Página de uma espécie -> locais por jogo
// ---------------------------------------------------------------------------------------------

const unknownVersions = new Map()
const leftovers = []

/** Trecho da seção "Game locations" com os jogos principais (sem os spin-offs nem eventos). */
function locationsSection(text) {
  const start = text.search(/===[^=\n]*Game(\}\})? locations\s*===/)
  if (start < 0) return null
  const rest = text.slice(start + 10)
  const end = rest.search(/\n====?\s*In (side games|events)|\n===[^=]/)
  return end < 0 ? rest : rest.slice(0, end)
}

/**
 * Locais da espécie: `{ [jogo]: [{ lines, onlyIn?, dlc?, unavailable? }] }`, na ordem da página.
 * Entradas de Scarlet e de Violet com o mesmo texto viram uma só.
 */
function parseSpecies(text, name) {
  const section = locationsSection(text)
  if (!section) throw new Error(`${name}: página sem "Game locations"`)
  const result = {}
  let generation = null
  for (const match of section.matchAll(/\{\{Availability\/(Gen|Cross|Entry[^|}]*)/g)) {
    const { name: templateName, params } = readTemplate(section, match.index)
    if (templateName === 'Availability/Gen') {
      generation = params.gen
      continue
    }
    // Daqui para baixo vêm outros jogos (GO, Masters EX…), não as gerações da série principal.
    if (templateName === 'Availability/Cross') generation = null
    if (generation !== 'VIII' && generation !== 'IX') continue

    const versions = [params.v, params.v2, params.v3].filter(Boolean)
    const targets = versions.map((v) => VERSIONS[v]).filter(Boolean)
    for (const v of versions) {
      if (!VERSIONS[v] && !IGNORED.has(v)) unknownVersions.set(v, name)
    }
    if (!targets.length) continue
    if (new Set(targets.map((t) => t.game)).size > 1) {
      throw new Error(`${name}: uma linha com dois jogos (${versions.join(', ')})`)
    }

    const target = targets[0]
    const game = GAMES.find((g) => g.slug === target.game)
    const unavailable = templateName.endsWith('/None')
    let lines = areaLines(params.area ?? '')
    for (const line of lines) if (/[{}[\]<>|]/.test(line)) leftovers.push(`${name}: ${line}`)
    if (unavailable && lines.length === 1 && /^Unobtainable$/i.test(lines[0])) lines = []

    const entry = { lines }
    const covered = targets.filter((t) => t.version).map((t) => t.version)
    if (target.dlc) entry.dlc = target.dlc
    if (game.versions.length > 1 && covered.length === 1) entry.onlyIn = covered[0]
    if (unavailable) entry.unavailable = true
    ;(result[target.game] ??= []).push(entry)
  }

  // Scarlet e Violet (ou BD e SP) com o mesmo texto: uma entrada para as duas versões.
  for (const entries of Object.values(result)) {
    for (let i = 0; i < entries.length; i++) {
      const a = entries[i]
      if (!a.onlyIn) continue
      const j = entries.findIndex(
        (b, k) =>
          k > i &&
          b.onlyIn &&
          b.onlyIn !== a.onlyIn &&
          !!b.unavailable === !!a.unavailable &&
          b.dlc === a.dlc &&
          JSON.stringify(b.lines) === JSON.stringify(a.lines),
      )
      if (j < 0) continue
      delete a.onlyIn
      entries.splice(j, 1)
    }
  }
  return result
}

// ---------------------------------------------------------------------------------------------
// Rede
// ---------------------------------------------------------------------------------------------

const args = process.argv.slice(2)
const check = args.includes('--check')
const cacheIndex = args.indexOf('--cache')
const cacheDir = cacheIndex >= 0 ? args[cacheIndex + 1] : null

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

async function getJson(url) {
  for (let attempt = 1; ; attempt++) {
    const response = await fetch(url, { headers: { 'User-Agent': USER_AGENT } })
    if (response.ok) return response.json()
    if (attempt === 3) throw new Error(`${response.status} em ${url}`)
    await sleep(3000 * attempt)
  }
}

/** Wikitext de várias páginas numa requisição (`titles=a|b|…`, até 50), com o cache opcional. */
async function wikitexts(titles) {
  const out = new Map()
  const missing = []
  for (const title of titles) {
    if (!cacheDir) {
      missing.push(title)
      continue
    }
    try {
      out.set(title, await readFile(`${cacheDir}/${encodeURIComponent(title)}.txt`, 'utf8'))
    } catch {
      missing.push(title)
    }
  }
  for (let i = 0; i < missing.length; i += BATCH) {
    const batch = missing.slice(i, i + BATCH)
    const url =
      `${API}?action=query&prop=revisions&rvprop=content&rvslots=main&format=json` +
      `&formatversion=2&titles=${encodeURIComponent(batch.join('|'))}`
    const data = await getJson(url)
    for (const page of data.query.pages) {
      const content = page.revisions?.[0]?.slots?.main?.content
      if (!content) throw new Error(`Página não encontrada: ${page.title}`)
      out.set(page.title, content)
      if (cacheDir) {
        await writeFile(`${cacheDir}/${encodeURIComponent(page.title)}.txt`, content)
      }
    }
    process.stderr.write(`  ${Math.min(i + BATCH, missing.length)}/${missing.length} páginas\n`)
    await sleep(1500)
  }
  return out
}

// ---------------------------------------------------------------------------------------------
// Saída
// ---------------------------------------------------------------------------------------------

const HEADER =
  '// Gerado por scripts/gen-locations.mjs a partir da Bulbapedia ("Game locations" de cada\n' +
  '// espécie). Não editar à mão.\n'

function renderShard(entries) {
  const body = entries.map(([id, games]) => `  ${id}: ${JSON.stringify(games)},`).join('\n')
  return (
    `${HEADER}\nimport type { StaticLocations } from '@/types/pokemon'\n\n` +
    `export const LOCATIONS: Record<number, StaticLocations> = {\n${body}\n}\n`
  )
}

function renderPages(pages) {
  const body = pages.map(([id, title]) => `  ${id}: ${JSON.stringify(title)},`).join('\n')
  return (
    `${HEADER}\n/** Nome da espécie na Bulbapedia quando não sai do slug da PokéAPI ("mr-mime" -> "Mr. Mime"). */\n` +
    `export const BULBAPEDIA_NAMES: Record<number, string> = {\n${body}\n}\n`
  )
}

/** Mesma regra de `formatPokemonName` (src/utils/pokemon.ts). */
const formatName = (slug) =>
  slug
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')

// ---------------------------------------------------------------------------------------------

if (cacheDir) await mkdir(cacheDir, { recursive: true })

const list = (await wikitexts([LIST_PAGE])).get(LIST_PAGE)
const names = new Map()
for (const match of list.matchAll(/\{\{ndex\|(\d{4})\|([^|}]+)/g)) {
  names.set(Number(match[1]), match[2].trim())
}
const species = (await getJson(`${POKEAPI}/pokemon-species?limit=2000`)).results.map((r) => ({
  id: Number(r.url.match(/\/(\d+)\/$/)[1]),
  slug: r.name,
}))
for (const { id } of species) {
  if (!names.has(id)) throw new Error(`Espécie ${id} sem nome na lista da Bulbapedia`)
}

const titleOf = (id) => `${names.get(id)} (Pokémon)`
const pages = await wikitexts(species.map(({ id }) => titleOf(id)))

const byId = new Map()
for (const { id } of species) {
  const locations = parseSpecies(pages.get(titleOf(id)), names.get(id))
  if (Object.keys(locations).length) byId.set(id, locations)
}

const files = new Map()
const maxId = Math.max(...species.map((s) => s.id))
for (let shard = 0; shard * SHARD_SIZE < maxId; shard++) {
  const entries = [...byId].filter(([id]) => Math.floor((id - 1) / SHARD_SIZE) === shard)
  files.set(`shard-${shard}.ts`, renderShard(entries.sort(([a], [b]) => a - b)))
}
files.set(
  'pages.ts',
  renderPages(
    species
      .filter(({ id, slug }) => names.get(id) !== formatName(slug))
      .map(({ id }) => [id, names.get(id)]),
  ),
)

for (const [version, page] of unknownVersions) {
  console.warn(`Versão desconhecida "${version}" (ex.: ${page}); adicione em VERSIONS ou IGNORED.`)
}
for (const [templateName, count] of unknownTemplates) {
  console.warn(`Template sem regra: {{${templateName}}} (${count}x), usado o último parâmetro.`)
}
for (const line of leftovers) console.warn(`Marcação que sobrou: ${line}`)

let changed = false
for (const [file, content] of files) {
  const path = `${OUT_DIR}${file}`
  const current = await readFile(path, 'utf8').catch(() => null)
  if (current === content) continue
  changed = true
  if (check) console.log(`Diferente: ${file}`)
  else {
    await mkdir(OUT_DIR, { recursive: true })
    await writeFile(path, content)
    console.log(`Escrito: ${file}`)
  }
}
console.log(`${byId.size} espécies com locais em BDSP, Legends: Arceus, SV ou Z-A.`)
if (check && changed) process.exit(1)
