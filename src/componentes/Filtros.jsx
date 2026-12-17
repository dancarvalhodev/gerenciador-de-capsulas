const FILTROS = [
  { valor: "todas", texto: "Todas" },
  { valor: "cafe", texto: "Café puro" },
  { valor: "leite", texto: "Com leite" },
  { valor: "choco", texto: "Chocolate" },
  { valor: "cha", texto: "Chás e outros" },
  { valor: "frio", texto: "Gelados" },
  { valor: "acabando", texto: "Acabando" },
];

export default function Filtros({ filtro, aoMudarFiltro, busca, aoMudarBusca }) {
  return (
    <div className="toolbar">
      <div className="chips" role="group" aria-label="Filtrar">
        {FILTROS.map(({ valor, texto }) => (
          <button
            key={valor}
            type="button"
            className="chip"
            aria-pressed={valor === filtro}
            onClick={() => aoMudarFiltro(valor)}
          >
            {texto}
          </button>
        ))}
      </div>
      <input
        type="search"
        className="search"
        placeholder="Buscar sabor…"
        aria-label="Buscar sabor"
        value={busca}
        onChange={(evento) => aoMudarBusca(evento.target.value)}
      />
    </div>
  );
}
