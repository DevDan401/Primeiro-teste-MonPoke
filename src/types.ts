export interface Pokemon {
  id: number
  name: string
  imagem: string
  hp: number
  attack: number
  defense: number
  speed: number
  ataques: string[]
}

export interface PokemonBatalha extends Pokemon {
  vidaAtual: number
  vidaMaxima: number
}

export interface RoundLog {
  round: number
  atacante: string
  defensor: string
  dano: number
  vidaRestanteAtacante: number
  vidaRestanteDefensor: number
}

export type Tela =
  | "home"
  | "equipe"
  | "pokedex"
  | "batalha"

export interface SlotEquipe {
  slotIndex: number
  pokemon: Pokemon | null
}

export interface EquipeSalva {
  nome: string
  pokemons: Pokemon[]
}
