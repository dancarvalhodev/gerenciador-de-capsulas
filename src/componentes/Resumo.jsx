// Os três números do topo: quantos sabores, total de bebidas e quantos acabando.
import { estaAcabando, quantidadeEmEstoque } from "../utils/capsulas.js";
import "./Resumo.css";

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
        <b>{capsulas.length}</b>
        <span>sabores</span>
      </div>
      <div>
        <b>{totalDeBebidas}</b>
        <span>bebidas</span>
      </div>
      <div className="acabando">
        <b>{saboresAcabando}</b>
        <span>acabando ou esgotados</span>
      </div>
    </div>
  );
}
