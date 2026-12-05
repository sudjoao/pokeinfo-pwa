import { describe, expect, it } from 'vitest'
import { GAMES } from '@/data/games'
import type { StaticLocations } from '@/types/pokemon'
import { groupLocationsByGame, visibleEntries } from '@/utils/encounters'
import {
  SHARD_SIZE,
  bulbapediaLocationsUrl,
  loadStaticLocations,
  shardOf,
  splitLocationLine,
} from '@/utils/staticLocations'

const TINKATINK = 957

describe('shardOf', () => {
  it('agrupa as espécies em faixas de SHARD_SIZE, a partir do id 1', () => {
    expect(shardOf(1)).toBe(0)
    expect(shardOf(SHARD_SIZE)).toBe(0)
    expect(shardOf(SHARD_SIZE + 1)).toBe(1)
    expect(shardOf(1025)).toBe(8)
  })
})

describe('splitLocationLine', () => {
  it('separa a região do começo da linha', () => {
    expect(splitLocationLine('South Province: Area Two, Area Three')).toEqual({
      label: 'South Province',
      text: 'Area Two, Area Three',
    })
  })

  it('não trata como região um ":" dentro de parênteses ou longe do começo', () => {
    expect(splitLocationLine('Tera Raid Battles (2★)')).toEqual({
      label: null,
      text: 'Tera Raid Battles (2★)',
    })
    expect(splitLocationLine('Hyperspace Lumiose (Note: requires scan)').label).toBeNull()
  })
})

describe('bulbapediaLocationsUrl', () => {
  it('monta o título da página a partir do slug da espécie', () => {
    expect(bulbapediaLocationsUrl(TINKATINK, 'tinkatink')).toBe(
      'https://bulbapedia.bulbagarden.net/wiki/Tinkatink_(Pok%C3%A9mon)#Game_locations',
    )
  })

  it('usa o nome da Bulbapedia quando o slug não basta', () => {
    expect(bulbapediaLocationsUrl(122, 'mr-mime')).toContain('/wiki/Mr._Mime_(Pok%C3%A9mon)')
    expect(bulbapediaLocationsUrl(772, 'type-null')).toContain(
      `/wiki/${encodeURIComponent('Type:_Null_(Pokémon)')}`,
    )
  })
})

describe('groupLocationsByGame', () => {
  const statics: StaticLocations = {
    'scarlet-violet': [{ lines: ['South Province: Area Two'] }],
    'legends-arceus': [{ lines: [], unavailable: true }],
  }
  const encounters = {
    'sword-shield': [
      { area: 'route-1', methods: ['walk'], minLevel: 2, maxLevel: 4, onlyIn: null },
    ],
    // Dado da PokéAPI num jogo sem `hasEncounterData` é ignorado: vale a Bulbapedia.
    'scarlet-violet': [{ area: 'x', methods: ['walk'], minLevel: 1, maxLevel: 1, onlyIn: null }],
  }

  it('usa a PokéAPI nos jogos que ela cobre e a Bulbapedia nos outros, na ordem de GAMES', () => {
    const groups = groupLocationsByGame(encounters, statics)
    expect(groups.map((group) => group.game.slug)).toEqual(['sword-shield', 'scarlet-violet'])
    expect(groups[0]!.locations).toHaveLength(1)
    expect(groups[1]!.entries).toEqual([{ lines: ['South Province: Area Two'] }])
  })

  it('sem o arquivo da Bulbapedia, só os jogos da PokéAPI', () => {
    expect(groupLocationsByGame(encounters, null).map((group) => group.game.slug)).toEqual([
      'sword-shield',
    ])
  })

  it('esconde entradas "Unobtainable" (sem linhas)', () => {
    expect(visibleEntries(statics['legends-arceus'])).toEqual([])
    expect(visibleEntries(undefined)).toEqual([])
  })
})

describe('dados gerados (scripts/gen-locations.mjs)', () => {
  it('Tinkatink aparece em Scarlet/Violet, só por troca no Z-A e não existe no BDSP', async () => {
    const locations = await loadStaticLocations(TINKATINK)
    expect(locations['scarlet-violet']?.[0]?.lines[0]).toMatch(/^South Province: /)
    expect(locations['legends-za']?.[0]).toMatchObject({ unavailable: true })
    expect(locations['brilliant-diamond-shining-pearl']).toBeUndefined()
  })

  it('só usa jogos sem dados da PokéAPI e versões que existem no jogo', () => {
    const shards = import.meta.glob<Record<number, StaticLocations>>(
      '../../data/generated/locations/shard-*.ts',
      { eager: true, import: 'LOCATIONS' },
    )
    const targets = new Map(GAMES.filter((game) => !game.hasEncounterData).map((g) => [g.slug, g]))
    let species = 0
    for (const locations of Object.values(shards)) {
      for (const [id, games] of Object.entries(locations)) {
        species++
        for (const [slug, entries] of Object.entries(games)) {
          const game = targets.get(slug)
          expect(game, `${id}: ${slug}`).toBeDefined()
          for (const entry of entries) {
            if (entry.onlyIn) expect(game!.versions.map((v) => v.slug)).toContain(entry.onlyIn)
            for (const line of entry.lines) expect(line, `${id}`).not.toMatch(/[{}[\]<>|]/)
          }
        }
      }
    }
    expect(species).toBeGreaterThan(1000)
  })

  it('separa as versões quando o texto muda (Tauros de Paldea)', async () => {
    const entries = (await loadStaticLocations(128))['scarlet-violet'] ?? []
    expect(entries.filter((entry) => !entry.dlc).map((entry) => entry.onlyIn)).toEqual([
      'scarlet',
      'violet',
    ])
  })
})
