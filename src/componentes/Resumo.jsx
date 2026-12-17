import { estaAcabando, quantidadeEmEstoque } from "../utils/capsulas.js";

// Os três números do topo: total de bebidas, quantos sabores e quantos acabando.
export default function Resumo({ capsulas }) {
  const totalDeBebidas = capsulas.reduce((soma, c) => soma + quantidadeEmEstoque(c), 0);
  return (
    <div className="summary">
      <div>
        <b>{totalDeBebidas}</b>
        <span>bebidas no estoque</span>
      </div>
      <div>
        <b>{capsulas.length}</b>
        <span>sabores</span>
      </div>
      <div>
        <b>{capsulas.filter(estaAcabando).length}</b>
        <span>acabando ou esgotados</span>
      </div>
    </div>
  );
}
