// A aba Catálogo: dica, resumo, filtros, os cartões, a janela de editar e o aviso de desfazer.
import { useState } from "react";
import AvisoDesfazer from "../componentes/AvisoDesfazer.jsx";
import CartaoDoSabor from "../componentes/CartaoDoSabor.jsx";
import DicaDaMaquina from "../componentes/DicaDaMaquina.jsx";
import EditorDeCapsula from "../componentes/EditorDeCapsula.jsx";
import Filtros from "../componentes/Filtros.jsx";
import Resumo from "../componentes/Resumo.jsx";
import { combinaComFiltroEBusca, compararEsgotadosNoFim } from "../utils/capsulas.js";

export default function Catalogo({ capsulas, falhou, idDoUsuario, maquina, irParaAdicionar }) {
  const [filtro, setFiltro] = useState("todas");
  const [busca, setBusca] = useState("");
  const [capsulaEmEdicao, setCapsulaEmEdicao] = useState(null); // null = editor fechado
  const [ultimaMudanca, setUltimaMudanca] = useState(null); // null = sem aviso de desfazer

  function abrirEdicao(capsula) {
    setCapsulaEmEdicao(capsula);
  }

  function fecharEditor() {
    setCapsulaEmEdicao(null);
  }

  // Um objeto novo a cada mudança: é isso que faz o aviso novo recomeçar os 5 segundos.
  function avisarMudanca(capsula, variacao) {
    setUltimaMudanca({ capsula: capsula, variacao: variacao });
  }

  function fecharAviso() {
    setUltimaMudanca(null);
  }

  // O filtro, a busca e o editor moram aqui porque a lista de cartões depende deles.
  return (
    <main className="app">
      <DicaDaMaquina maquina={maquina} />
      <Resumo capsulas={capsulas} />
      <Filtros filtro={filtro} setFiltro={setFiltro} busca={busca} setBusca={setBusca} />
      <ListaDeCartoes
        capsulas={capsulas}
        falhou={falhou}
        filtro={filtro}
        busca={busca}
        maquina={maquina}
        idDoUsuario={idDoUsuario}
        abrirEdicao={abrirEdicao}
        avisarMudanca={avisarMudanca}
        irParaAdicionar={irParaAdicionar}
      />
      {ultimaMudanca !== null && (
        <AvisoDesfazer mudanca={ultimaMudanca} idDoUsuario={idDoUsuario} fechar={fecharAviso} />
      )}
      {/* Fechado, o editor nem existe: cada abertura começa do zero, com os dados certos. */}
      {capsulaEmEdicao !== null && (
        <EditorDeCapsula
          capsula={capsulaEmEdicao}
          idDoUsuario={idDoUsuario}
          fechar={fecharEditor}
        />
      )}
      <p className="fine">
        As barras vêm da tampa de cada cápsula (escala de 1 a 7). Os valores da lista pronta são
        sugestões; se a tampa disser outra coisa, edite o cartão. Os ml são aproximados, cerca de 30
        ml por barra.
      </p>
    </main>
  );
}

function ListaDeCartoes({
  capsulas,
  falhou,
  filtro,
  busca,
  maquina,
  idDoUsuario,
  abrirEdicao,
  avisarMudanca,
  irParaAdicionar,
}) {
  // Primeiro, os casos em que não há cartões para mostrar.
  if (falhou) {
    return <Aviso texto="Não deu para carregar seu catálogo. Recarregue a página." />;
  }
  if (capsulas === null) {
    return <Aviso texto="Carregando seu catálogo…" />;
  }
  if (capsulas.length === 0) {
    return <CatalogoVazio irParaAdicionar={irParaAdicionar} />;
  }

  // Não precisa de useState: esta lista é recalculada a cada redesenho.
  const visiveis = capsulas.filter((capsula) => combinaComFiltroEBusca(capsula, filtro, busca));
  visiveis.sort(compararEsgotadosNoFim);

  if (visiveis.length === 0) {
    return <Aviso texto="Nenhum sabor neste filtro." />;
  }

  // `map` transforma cada cápsula num cartão; `key` diz ao React qual cartão é de quem.
  return (
    <div className="grid">
      {visiveis.map((capsula) => (
        <CartaoDoSabor
          key={capsula.id}
          capsula={capsula}
          maquina={maquina}
          idDoUsuario={idDoUsuario}
          abrirEdicao={abrirEdicao}
          avisarMudanca={avisarMudanca}
        />
      ))}
    </div>
  );
}

// Para quem ainda não tem nenhum sabor: leva para a aba Adicionar.
function CatalogoVazio({ irParaAdicionar }) {
  return (
    <div className="empty">
      <h3>Seu catálogo está vazio</h3>
      <p>
        Comece pela lista pronta: marque os sabores que vieram na caixa e quantos de cada. Depois
        confira as barras na tampa e ajuste o que for diferente.
      </p>
      <button type="button" className="btn primary" onClick={irParaAdicionar}>
        Ir para Adicionar
      </button>
    </div>
  );
}

function Aviso({ texto }) {
  return (
    <div className="empty">
      <p>{texto}</p>
    </div>
  );
}
