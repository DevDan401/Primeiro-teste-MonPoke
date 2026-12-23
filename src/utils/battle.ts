import type { Pokemon, PokemonBatalha, RoundLog } from "../types"

export function calcularDano(ataque: number, defesa: number): number {
  const dano = ataque * 1.5 - defesa
  return Math.max(5, Math.round(dano))
}

export function criarPokemonBatalha(p: Pokemon): PokemonBatalha {
  const vidaMaxima = Math.round(p.hp * 2)
  return { ...p, vidaAtual: vidaMaxima, vidaMaxima }
}

export function executarRound(
  p1: PokemonBatalha,
  p2: PokemonBatalha,
  roundNum: number
): RoundLog[] {
  const logs: RoundLog[] = []
  const p1Primeiro = p1.speed >= p2.speed

  const primeiro = p1Primeiro ? p1 : p2
  const segundo = p1Primeiro ? p2 : p1

  const dano1 = calcularDano(primeiro.attack, segundo.defense)
  const vidaSegundoAntes = segundo.vidaAtual
  segundo.vidaAtual = Math.max(0, segundo.vidaAtual - dano1)

  const eraPrimeiroAtaque = vidaSegundoAntes === segundo.vidaMaxima
  if (eraPrimeiroAtaque && segundo.vidaAtual === 0) {
    segundo.vidaAtual = 1
  }

  logs.push({
    round: roundNum,
    atacante: primeiro.name,
    defensor: segundo.name,
    dano: dano1,
    vidaRestanteAtacante: primeiro.vidaAtual,
    vidaRestanteDefensor: segundo.vidaAtual,
  })

  if (segundo.vidaAtual > 0) {
    const dano2 = calcularDano(segundo.attack, primeiro.defense)
    const vidaPrimeiroAntes = primeiro.vidaAtual
    primeiro.vidaAtual = Math.max(0, primeiro.vidaAtual - dano2)

    const eraPrimeiroAtaqueDele = vidaPrimeiroAntes === primeiro.vidaMaxima
    if (eraPrimeiroAtaqueDele && primeiro.vidaAtual === 0) {
      primeiro.vidaAtual = 1
    }

    logs.push({
      round: roundNum,
      atacante: segundo.name,
      defensor: primeiro.name,
      dano: dano2,
      vidaRestanteAtacante: segundo.vidaAtual,
      vidaRestanteDefensor: primeiro.vidaAtual,
    })
  }

  return logs
}
