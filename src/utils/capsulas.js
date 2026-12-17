// Contas e comparações sobre as cápsulas; não mexe na tela nem no Firebase.
import { LIMITE_ACABANDO } from "../dados.js";

// Estoque como número; campo vazio ou inválido conta como 0.
export const quantidadeEmEstoque = (capsula) => Number(capsula.estoque) || 0;

// Inclui os esgotados: é o mesmo critério do filtro "Acabando" e do resumo.
export const estaAcabando = (capsula) => quantidadeEmEstoque(capsula) <= LIMITE_ACABANDO;

export function combinaComFiltroEBusca(capsula, filtro, textoDaBusca) {
  const busca = textoDaBusca.trim().toLowerCase();
  if (busca && !String(capsula.nome).toLowerCase().includes(busca)) return false;
  if (filtro === "todas") return true;
  if (filtro === "frio") return capsula.temp === "frio";
  if (filtro === "acabando") return estaAcabando(capsula);
  return capsula.categoria === filtro; // filtros por categoria: cafe, leite, choco, cha
}

// Ordem da lista: esgotados no fim; o resto em ordem alfabética.
export const compararEsgotadosNoFim = (a, b) =>
  (quantidadeEmEstoque(a) === 0) - (quantidadeEmEstoque(b) === 0) ||
  String(a.nome).localeCompare(String(b.nome), "pt-BR");
