// Contas e comparações sobre as cápsulas. JavaScript puro: não usa React nem Firebase.
import { LIMITE_ACABANDO, LISTA_PRONTA } from "../dados.js";

// Estoque como número; campo vazio ou inválido conta como 0.
export function quantidadeEmEstoque(capsula) {
  return Number(capsula.estoque) || 0;
}

// Os esgotados também contam como "acabando", no filtro e no resumo.
export function estaAcabando(capsula) {
  return quantidadeEmEstoque(capsula) <= LIMITE_ACABANDO;
}

// Responde true se a cápsula deve aparecer com este filtro e esta busca.
export function combinaComFiltroEBusca(capsula, filtro, busca) {
  const nome = String(capsula.nome).toLowerCase();
  const textoBuscado = busca.trim().toLowerCase();
  if (!nome.includes(textoBuscado)) return false; // busca vazia combina com todos os nomes

  if (filtro === "todas") return true;
  if (filtro === "frio") return capsula.temp === "frio";
  if (filtro === "acabando") return estaAcabando(capsula);
  return capsula.categoria === filtro; // os outros filtros são categorias: cafe, leite, choco, cha
}

// Usada no `sort`: 1 põe `a` depois de `b`; -1 põe `a` antes de `b`.
export function compararEsgotadosNoFim(a, b) {
  const aEsgotou = quantidadeEmEstoque(a) === 0;
  const bEsgotou = quantidadeEmEstoque(b) === 0;
  if (aEsgotou && !bEsgotou) return 1;
  if (!aEsgotou && bEsgotou) return -1;
  return String(a.nome).localeCompare(String(b.nome), "pt-BR"); // empate: ordem alfabética
}

// Procura um sabor pelo nome, sem ligar para maiúsculas. Devolve o sabor ou null.
export function acharPeloNome(capsulas, nome) {
  for (const capsula of capsulas) {
    if (String(capsula.nome).toLowerCase() === String(nome).toLowerCase()) {
      return capsula;
    }
  }
  return null;
}

// A LISTA_PRONTA mais os sabores que o usuário criou (os que ainda não estão nela).
export function montarListaDeSabores(capsulas) {
  const lista = [...LISTA_PRONTA]; // uma cópia, para não mexer na LISTA_PRONTA
  for (const capsula of capsulas) {
    if (acharPeloNome(lista, capsula.nome) === null) {
      lista.push(capsula);
    }
  }
  return lista;
}
