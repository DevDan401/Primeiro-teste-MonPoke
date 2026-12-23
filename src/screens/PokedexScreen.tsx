import { useState } from "react"
import type { Pokemon } from "../types"
import { fetchPokemon, buscarSugestoes, type SugestaoPokemon } from "../utils/fetchPokemon"

interface Props {
  onVoltar: () => void
  modoSelecao?: boolean
  onSelecionar?: (pokemon: Pokemon) => void
  equipeAtualIds?: number[]
  equipeAtualNomes?: string[]
}

function CardPokemon({
  pokemon,
  modoSelecao,
  jaNaEquipe,
  onSelecionar,
}: {
  pokemon: Pokemon
  modoSelecao?: boolean
  jaNaEquipe?: boolean
  onSelecionar?: (p: Pokemon) => void
}) {
  return (
    <div className="resultado">
      <div className="imagem-area">
        <img src={pokemon.imagem} alt={pokemon.name} />
      </div>
      <div className="informacoes">
        <span className="id">#{pokemon.id}</span>
        <h2>{pokemon.name}</h2>
        <div className="status">
          <div>
            <strong>{Math.round(pokemon.hp * 2)}</strong>
            <span>Vida</span>
          </div>
          <div>
            <strong>{pokemon.attack}</strong>
            <span>Ataque</span>
          </div>
          <div>
            <strong>{pokemon.defense}</strong>
            <span>Defesa</span>
          </div>
          <div>
            <strong>{pokemon.speed}</strong>
            <span>Velocidade</span>
          </div>
        </div>
        <div className="ataques">
          <h3>Últimos ataques aprendidos</h3>
          <ul>
            {pokemon.ataques.map((ataque) => (
              <li key={ataque}>{ataque}</li>
            ))}
          </ul>
        </div>
        {modoSelecao && onSelecionar && (
          jaNaEquipe ? (
            <p className="aviso-duplicata">⚠️ Este Pokémon já está na sua equipe.</p>
          ) : (
            <button
              className="btn-selecionar"
              onClick={() => onSelecionar(pokemon)}
            >
              ✅ Selecionar para equipe
            </button>
          )
        )}
      </div>
    </div>
  )
}

export function PokedexScreen({
  onVoltar,
  modoSelecao,
  onSelecionar,
  equipeAtualIds = [],
  equipeAtualNomes = [],
}: Props) {
  const [busca, setBusca] = useState("")
  const [pokemon, setPokemon] = useState<Pokemon | null>(null)
  const [sugestoes, setSugestoes] = useState<SugestaoPokemon[]>([])
  const [erro, setErro] = useState("")
  const [carregando, setCarregando] = useState(false)
  const [carregandoSugestoes, setCarregandoSugestoes] = useState(false)

  async function buscarPokemon(e: React.FormEvent) {
    e.preventDefault()
    if (!busca.trim()) {
      setErro("Digite o nome do Pokémon.")
      return
    }

    setErro("")
    setPokemon(null)
    setSugestoes([])
    setCarregando(true)

    try {
      const resultado = await fetchPokemon(busca)

      setPokemon(resultado)
    } catch {
      setErro(`"${busca}" não encontrado. Você quis dizer...`)
      setCarregandoSugestoes(true)
      try {
        const sugs = await buscarSugestoes(busca, equipeAtualNomes)
        setSugestoes(sugs)
      } catch {
        setErro(`"${busca}" não encontrado e não foi possível carregar sugestões.`)
      } finally {
        setCarregandoSugestoes(false)
      }
    } finally {
      setCarregando(false)
    }
  }

  async function escolherSugestao(nome: string) {
    setErro("")
    setSugestoes([])
    setBusca(nome)
    setCarregando(true)
    try {
      const resultado = await fetchPokemon(nome)
      setPokemon(resultado)
    } catch {
      setErro("Erro ao carregar o Pokémon sugerido.")
    } finally {
      setCarregando(false)
    }
  }

  const jaNaEquipe = pokemon ? equipeAtualIds.includes(pokemon.id) : false

  return (
    <main className="pagina">
      <section className="pokemon-card">
        <div className="topo-tela">
          <button className="btn-voltar" onClick={onVoltar}>
            ← Voltar
          </button>
          <h1>Pokédex</h1>
          {modoSelecao ? (
            <span className="badge-selecao">Modo seleção</span>
          ) : (
            <span />
          )}
        </div>

        <form onSubmit={buscarPokemon} className="formulario">
          <input
            type="text"
            placeholder="Digite o nome do Pokémon"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
          <button type="submit" disabled={carregando}>
            {carregando ? "Buscando..." : "Buscar"}
          </button>
        </form>

        {erro && <p className="erro">{erro}</p>}

        {sugestoes.length > 0 && (
          <div className="sugestoes-area">
            {carregandoSugestoes ? (
              <p className="carregando-texto">Buscando sugestões...</p>
            ) : (
              <div className="sugestoes-grid">
                {sugestoes.map((s) => {
                  const sJaEquipe = equipeAtualNomes.includes(s.name)
                  return (
                    <button
                      key={s.name}
                      className={`btn-sugestao ${sJaEquipe ? "btn-sugestao-bloqueado" : ""}`}
                      onClick={() => !sJaEquipe && escolherSugestao(s.name)}
                      disabled={sJaEquipe}
                      title={sJaEquipe ? "Já está na equipe" : s.name}
                    >
                      <img src={s.imagem} alt={s.name} />
                      <span>{s.name}</span>
                      {sJaEquipe && <span className="tag-duplicata">Na equipe</span>}
                    </button>
                  )
                })}
              </div>
            )}
          </div>
        )}

        {pokemon && (
          <div className="um-pokemon">
            <CardPokemon
              pokemon={pokemon}
              modoSelecao={modoSelecao}
              jaNaEquipe={jaNaEquipe}
              onSelecionar={onSelecionar}
            />
          </div>
        )}
      </section>
    </main>
  )
}
