// O cartão de um sabor: mostra como preparar e tem os botões −, + e "Fazer uma".
import { useState } from "react";
import { ML_POR_BARRA, NOMES_DAS_CATEGORIAS } from "../dados.js";
import { acessarCapsulasDoUsuario, somarNoArmario } from "../firebase/firebase.js";
import { estaAcabando, quantidadeEmEstoque } from "../utils/capsulas.js";

// A escala de água impressa na tampa vai de 1 a 7 barras.
const NIVEIS_DE_AGUA = [1, 2, 3, 4, 5, 6, 7];

export default function CartaoDoSabor({ capsula, maquina, idDoUsuario, abrirEdicao }) {
  // Cada cartão tem o seu `gravando`: enquanto um grava, os outros continuam livres.
  const [gravando, setGravando] = useState(false);

  // Pede ao armário para somar `variacao` no estoque desta ficha (+1 ou -1).
  async function mudarEstoque(variacao) {
    setGravando(true); // desliga os botões para evitar clique duplo
    try {
      const fichas = acessarCapsulasDoUsuario(idDoUsuario);
      await fichas.atualizar(capsula.id, { estoque: somarNoArmario(variacao) });
    } catch (erro) {
      console.warn(erro);
    }
    // Não precisa mudar o número aqui: o observar do useCapsulas avisa e a tela é redesenhada.
    setGravando(false);
  }

  function tirarUma() {
    mudarEstoque(-1);
  }

  function somarUma() {
    mudarEstoque(1);
  }

  // Quem abre a janela é o Catalogo; o cartão só avisa qual sabor foi clicado.
  function editar() {
    abrirEdicao(capsula);
  }

  const estoque = quantidadeEmEstoque(capsula);
  const esgotado = estoque === 0;
  const categoria = NOMES_DAS_CATEGORIAS[capsula.categoria] || "Outro";
  const passos = capsula.passos || [];
  const temDuasCapsulas = passos.length > 1;
  const gelada = capsula.temp === "frio";

  // As classes do CSS: a cor das luzinhas e o cartão apagado quando esgota.
  let classes = "card";
  if (gelada) classes += " cold-c";
  else classes += " hot-c";
  if (esgotado) classes += " out";

  return (
    <article className={classes}>
      <div className="card-head">
        <div>
          <h3>{capsula.nome}</h3>
          <div className="cat">
            {categoria}
            {temDuasCapsulas && " · 2 cápsulas"}
          </div>
        </div>
        <div className="pills">
          {gelada && <span className="pill cold">Água fria</span>}
          {!gelada && <span className="pill hot">Água quente</span>}
          <SeloDeEstoque capsula={capsula} />
        </div>
      </div>

      <div className="steps">
        {passos.map((passo, indice) => (
          <PassoDePreparo
            key={indice}
            passo={passo}
            numero={indice + 1}
            temDuasCapsulas={temDuasCapsulas}
            maquina={maquina}
          />
        ))}
      </div>

      {capsula.nota && <p className="note">{capsula.nota}</p>}

      <div className="card-foot">
        <div className="stock">
          {/* onClick recebe a função sem (): o React a chama quando houver o clique. */}
          <button
            type="button"
            aria-label={`Diminuir estoque de ${capsula.nome}`}
            disabled={esgotado || gravando}
            onClick={tirarUma}
          >
            −
          </button>
          <output>
            <b>{estoque}</b> {estoque === 1 ? "bebida" : "bebidas"}
          </output>
          <button
            type="button"
            aria-label={`Aumentar estoque de ${capsula.nome}`}
            disabled={gravando}
            onClick={somarUma}
          >
            +
          </button>
        </div>
        <div className="actions">
          <button type="button" className="btn" onClick={editar}>
            Editar
          </button>
          <button
            type="button"
            className="btn primary"
            disabled={esgotado || gravando}
            onClick={tirarUma}
          >
            Fazer uma
          </button>
        </div>
      </div>
    </article>
  );
}

function SeloDeEstoque({ capsula }) {
  if (quantidadeEmEstoque(capsula) === 0) {
    return <span className="pill zero">Esgotado</span>;
  }
  if (estaAcabando(capsula)) {
    return <span className="pill low">Acabando</span>;
  }
  return null; // tem bastante: sem selo
}

// Uma linha do cartão: qual cápsula colocar e quanta água usar.
function PassoDePreparo({ passo, numero, temDuasCapsulas, maquina }) {
  const ml = `≈${passo.barras * ML_POR_BARRA} ml`;

  let barras = `${passo.barras} barras`;
  if (passo.barras === 1) barras = "1 barra";

  // Na máquina com seletor, o destaque são as barras; na manual, até onde encher o copo.
  let destaque = barras;
  let complemento = ml;
  if (maquina === "manual") {
    destaque = `pare em ${ml}`;
    complemento = barras;
  }

  let ordem = "1";
  let nomeDaCapsula = passo.rotulo;
  if (temDuasCapsulas) {
    ordem = `${numero}ª`;
    nomeDaCapsula = `${numero}ª cápsula: ${passo.rotulo}`;
  }

  return (
    <div className="step">
      <span className="ord">{ordem}</span>
      <span className="what">{nomeDaCapsula}</span>
      <span className="how">
        <BarrasDeAgua barras={passo.barras} />
        <em>{destaque}</em>
        <span>{complemento}</span>
      </span>
    </div>
  );
}

// As 7 "luzinhas" do painel da máquina, com as primeiras `barras` acesas.
function BarrasDeAgua({ barras }) {
  return (
    <span className="leds" aria-hidden="true">
      {NIVEIS_DE_AGUA.map((nivel) => (
        <i key={nivel} className={nivel <= barras ? "on" : ""} />
      ))}
    </span>
  );
}
