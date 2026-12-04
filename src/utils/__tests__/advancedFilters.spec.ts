import { describe, expect, it } from 'vitest'
import { ABILITIES, POKEMON_DATA } from '@/data/generated/pokemon'
import {
  activeCount,
  advancedToQuery,
  applyAdvanced,
  EMPTY_ADVANCED,
  needsTable,
  parseAdvanced,
  type AdvancedFilters,
} from '@/utils/advancedFilters'
import type { PokemonType } from '@/types/pokemon'

const TYPES: Record<number, PokemonType[]> = {
  1: ['grass', 'poison'],
  4: ['fire'],
  6: ['fire', 'flying'],
  25: ['electric'],
  35: ['fairy'],
  150: ['psychic'],
  151: ['psychic'],
  172: ['electric'],
}
const list = Object.keys(TYPES).map((id) => ({ id: Number(id), name: `p${id}` }))
const context = {
  rows: POKEMON_DATA,
  abilityIndex: new Map(ABILITIES.map(([slug], index) => [slug, index])),
  typesOf: (id: number) => TYPES[id],
  favorites: new Set([25, 6]),
}
const filters = (change: Partial<AdvancedFilters>) => ({ ...EMPTY_ADVANCED, ...change })
const ids = (change: Partial<AdvancedFilters>, extra = {}) =>
  applyAdvanced(list, filters(change), { ...context, ...extra }).map((entry) => entry.id)

describe('URL', () => {
  it('vai e volta', () => {
    const value = filters({
      sort: 'speed',
      desc: true,
      generations: [1, 2],
      categories: ['legendary'],
      weakTo: 'ice',
      ability: 'static',
      minTotal: 500,
      favorites: true,
    })
    const query = advancedToQuery(value)
    expect(parseAdvanced(query)).toEqual(value)
    // A ordenação não conta como filtro.
    expect(activeCount(value)).toBe(6)
  })

  it('ignora valores inválidos', () => {
    expect(
      parseAdvanced({ sort: 'x', gen: '0,99', cat: 'boss', weak: 'laser', min: '-3' }),
    ).toEqual(EMPTY_ADVANCED)
    expect(advancedToQuery(EMPTY_ADVANCED)).toEqual({})
  })

  it('só pede a tabela quando precisa', () => {
    expect(needsTable(filters({ weakTo: 'ice', favorites: true, sort: 'name' }))).toBe(false)
    expect(needsTable(filters({ sort: 'total' }))).toBe(true)
  })
})

describe('applyAdvanced', () => {
  it('ordena por total, do maior para o menor', () => {
    expect(ids({ sort: 'total', desc: true }).slice(0, 2)).toEqual([150, 151])
  })

  it('geração e categoria', () => {
    expect(ids({ generations: [2] })).toEqual([172])
    expect(ids({ categories: ['mythical'] })).toEqual([151])
    expect(ids({ categories: ['baby'] })).toEqual([172])
  })

  it('formas contam na geração em que estrearam, não na da espécie', () => {
    // Wooper (2ª) e a forma de Paldea (9ª); Vulpix de Alola (7ª); Mega Charizard X (6ª);
    // Growlithe de Hisui (8ª); Tauros de Paldea (9ª).
    const forms = [194, 10253, 10103, 10034, 10229, 10250].map((id) => ({ id, name: `p${id}` }))
    const inGeneration = (...generations: number[]) =>
      applyAdvanced(forms, filters({ generations }), context).map((entry) => entry.id)
    expect(inGeneration(1)).toEqual([])
    expect(inGeneration(2)).toEqual([194])
    expect(inGeneration(6)).toEqual([10034])
    expect(inGeneration(7)).toEqual([10103])
    expect(inGeneration(8)).toEqual([10229])
    expect(inGeneration(9)).toEqual([10253, 10250])
  })

  it('fraco a: gelo acerta Charizard? não (½×2); Bulbasaur sim', () => {
    expect(ids({ weakTo: 'ice' })).toEqual([1])
  })

  it('fraco a usa a geração do jogo (Fada não existia: Clefairy era Normal)', () => {
    expect(ids({ weakTo: 'poison' })).toContain(35)
    expect(ids({ weakTo: 'poison' }, { generation: 1 })).not.toContain(35)
  })

  it('habilidade, total mínimo e favoritos', () => {
    expect(ids({ ability: 'static' })).toEqual([25, 172])
    expect(ids({ minTotal: 600 })).toEqual([150, 151])
    expect(ids({ favorites: true })).toEqual([6, 25])
  })

  it('número decrescente inverte a ordem da fonte', () => {
    expect(ids({ desc: true })[0]).toBe(172)
  })
})

describe('ordenação por nome', () => {
  it('usa o nome exibido, sem distinguir acento ou caixa', () => {
    const entries = [
      { id: 122, name: 'mr-mime' },
      { id: 439, name: 'mime-jr' },
      { id: 866, name: 'mr-rime' },
      { id: 669, name: 'flabebe' },
      { id: 29, name: 'nidoran-f' },
    ]
    const sorted = applyAdvanced(entries, filters({ sort: 'name' }), {
      ...context,
      typesOf: () => undefined,
    })
    expect(sorted.map((entry) => entry.id)).toEqual([669, 439, 122, 866, 29])
  })
})
