// A barra acima dos cartões: botões de filtro, campo de busca, "Adicionar da lista" e "Nova cápsula".
import "./Filtros.css";

const FILTROS = [
  { valor: "todas", texto: "Todas" },
  { valor: "cafe", texto: "Café puro" },
  { valor: "leite", texto: "Com leite" },
  { valor: "choco", texto: "Chocolate" },
  { valor: "cha", texto: "Chás e outros" },
  { valor: "frio", texto: "Gelados" },
  { valor: "acabando", texto: "Acabando" },
];

// Os valores e os `set...` vêm do Catalogo: este componente mostra e avisa, mas não guarda nada.
export default function Filtros({
  filtro,
  setFiltro,
  busca,
  setBusca,
  abrirNovaCapsula,
  abrirListaPronta,
}) {
  return (
    <div className="toolbar">
      <div className="chips" role="group" aria-label="Filtrar">
        {FILTROS.map((opcao) => (
          <button
            key={opcao.valor}
            type="button"
            className="chip"
            aria-pressed={opcao.valor === filtro}
            onClick={() => setFiltro(opcao.valor)}
          >
            {opcao.texto}
          </button>
        ))}
      </div>
      <input
        type="search"
        className="search"
        placeholder="Buscar sabor…"
        aria-label="Buscar sabor"
        value={busca}
        onChange={(evento) => setBusca(evento.target.value)}
      />
      <button type="button" className="btn" onClick={abrirListaPronta}>
        Adicionar da lista
      </button>
      <button type="button" className="btn primary" onClick={abrirNovaCapsula}>
        Nova cápsula
      </button>
    </div>
  );
}
