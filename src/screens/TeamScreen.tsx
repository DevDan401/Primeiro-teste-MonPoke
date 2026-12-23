import { useState } from "react"
import type { Pokemon, EquipeSalva } from "../types"

interface Props {
  equipe: (Pokemon | null)[]
  equipesSalvas: (EquipeSalva | null)[]
  onVoltar: () => void
  onAbrirPokedex: (slotIndex: number) => void
  onConfrontar: () => void
  onRemover: (slotIndex: number) => void
  onLimpar: () => void
  onSalvarEquipe: (slot: number) => void
  onCarregarEquipe: (slot: number) => void
  onApagarEquipeSalva: (slot: number) => void
}

export function TeamScreen({
  equipe,
  equipesSalvas,
  onVoltar,
  onAbrirPokedex,
  onConfrontar,
  onRemover,
  onLimpar,
  onSalvarEquipe,
  onCarregarEquipe,
  onApagarEquipeSalva,
}: Props) {
  const [mostrarEquipes, setMostrarEquipes] = useState(false)

  const pokemonsSelecionados = equipe.filter(Boolean).length
  const podeConfrontar = pokemonsSelecionados >= 1
  const temAlguem = pokemonsSelecionados >= 1

  return (
    <main className="pagina">
      <section className="pokemon-card">
        <div className="topo-tela">
          <button className="btn-voltar" onClick={onVoltar}>
            ← Voltar
          </button>
          <h1>Minha Equipe</h1>
          <span className="contador-equipe">{pokemonsSelecionados}/6</span>
        </div>

        <p className="instrucao-equipe">
          Clique em um slot para escolher um Pokémon pela Pokédex.
        </p>

        <div className="grid-equipe">
          {Array.from({ length: 6 }, (_, i) => {
            const pokemon = equipe[i] ?? null
            return (
              <div
                key={i}
                className={`slot-equipe ${pokemon ? "slot-preenchido" : "slot-vazio"}`}
              >
                {pokemon ? (
                  <>
                    <img src={pokemon.imagem} alt={pokemon.name} className="slot-imagem" />
                    <span className="slot-nome">{pokemon.name}</span>
                    <div className="slot-stats">
                      <span>❤️ {Math.round(pokemon.hp * 2)}</span>
                      <span>⚔️ {pokemon.attack}</span>
                    </div>
                    <div className="slot-acoes">
                      <button className="btn-slot-trocar" onClick={() => onAbrirPokedex(i)}>
                        Trocar
                      </button>
                      <button className="btn-slot-remover" onClick={() => onRemover(i)}>
                        ✕
                      </button>
                    </div>
                  </>
                ) : (
                  <button className="btn-slot-adicionar" onClick={() => onAbrirPokedex(i)}>
                    <span className="slot-plus">+</span>
                    <span>Slot {i + 1}</span>
                  </button>
                )}
              </div>
            )
          })}
        </div>

        <div className="area-acoes-equipe">
          {podeConfrontar && (
            <button className="btn-batalha btn-confrontar" onClick={onConfrontar}>
              ⚔️ Confronto!
            </button>
          )}
          {temAlguem && (
            <button className="btn-limpar" onClick={onLimpar}>
              🗑️ Limpar equipe
            </button>
          )}
          <button className="btn-equipes-salvas" onClick={() => setMostrarEquipes(true)}>
            💾 Equipes
          </button>
        </div>
      </section>

      {mostrarEquipes && (
        <div className="modal-overlay" onClick={() => setMostrarEquipes(false)}>
          <div className="modal-equipes" onClick={(e) => e.stopPropagation()}>
            <div className="modal-topo">
              <h2>Equipes Salvas</h2>
              <button className="btn-fechar-modal" onClick={() => setMostrarEquipes(false)}>
                ✕
              </button>
            </div>

            <p className="modal-instrucao">
              Salve sua equipe atual ou carregue uma equipe salva.
            </p>

            {equipesSalvas.map((salva, idx) => (
              <div key={idx} className="slot-equipe-salva">
                <div className="equipe-salva-topo">
                  <span className="equipe-salva-label">
                    {salva ? salva.nome : `Slot ${idx + 1} — vazio`}
                  </span>
                  {salva && (
                    <div className="equipe-salva-miniaturas">
                      {salva.pokemons.map((p) => (
                        <img key={p.id} src={p.imagem} alt={p.name} title={p.name} />
                      ))}
                    </div>
                  )}
                </div>
                <div className="equipe-salva-acoes">
                  {salva ? (
                    <>
                      <button
                        className="btn-carregar-equipe"
                        onClick={() => {
                          onCarregarEquipe(idx)
                          setMostrarEquipes(false)
                        }}
                      >
                        ✅ Selecionar
                      </button>
                      <button
                        className="btn-apagar-equipe"
                        onClick={() => onApagarEquipeSalva(idx)}
                      >
                        🗑️ Apagar
                      </button>
                    </>
                  ) : (
                    temAlguem ? (
                      <button
                        className="btn-salvar-equipe"
                        onClick={() => onSalvarEquipe(idx)}
                      >
                        💾 Salvar equipe atual aqui
                      </button>
                    ) : (
                      <span className="equipe-salva-vazia">Monte uma equipe para salvar</span>
                    )
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </main>
  )
}
