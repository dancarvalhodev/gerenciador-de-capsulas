// A barra presa no pé da tela, com as três abas: Catálogo, Adicionar e Histórico.
import "./NavInferior.css";

const ABAS = [
  { valor: "catalogo", texto: "Catálogo" },
  { valor: "adicionar", texto: "Adicionar" },
  { valor: "historico", texto: "Histórico" },
];

// A aba aberta e o `setAba` vêm do App: este componente só mostra e avisa o clique.
export default function NavInferior({ aba, setAba }) {
  return (
    <nav className="nav-inferior" aria-label="Abas">
      {ABAS.map((opcao) => (
        <button
          key={opcao.valor}
          type="button"
          aria-current={opcao.valor === aba ? "page" : undefined}
          onClick={() => setAba(opcao.valor)}
        >
          {opcao.texto}
        </button>
      ))}
    </nav>
  );
}
