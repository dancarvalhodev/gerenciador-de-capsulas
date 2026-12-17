// A tela principal: dica, resumo, filtros, os cartões e a janela do editor.
import { useState } from "react";
import CartaoDoSabor from "../componentes/CartaoDoSabor.jsx";
import DicaDaMaquina from "../componentes/DicaDaMaquina.jsx";
import EditorDeCapsula from "../componentes/EditorDeCapsula.jsx";
import Filtros from "../componentes/Filtros.jsx";
import Resumo from "../componentes/Resumo.jsx";
import { useCapsulas } from "../hooks/useCapsulas.js";
import { combinaComFiltroEBusca, compararEsgotadosNoFim } from "../utils/capsulas.js";

export default function Catalogo({ idDoUsuario, maquina }) {
  const { capsulas, falhou } = useCapsulas(idDoUsuario);
  const [filtro, setFiltro] = useState("todas");
  const [busca, setBusca] = useState("");
  const [editorAberto, setEditorAberto] = useState(false);
  const [capsulaEmEdicao, setCapsulaEmEdicao] = useState(null); // null = criando uma nova

  function abrirNovaCapsula() {
    setCapsulaEmEdicao(null);
    setEditorAberto(true);
  }

  function abrirEdicao(capsula) {
    setCapsulaEmEdicao(capsula);
    setEditorAberto(true);
  }

  function fecharEditor() {
    setEditorAberto(false);
  }

  // O filtro, a busca e o editor moram aqui porque a lista de cartões depende deles.
  return (
    <main className="app">
      <DicaDaMaquina maquina={maquina} />
      <Resumo capsulas={capsulas} />
      <Filtros
        filtro={filtro}
        setFiltro={setFiltro}
        busca={busca}
        setBusca={setBusca}
        abrirNovaCapsula={abrirNovaCapsula}
      />
      <ListaDeCartoes
        capsulas={capsulas}
        falhou={falhou}
        filtro={filtro}
        busca={busca}
        maquina={maquina}
        idDoUsuario={idDoUsuario}
        abrirEdicao={abrirEdicao}
      />
      {/* Fechado, o editor nem existe: cada abertura começa do zero, com os dados certos. */}
      {editorAberto && (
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

function ListaDeCartoes({ capsulas, falhou, filtro, busca, maquina, idDoUsuario, abrirEdicao }) {
  // Primeiro, os casos em que não há cartões para mostrar.
  if (falhou) {
    return <Aviso texto="Não deu para carregar seu catálogo. Recarregue a página." />;
  }
  if (capsulas === null) {
    return <Aviso texto="Carregando seu catálogo…" />;
  }
  if (capsulas.length === 0) {
    return <Aviso texto="Seu catálogo está vazio." />;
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
        />
      ))}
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
