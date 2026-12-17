// Os três números do topo: total de bebidas, quantos sabores e quantos acabando.
import { estaAcabando, quantidadeEmEstoque } from "../utils/capsulas.js";

export default function Resumo({ capsulas }) {
  // Devolver null é dizer ao React: não desenhe nada.
  if (capsulas === null) return null; // ainda carregando
  if (capsulas.length === 0) return null; // catálogo vazio

  let totalDeBebidas = 0;
  let saboresAcabando = 0;
  for (const capsula of capsulas) {
    totalDeBebidas += quantidadeEmEstoque(capsula);
    if (estaAcabando(capsula)) saboresAcabando += 1;
  }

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
        <b>{saboresAcabando}</b>
        <span>acabando ou esgotados</span>
      </div>
    </div>
  );
}
