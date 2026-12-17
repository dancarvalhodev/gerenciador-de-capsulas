import { ML_POR_BARRA, NOMES_DAS_CATEGORIAS } from "../dados.js";
import { estaAcabando, quantidadeEmEstoque } from "../utils/capsulas.js";

// A escala de água impressa na tampa vai de 1 a 7 barras.
const NIVEIS_DE_AGUA = [1, 2, 3, 4, 5, 6, 7];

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

function SeloDeEstoque({ capsula }) {
  if (quantidadeEmEstoque(capsula) === 0) return <span className="pill zero">Esgotado</span>;
  if (estaAcabando(capsula)) return <span className="pill low">Acabando</span>;
  return null;
}

// Uma linha do cartão: qual cápsula colocar e quanta água usar.
function PassoDePreparo({ passo, numero, temDuasCapsulas, maquina }) {
  const ml = `≈${passo.barras * ML_POR_BARRA} ml`;
  const barras = `${passo.barras} ${passo.barras === 1 ? "barra" : "barras"}`;
  // Na manual o destaque é até onde encher (ml); na com seletor, quantas barras marcar.
  const [destaque, complemento] = maquina === "manual" ? [`pare em ${ml}`, barras] : [barras, ml];
  return (
    <div className="step">
      <span className="ord">{temDuasCapsulas ? `${numero}ª` : "1"}</span>
      <span className="what">
        {temDuasCapsulas && `${numero}ª cápsula: `}
        {passo.rotulo}
      </span>
      <span className="how">
        <BarrasDeAgua barras={passo.barras} />
        <em>{destaque}</em>
        <span>{complemento}</span>
      </span>
    </div>
  );
}

export default function CartaoDoSabor({ capsula, maquina }) {
  const estoque = quantidadeEmEstoque(capsula);
  const gelada = capsula.temp === "frio";
  const passos = capsula.passos ?? [];
  const temDuasCapsulas = passos.length > 1;
  return (
    <article className={`card ${gelada ? "cold-c" : "hot-c"} ${estoque === 0 ? "out" : ""}`}>
      <div className="card-head">
        <div>
          <h3>{capsula.nome}</h3>
          <div className="cat">
            {NOMES_DAS_CATEGORIAS[capsula.categoria] || "Outro"}
            {temDuasCapsulas && " · 2 cápsulas"}
          </div>
        </div>
        <div className="pills">
          <span className={`pill ${gelada ? "cold" : "hot"}`}>
            {gelada ? "Água fria" : "Água quente"}
          </span>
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
          <output>
            <b>{estoque}</b> {estoque === 1 ? "bebida" : "bebidas"}
          </output>
        </div>
      </div>
    </article>
  );
}
