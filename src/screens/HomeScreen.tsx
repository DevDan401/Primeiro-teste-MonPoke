interface Props {
  onEquipe: () => void
  onPokedex: () => void
}

export function HomeScreen({ onEquipe, onPokedex }: Props) {
  return (
    <main className="pagina">
      <section className="home-card">
        <div className="home-pokeball" />
        <h1 className="home-titulo">Pokémon</h1>
        <p className="home-subtitulo">Escolha sua jornada</p>
        <div className="home-botoes">
          <button className="btn-home btn-equipe" onClick={onEquipe}>
            🧩 Batalha
          </button>
          <button className="btn-home btn-pokedex" onClick={onPokedex}>
            📖 Pokédex
          </button>
        </div>
      </section>
    </main>
  )
}
