import { GAMES, type Game } from '@/data/games'
import type {
  ConditionVariant,
  EncounterLocation,
  PokemonEncounters,
  StaticLocationEntry,
  StaticLocations,
} from '@/types/pokemon'
import { conditionCategory } from './encounterConditions'
import { formatPokemonName } from './pokemon'

/** Sufixo genérico da PokéAPI para a área principal de um local ("kanto-route-1-area"). */
const AREA_SUFFIX = /-area$/

/** Pedaços que viram siglas: andares ("1f", "b2f"). */
const FLOOR = /^b?\d+f$/

/** Palavras que ficam minúsculas no meio do nome ("Fields of Honor", "Path to the Peak"). */
const SMALL_WORDS = new Set(['of', 'the', 'to', 'and', 'in', 'on', 'at'])

/**
 * "kanto-route-1-area" -> "Kanto Route 1"; "cerulean-cave-b1f" -> "Cerulean Cave B1F".
 * A PokéAPI só devolve o slug da área nos encontros; o nome bonito custaria uma requisição por área.
 */
export function formatAreaName(slug: string): string {
  return slug
    .replace(AREA_SUFFIX, '')
    .split('-')
    .map((part, index) => {
      if (FLOOR.test(part)) return part.toUpperCase()
      if (index > 0 && SMALL_WORDS.has(part)) return part
      return formatPokemonName(part)
    })
    .join(' ')
}

/** Tradutor de mensagens (assinatura mínima do `t` do vue-i18n, para não acoplar ao plugin). */
export interface Translate {
  (key: string, values?: Record<string, unknown>): string
}

/** Método de encontro no idioma atual; slugs sem tradução caem no nome em inglês formatado. */
export function formatEncounterMethod(
  slug: string,
  t: Translate,
  te: (key: string) => boolean,
): string {
  const key = `encounterMethod.${slug}`
  return te(key) ? t(key) : formatPokemonName(slug)
}

/** Condição de encontro ("time-night" -> "noite"); sem tradução, o slug formatado em inglês. */
export function formatEncounterCondition(
  slug: string,
  t: Translate,
  te: (key: string) => boolean,
): string {
  const key = `encounterCondition.${slug}`
  return te(key) ? t(key) : formatPokemonName(slug)
}

/**
 * Rótulo de uma variante: valores da mesma categoria são alternativas ("manhã/dia"), de
 * categorias diferentes valem juntos ("Rádio: Som de Hoenn, noite"). Sem condição: "normal".
 */
export function formatConditionVariant(
  variant: Pick<ConditionVariant, 'conditions'>,
  t: Translate,
  te: (key: string) => boolean,
): string {
  if (!variant.conditions.length) return t('encounterCondition.always')
  const byCategory = new Map<string, string[]>()
  for (const slug of variant.conditions) {
    const category = conditionCategory(slug)
    byCategory.set(category, [
      ...(byCategory.get(category) ?? []),
      formatEncounterCondition(slug, t, te),
    ])
  }
  return [...byCategory.values()].map((labels) => labels.join('/')).join(', ')
}

/** "Nv. 2–5" ou "Nv. 18" quando a faixa é um nível só. */
export function formatLevelRange(
  location: Pick<EncounterLocation, 'minLevel' | 'maxLevel'>,
  t: Translate,
): string {
  return location.minLevel === location.maxLevel
    ? t('detail.level', { n: location.minLevel })
    : t('detail.levelRange', { min: location.minLevel, max: location.maxLevel })
}

/** Entradas com algum lugar para mostrar (as "Unobtainable" vêm sem linhas). */
export function visibleEntries(
  entries: readonly StaticLocationEntry[] | undefined,
): StaticLocationEntry[] {
  return (entries ?? []).filter((entry) => entry.lines.length > 0)
}

/**
 * Locais de um jogo: da PokéAPI (`locations`, com nível e método) ou, nos jogos que ela não cobre,
 * da Bulbapedia (`entries`, texto em inglês). Só um dos dois vem preenchido.
 */
export type GameLocations =
  | { game: Game; locations: EncounterLocation[]; entries?: undefined }
  | { game: Game; locations?: undefined; entries: StaticLocationEntry[] }

/**
 * Locais agrupados por jogo, na ordem da lista `GAMES` (só jogos com pelo menos um local). Jogos
 * com `hasEncounterData` usam a PokéAPI; os outros, as entradas da Bulbapedia (`statics`).
 */
export function groupLocationsByGame(
  encounters: PokemonEncounters,
  statics: StaticLocations | null = null,
): GameLocations[] {
  return GAMES.flatMap((game): GameLocations[] => {
    if (!game.hasEncounterData) {
      const entries = visibleEntries(statics?.[game.slug])
      return entries.length ? [{ game, entries }] : []
    }
    const locations = encounters[game.slug]
    return locations?.length ? [{ game, locations }] : []
  })
}

/** Jogos sem dados de encontro na PokéAPI (os locais deles vêm da Bulbapedia). */
export function gamesWithoutEncounterData(): Game[] {
  return GAMES.filter((game) => !game.hasEncounterData)
}

/** Título da versão dentro do jogo ("sword" -> "Sword"); cai no slug formatado se não achar. */
export function versionTitle(game: Game, versionSlug: string): string {
  return game.versions.find((v) => v.slug === versionSlug)?.title ?? formatPokemonName(versionSlug)
}
