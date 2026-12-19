// A aba Adicionar: pôr sabores no catálogo (pela lista pronta ou do zero) e o backup.
import { useState } from "react";
import Backup from "../componentes/Backup.jsx";
import EditorDeCapsula from "../componentes/EditorDeCapsula.jsx";
import ListaPronta from "../componentes/ListaPronta.jsx";
import "./Adicionar.css";

export default function Adicionar({ capsulas, maquina, idDoUsuario }) {
  // Qual janela está aberta: "nenhuma", "lista" ou "nova".
  const [janela, setJanela] = useState("nenhuma");

  function abrirLista() {
    setJanela("lista");
  }

  function abrirNovaCapsula() {
    setJanela("nova");
  }

  function fecharJanela() {
    setJanela("nenhuma");
  }

  // A lista precisa das cápsulas para saber o que já está no catálogo: espera carregarem.
  const capsulasCarregadas = capsulas !== null;

  return (
    <main className="app">
      <div className="opcoes-de-adicionar">
        <section className="opcao-de-adicionar">
          <h2>Chegou uma caixa?</h2>
          <p>Marque os sabores que vieram e quantos de cada. O estoque soma sozinho.</p>
          <button
            type="button"
            className="btn primary"
            onClick={abrirLista}
            disabled={!capsulasCarregadas}
          >
            Adicionar da lista
          </button>
        </section>
        <section className="opcao-de-adicionar">
          <h2>Sabor novo?</h2>
          <p>Cadastre o nome, as cápsulas e as barras de cada uma, como estão na tampa.</p>
          <button type="button" className="btn" onClick={abrirNovaCapsula}>
            Nova cápsula
          </button>
        </section>
        {/* O backup também compara com o catálogo: só aparece depois que ele carrega. */}
        {capsulasCarregadas && (
          <Backup capsulas={capsulas} maquina={maquina} idDoUsuario={idDoUsuario} />
        )}
      </div>
      {/* Fechadas, as janelas nem existem: cada abertura começa do zero. */}
      {janela === "lista" && capsulasCarregadas && (
        <ListaPronta capsulas={capsulas} idDoUsuario={idDoUsuario} fechar={fecharJanela} />
      )}
      {janela === "nova" && (
        <EditorDeCapsula capsula={null} idDoUsuario={idDoUsuario} fechar={fecharJanela} />
      )}
    </main>
  );
}
