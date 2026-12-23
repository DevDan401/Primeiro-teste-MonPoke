import { useEffect, useRef, useState } from "react"
import type { Pokemon, PokemonBatalha, RoundLog } from "../types"
import { criarPokemonBatalha, executarRound } from "../utils/battle"
import { fetchPokemonAleatorio } from "../utils/fetchPokemon"

interface Props {
  equipeJogador: Pokemon[]
  onVoltar: () => void
}

type FaseBatalha = "carregando" | "lutando" | "escolhendo" | "fim"

export function BattleScreen({ equipeJogador, onVoltar }: Props) {
  const [timeJogador, setTimeJogador] = useState<PokemonBatalha[]>([])
  const [timeOponente, setTimeOponente] = useState<PokemonBatalha[]>([])
  const [idxJogador, setIdxJogador] = useState(0)
  const [idxOponente, setIdxOponente] = useState(0)
  const [fase, setFase] = useState<FaseBatalha>("carregando")
  const [logs, setLogs] = useState<RoundLog[]>([])
  const [vencedor, setVencedor] = useState<"jogador" | "oponente" | null>(null)
  const [erroCarregar, setErroCarregar] = useState("")
  const [roundAtual, setRoundAtual] = useState(1)
  const logRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    async function carregarOponente() {
      try {
        const idsJogador = equipeJogador.map((p) => p.id)
        const idsUsados = [...idsJogador]
        const pokemonsOponente: Pokemon[] = []

        for (let i = 0; i < equipeJogador.length; i++) {
          const p = await fetchPokemonAleatorio(idsUsados)
          pokemonsOponente.push(p)
          idsUsados.push(p.id)
        }

        setTimeJogador(equipeJogador.map(criarPokemonBatalha))
        setTimeOponente(pokemonsOponente.map(criarPokemonBatalha))
        setFase("lutando")
      } catch {
        setErroCarregar("Erro ao carregar time do oponente. Tente novamente.")
      }
    }
    carregarOponente()
  }, [equipeJogador])

  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight
    }
  }, [logs])

  function executarProximoRound() {
    if (fase !== "lutando") return

    const novosJogador = timeJogador.map((p) => ({ ...p }))
    const novosOponente = timeOponente.map((p) => ({ ...p }))

    const ativo1 = novosJogador[idxJogador]
    const ativo2 = novosOponente[idxOponente]

    const novosLogs = executarRound(ativo1, ativo2, roundAtual)

    setLogs((prev) => [...prev, ...novosLogs])
    setRoundAtual((r) => r + 1)
    setTimeJogador(novosJogador)
    setTimeOponente(novosOponente)

    const jogadorMorreu = ativo1.vidaAtual <= 0
    const oponenteMorreu = ativo2.vidaAtual <= 0

    if (jogadorMorreu || oponenteMorreu) {
      let proxOponente = idxOponente
      if (oponenteMorreu) {
        proxOponente = novosOponente.findIndex((p, i) => i > idxOponente && p.vidaAtual > 0)
        if (proxOponente === -1) {
          setVencedor("jogador")
          setFase("fim")
          return
        }
        setIdxOponente(proxOponente)
      }

      if (jogadorMorreu) {
        const algumVivo = novosJogador.some((p, i) => i !== idxJogador && p.vidaAtual > 0)
        if (!algumVivo) {
          setVencedor("oponente")
          setFase("fim")
          return
        }
        setFase("escolhendo")
      }
    }
  }

  function escolherPokemon(idx: number) {
    setIdxJogador(idx)
    setFase("lutando")
  }

  const ativoJogador = timeJogador[idxJogador]
  const ativoOponente = timeOponente[idxOponente]

  if (fase === "carregando") {
    return (
      <main className="pagina">
        <section className="pokemon-card battle-card">
          {erroCarregar ? (
            <>
              <p className="erro">{erroCarregar}</p>
              <button onClick={onVoltar}>← Voltar</button>
            </>
          ) : (
            <p className="carregando-texto">⏳ Preparando o time do oponente...</p>
          )}
        </section>
      </main>
    )
  }

  if (fase === "fim") {
    return (
      <main className="pagina">
        <section className="pokemon-card battle-card">
          <div className={`resultado-final ${vencedor === "jogador" ? "vitoria" : "derrota"}`}>
            {vencedor === "jogador" ? (
              <>
                <div className="resultado-emoji">🏆</div>
                <h2>Você venceu!</h2>
                <p>Seu time derrotou todos os Pokémons do oponente!</p>
              </>
            ) : (
              <>
                <div className="resultado-emoji">💀</div>
                <h2>Você perdeu...</h2>
                <p>Todos os seus Pokémons foram derrotados.</p>
              </>
            )}
            <button className="btn-voltar-inicio" onClick={onVoltar}>
              ← Voltar ao início
            </button>
          </div>
        </section>
      </main>
    )
  }

  if (fase === "escolhendo") {
    return (
      <main className="pagina">
        <section className="pokemon-card battle-card">
          <h2 className="escolha-titulo">
            💀 {ativoJogador?.name} foi derrotado!
          </h2>
          <p className="escolha-subtitulo">Escolha o próximo Pokémon:</p>
          <div className="lista-escolha">
            {timeJogador.map((p, i) => {
              if (i === idxJogador || p.vidaAtual <= 0) return null
              return (
                <button key={p.id} className="btn-escolha-pokemon" onClick={() => escolherPokemon(i)}>
                  <img src={p.imagem} alt={p.name} />
                  <div className="escolha-info">
                    <span className="escolha-nome">{p.name}</span>
                    <span className="escolha-vida">❤️ {p.vidaAtual}/{p.vidaMaxima}</span>
                  </div>
                </button>
              )
            })}
          </div>
        </section>
      </main>
    )
  }

  return (
    <main className="pagina pagina-batalha">
      <section className="pokemon-card battle-card">
        <div className="topo-tela">
          <button className="btn-voltar" onClick={onVoltar}>← Sair</button>
          <h1>⚔️ Batalha</h1>
          <span />
        </div>

        <div className="arena">
          <div className="lado-batalha lado-oponente">
            <p className="label-lado">Oponente</p>
            <div className="batalha-imagem-area">
              <img src={ativoOponente.imagem} alt={ativoOponente.name} />
            </div>
            <p className="batalha-nome">{ativoOponente.name}</p>
            <div className="barra-vida-wrapper">
              <div
                className="barra-vida"
                style={{
                  width: `${Math.max(0, (ativoOponente.vidaAtual / ativoOponente.vidaMaxima) * 100)}%`,
                  backgroundColor: corVida(ativoOponente.vidaAtual, ativoOponente.vidaMaxima),
                }}
              />
            </div>
            <p className="vida-texto">{ativoOponente.vidaAtual}/{ativoOponente.vidaMaxima}</p>
            <p className="batalha-stats">
              ⚔️ {ativoOponente.attack} &nbsp;🛡️ {ativoOponente.defense} &nbsp;💨 {ativoOponente.speed}
            </p>
          </div>

          <span className="vs">VS</span>

          <div className="lado-batalha lado-jogador">
            <p className="label-lado">Você</p>
            <div className="batalha-imagem-area">
              <img src={ativoJogador.imagem} alt={ativoJogador.name} />
            </div>
            <p className="batalha-nome">{ativoJogador.name}</p>
            <div className="barra-vida-wrapper">
              <div
                className="barra-vida"
                style={{
                  width: `${Math.max(0, (ativoJogador.vidaAtual / ativoJogador.vidaMaxima) * 100)}%`,
                  backgroundColor: corVida(ativoJogador.vidaAtual, ativoJogador.vidaMaxima),
                }}
              />
            </div>
            <p className="vida-texto">{ativoJogador.vidaAtual}/{ativoJogador.vidaMaxima}</p>
            <p className="batalha-stats">
              ⚔️ {ativoJogador.attack} &nbsp;🛡️ {ativoJogador.defense} &nbsp;💨 {ativoJogador.speed}
            </p>
          </div>
        </div>

        <div className="times-wrapper">
          <div className="mini-time">
            <p className="mini-time-label">Time Oponente</p>
            {timeOponente.map((p, i) => (
              <span
                key={p.id + i}
                className={`mini-slot ${p.vidaAtual <= 0 ? "mini-morto" : ""} ${i === idxOponente ? "mini-ativo" : ""}`}
                title={p.name}
              >
                <img src={p.imagem} alt={p.name} />
              </span>
            ))}
          </div>
          <div className="mini-time">
            <p className="mini-time-label">Meu Time</p>
            {timeJogador.map((p, i) => (
              <span
                key={p.id + i}
                className={`mini-slot ${p.vidaAtual <= 0 ? "mini-morto" : ""} ${i === idxJogador ? "mini-ativo" : ""}`}
                title={p.name}
              >
                <img src={p.imagem} alt={p.name} />
              </span>
            ))}
          </div>
        </div>

        <div className="log-batalha" ref={logRef}>
          <h3>Log da Batalha</h3>
          {logs.length === 0 && (
            <p className="log-vazio">Clique em "Próximo Round" para começar!</p>
          )}
          {logs.map((log, i) => (
            <div key={i} className="round">
              <p>
                <strong>Round {log.round}</strong> —{" "}
                <strong style={{ textTransform: "capitalize" }}>{log.atacante}</strong>{" "}
                causou <strong>{log.dano}</strong> de dano em{" "}
                <strong style={{ textTransform: "capitalize" }}>{log.defensor}</strong>
                {" "}→ vida restante: <strong>{log.vidaRestanteDefensor}</strong>
              </p>
            </div>
          ))}
        </div>

        <button className="btn-batalha btn-round" onClick={executarProximoRound}>
          ▶ Próximo Round
        </button>
      </section>
    </main>
  )
}

function corVida(atual: number, maxima: number): string {
  const pct = atual / maxima
  if (pct > 0.5) return "#4caf50"
  if (pct > 0.25) return "#ff9800"
  return "#f44336"
}
