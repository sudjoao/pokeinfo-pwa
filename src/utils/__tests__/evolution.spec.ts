import { describe, expect, it } from 'vitest'
import type { EvolutionNode } from '@/types/pokemon'
import { linearEvolutionPath } from '@/utils/evolution'

function node(speciesId: number, evolvesTo: EvolutionNode[] = []): EvolutionNode {
  return { speciesId, name: `p${speciesId}`, isBaby: false, methods: [], evolvesTo }
}

describe('linearEvolutionPath', () => {
  it('lista os estágios de uma cadeia sem ramificação, da base ao último', () => {
    const chain = node(4, [node(5, [node(6)])])
    expect(linearEvolutionPath(chain)?.map((stage) => stage.speciesId)).toEqual([4, 5, 6])
  })

  it('aceita espécie sem evolução (um estágio só)', () => {
    expect(linearEvolutionPath(node(132))?.map((stage) => stage.speciesId)).toEqual([132])
  })

  it('devolve null quando a base ramifica (Eevee)', () => {
    expect(linearEvolutionPath(node(133, [node(134), node(135), node(136)]))).toBeNull()
  })

  it('devolve null quando um estágio do meio ramifica (Oddish → Gloom → Vileplume/Bellossom)', () => {
    expect(linearEvolutionPath(node(43, [node(44, [node(45), node(182)])]))).toBeNull()
  })
})
