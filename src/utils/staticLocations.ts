/**
 * Locais dos jogos que a PokéAPI não cobre (BDSP, Legends: Arceus, Scarlet/Violet, Legends: Z-A),
 * gerados da Bulbapedia em `data/generated/locations/` (ver scripts/gen-locations.mjs). Os arquivos
 * são separados por faixa de espécies: a ficha baixa só o pedaço da espécie aberta (3 a 9 KB gz).
 */
import { BULBAPEDIA_NAMES } from '@/data/generated/locations/pages'
import type { StaticLocations } from '@/types/pokemon'
import { formatPokemonName } from './pokemon'

/** Espécies por arquivo (tem de bater com `SHARD_SIZE` em scripts/gen-locations.mjs). */
export const SHARD_SIZE = 128

type ShardModule = { LOCATIONS: Record<number, StaticLocations> }

const loaders = import.meta.glob<ShardModule>('../data/generated/locations/shard-*.ts')

/** "../data/generated/locations/shard-3.ts" -> 3 */
const loaderByShard = new Map(
  Object.entries(loaders).map(([path, load]) => [Number(path.match(/shard-(\d+)\.ts$/)![1]), load]),
)

/** Arquivo em que fica a espécie (ids nacionais começam em 1). */
export function shardOf(speciesId: number): number {
  return Math.floor((speciesId - 1) / SHARD_SIZE)
}

const cache = new Map<number, Promise<Record<number, StaticLocations>>>()

/** Locais da espécie por jogo; `{}` se ela não aparece em nenhum desses jogos. */
export async function loadStaticLocations(speciesId: number): Promise<StaticLocations> {
  const shard = shardOf(speciesId)
  const load = loaderByShard.get(shard)
  if (!load) return {}
  let promise = cache.get(shard)
  if (!promise) {
    promise = load().then((module) => module.LOCATIONS)
    // Falha de rede não fica guardada: a próxima tentativa baixa de novo.
    promise.catch(() => cache.delete(shard))
    cache.set(shard, promise)
  }
  return (await promise)[speciesId] ?? {}
}

/** Até onde pode ir o rótulo de uma linha ("South Province: Area Two" -> "South Province"). */
const LABEL = /^([^:()]{2,40}): (.+)$/

/** Separa a região do começo da linha, que a tela mostra em destaque. */
export function splitLocationLine(line: string): { label: string | null; text: string } {
  const match = LABEL.exec(line)
  return match ? { label: match[1]!, text: match[2]! } : { label: null, text: line }
}

/** Página da espécie na Bulbapedia, já na seção de locais. */
export function bulbapediaLocationsUrl(speciesId: number, speciesSlug: string): string {
  const name = BULBAPEDIA_NAMES[speciesId] ?? formatPokemonName(speciesSlug)
  const page = encodeURIComponent(`${name} (Pokémon)`.replace(/ /g, '_'))
  return `https://bulbapedia.bulbagarden.net/wiki/${page}#Game_locations`
}
