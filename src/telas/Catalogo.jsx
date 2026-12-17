import { useState } from "react";
import CartaoDoSabor from "../componentes/CartaoDoSabor.jsx";
import DicaDaMaquina from "../componentes/DicaDaMaquina.jsx";
import Filtros from "../componentes/Filtros.jsx";
import Resumo from "../componentes/Resumo.jsx";
import { useCapsulas } from "../hooks/useCapsulas.js";
import { combinaComFiltroEBusca, compararEsgotadosNoFim } from "../utils/capsulas.js";

// Caixa com uma mensagem simples (carregando, erro, filtro sem resultado).
function Aviso({ children }) {
  return (
    <div className="empty">
      <p>{children}</p>
    </div>
  );
}

function ListaDeCartoes({ capsulas, erro, filtro, busca, maquina }) {
  if (erro) return <Aviso>{erro}</Aviso>;
  if (capsulas === null) return <Aviso>Carregando seu catálogo…</Aviso>;
  if (!capsulas.length) {
    return (
      <div className="empty">
        <h3>Seu catálogo está vazio</h3>
      </div>
    );
  }

  const capsulasVisiveis = capsulas
    .filter((capsula) => combinaComFiltroEBusca(capsula, filtro, busca))
    .sort(compararEsgotadosNoFim);
  if (!capsulasVisiveis.length) return <Aviso>Nenhum sabor neste filtro.</Aviso>;
  return (
    <div className="grid">
      {capsulasVisiveis.map((capsula) => (
        <CartaoDoSabor key={capsula.id} capsula={capsula} maquina={maquina} />
      ))}
    </div>
  );
}

export default function Catalogo({ idDoUsuario, maquina }) {
  const { capsulas, erro } = useCapsulas(idDoUsuario);
  const [filtro, setFiltro] = useState("todas");
  const [busca, setBusca] = useState("");

  return (
    <main className="app">
      <DicaDaMaquina maquina={maquina} />
      {capsulas?.length > 0 && <Resumo capsulas={capsulas} />}
      <Filtros filtro={filtro} aoMudarFiltro={setFiltro} busca={busca} aoMudarBusca={setBusca} />
      <ListaDeCartoes
        capsulas={capsulas}
        erro={erro}
        filtro={filtro}
        busca={busca}
        maquina={maquina}
      />
      <p className="fine">
        As barras vêm da tampa de cada cápsula (escala de 1 a 7). Os valores da lista pronta são
        sugestões; se a tampa disser outra coisa, edite o cartão. Os ml são aproximados, cerca de 30
        ml por barra.
      </p>
    </main>
  );
}
