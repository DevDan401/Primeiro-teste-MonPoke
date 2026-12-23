import { useState } from "react"
import "./App.css"
import type { Pokemon, Tela, EquipeSalva } from "./types"
import { HomeScreen } from "./screens/HomeScreen"
import { PokedexScreen } from "./screens/PokedexScreen"
import { TeamScreen } from "./screens/TeamScreen"
import { BattleScreen } from "./screens/BattleScreen"

const SLOTS_EQUIPES_SALVAS = 2

export default function App() {
  const [tela, setTela] = useState<Tela>("home")
  const [telaAnterior, setTelaAnterior] = useState<Tela>("home")

  const [equipe, setEquipe] = useState<(Pokemon | null)[]>(Array(6).fill(null))
  const [slotEditando, setSlotEditando] = useState<number | null>(null)

  const [equipesSalvas, setEquipesSalvas] = useState<(EquipeSalva | null)[]>(
    Array(SLOTS_EQUIPES_SALVAS).fill(null)
  )

  function navegar(destino: Tela) {
    setTelaAnterior(tela)
    setTela(destino)
  }

  function abrirPokedexParaSlot(slotIndex: number) {
    setSlotEditando(slotIndex)
    navegar("pokedex")
  }

  function selecionarPokemonParaEquipe(pokemon: Pokemon) {
    if (slotEditando === null) return
    setEquipe((prev) => {
      const nova = [...prev]
      nova[slotEditando] = pokemon
      return nova
    })
    setSlotEditando(null)
    navegar("equipe")
  }

  function removerDaEquipe(slotIndex: number) {
    setEquipe((prev) => {
      const nova = [...prev]
      nova[slotIndex] = null
      return nova
    })
  }

  function limparEquipe() {
    setEquipe(Array(6).fill(null))
  }

  function voltarDaPokedex() {
    setSlotEditando(null)
    navegar(telaAnterior === "equipe" ? "equipe" : "home")
  }

  function salvarEquipe(slot: number) {
    const preenchidos = equipe.filter(Boolean) as Pokemon[]
    if (preenchidos.length === 0) return
    const nomeEquipe = `Equipe ${slot + 1} (${preenchidos.map((p) => p.name).join(", ")})`
    setEquipesSalvas((prev) => {
      const nova = [...prev]
      nova[slot] = { nome: nomeEquipe, pokemons: preenchidos }
      return nova
    })
  }

  function carregarEquipe(slot: number) {
    const salva = equipesSalvas[slot]
    if (!salva) return
    const novaEquipe: (Pokemon | null)[] = Array(6).fill(null)
    salva.pokemons.forEach((p, i) => {
      novaEquipe[i] = p
    })
    setEquipe(novaEquipe)
  }

  function apagarEquipeSalva(slot: number) {
    setEquipesSalvas((prev) => {
      const nova = [...prev]
      nova[slot] = null
      return nova
    })
  }

  const equipeAtualIds = equipe.filter(Boolean).map((p) => p!.id)
  const equipeAtualIdsParaPokedex =
    slotEditando !== null && equipe[slotEditando]
      ? equipeAtualIds.filter((id) => id !== equipe[slotEditando]!.id)
      : equipeAtualIds
  const equipeAtualNomesParaPokedex = equipe
    .filter((p, i) => p !== null && !(slotEditando !== null && i === slotEditando))
    .map((p) => p!.name)

  const equipePreenchida = equipe.filter(Boolean) as Pokemon[]

  if (tela === "home") {
    return (
      <HomeScreen
        onEquipe={() => navegar("equipe")}
        onPokedex={() => {
          setSlotEditando(null)
          navegar("pokedex")
        }}
      />
    )
  }

  if (tela === "pokedex") {
    return (
      <PokedexScreen
        onVoltar={voltarDaPokedex}
        modoSelecao={slotEditando !== null}
        onSelecionar={selecionarPokemonParaEquipe}
        equipeAtualIds={equipeAtualIdsParaPokedex}
        equipeAtualNomes={equipeAtualNomesParaPokedex}
      />
    )
  }

  if (tela === "equipe") {
    return (
      <TeamScreen
        equipe={equipe}
        equipesSalvas={equipesSalvas}
        onVoltar={() => navegar("home")}
        onAbrirPokedex={abrirPokedexParaSlot}
        onConfrontar={() => navegar("batalha")}
        onRemover={removerDaEquipe}
        onLimpar={limparEquipe}
        onSalvarEquipe={salvarEquipe}
        onCarregarEquipe={carregarEquipe}
        onApagarEquipeSalva={apagarEquipeSalva}
      />
    )
  }

  if (tela === "batalha") {
    return (
      <BattleScreen
        equipeJogador={equipePreenchida}
        onVoltar={() => navegar("home")}
      />
    )
  }

  return null
}
