import type { Pokemon } from "../types"

export async function fetchPokemon(nome: string): Promise<Pokemon> {
  const resposta = await fetch(
    `https://pokeapi.co/api/v2/pokemon/${nome.toLowerCase().trim()}`
  )
  if (!resposta.ok) throw new Error("Pokémon não encontrado")
  const dados = await resposta.json()

  return {
    id: dados.id,
    name: dados.name,
    imagem: dados.sprites.other.home.front_default ?? dados.sprites.front_default,
    hp: dados.stats[0].base_stat,
    attack: dados.stats[1].base_stat,
    defense: dados.stats[2].base_stat,
    speed: dados.stats[5].base_stat,
    ataques: dados.moves
      .slice(-4)
      .map((m: { move: { name: string } }) => m.move.name),
  }
}

const POOL_IDS = Array.from({ length: 386 }, (_, i) => i + 1)

export async function fetchPokemonAleatorio(excludeIds: number[] = []): Promise<Pokemon> {
  const pool = POOL_IDS.filter((id) => !excludeIds.includes(id))
  const fonte = pool.length > 0 ? pool : POOL_IDS
  const id = fonte[Math.floor(Math.random() * fonte.length)]
  return fetchPokemon(String(id))
}

function levenshtein(a: string, b: string): number {
  const m = a.length
  const n = b.length
  const dp: number[][] = Array.from({ length: m + 1 }, (_, i) =>
    Array.from({ length: n + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0))
  )
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      dp[i][j] =
        a[i - 1] === b[j - 1]
          ? dp[i - 1][j - 1]
          : 1 + Math.min(dp[i - 1][j - 1], dp[i - 1][j], dp[i][j - 1])
    }
  }
  return dp[m][n]
}

let listaNomes: string[] | null = null

async function getListaNomes(): Promise<string[]> {
  if (listaNomes) return listaNomes
  const resposta = await fetch("https://pokeapi.co/api/v2/pokemon?limit=386")
  const dados = await resposta.json()
  listaNomes = dados.results.map((p: { name: string }) => p.name)
  return listaNomes!
}

export interface SugestaoPokemon {
  name: string
  imagem: string
}

export async function buscarSugestoes(
  busca: string,
  excludeNames: string[] = []
): Promise<SugestaoPokemon[]> {
  const termo = busca.toLowerCase().trim()
  const nomes = await getListaNomes()

  const nomesDisponiveis = nomes.filter((n) => !excludeNames.includes(n))

  const ordenados = nomesDisponiveis
    .map((nome) => ({ nome, dist: levenshtein(termo, nome) }))
    .sort((a, b) => a.dist - b.dist)

  const top3 = ordenados.slice(0, 3)

  const sugestoes = await Promise.all(
    top3.map(async ({ nome, dist }) => {
      let nomeFinal = nome
      if (dist > termo.length) {
        const aleatorio = nomesDisponiveis[Math.floor(Math.random() * nomesDisponiveis.length)]
        nomeFinal = aleatorio ?? nome
      }
      const resposta = await fetch(`https://pokeapi.co/api/v2/pokemon/${nomeFinal}`)
      const dados = await resposta.json()
      return {
        name: dados.name,
        imagem:
          dados.sprites.other.home.front_default ??
          dados.sprites.front_default ??
          "",
      }
    })
  )

  return sugestoes
}
