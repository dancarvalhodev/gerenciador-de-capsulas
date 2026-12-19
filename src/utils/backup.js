// Montar e conferir o arquivo de backup. JavaScript puro: não usa React nem Firebase.
import { NOMES_DAS_CATEGORIAS } from "../dados.js";

// O que vai para o arquivo: o catálogo sem os ids do Firestore, e o modo da máquina.
export function montarBackup(capsulas, maquina) {
  const sabores = capsulas.map((capsula) => ({
    nome: capsula.nome,
    categoria: capsula.categoria,
    temp: capsula.temp,
    passos: capsula.passos,
    estoque: capsula.estoque,
    nota: capsula.nota,
  }));
  return {
    app: "minhas-capsulas",
    versao: 2, // a versão do app
    exportadoEm: new Date().toISOString(),
    maquina: maquina,
    capsulas: sabores,
  };
}

// Ex.: "minhas-capsulas-2026-12-19.json", com a data de hoje no fuso do aparelho.
export function nomeDoArquivo(hoje) {
  const ano = hoje.getFullYear();
  const mes = String(hoje.getMonth() + 1).padStart(2, "0"); // janeiro é 0
  const dia = String(hoje.getDate()).padStart(2, "0");
  return `minhas-capsulas-${ano}-${mes}-${dia}.json`;
}

// Lê o texto do arquivo e devolve { maquina, capsulas }. Arquivo inválido: lança um erro
// com a mensagem para mostrar ao usuário.
export function lerBackup(texto) {
  let backup;
  try {
    backup = JSON.parse(texto);
  } catch {
    throw new Error("Este arquivo não é um backup do Minhas Cápsulas.");
  }
  if (!backup || backup.app !== "minhas-capsulas" || !Array.isArray(backup.capsulas)) {
    throw new Error("Este arquivo não é um backup do Minhas Cápsulas.");
  }
  if (backup.versao !== 2) {
    throw new Error("Este backup é de uma versão do app que esta não conhece.");
  }

  const capsulas = [];
  for (const sabor of backup.capsulas) {
    if (!saborValido(sabor)) {
      throw new Error("O backup tem um sabor com dados inválidos. Nada foi importado.");
    }
    capsulas.push({
      nome: sabor.nome.trim(),
      categoria: sabor.categoria,
      temp: sabor.temp,
      passos: sabor.passos,
      estoque: sabor.estoque,
      nota: sabor.nota || "",
    });
  }

  let maquina = "auto";
  if (backup.maquina === "manual") maquina = "manual";

  return { maquina, capsulas };
}

// As mesmas regras do editor: nome preenchido, tipo e água conhecidos, 1 ou 2 cápsulas
// com 1 a 7 barras, estoque inteiro e não negativo.
function saborValido(sabor) {
  if (!sabor || typeof sabor.nome !== "string" || sabor.nome.trim() === "") return false;
  if (!(sabor.categoria in NOMES_DAS_CATEGORIAS)) return false;
  if (sabor.temp !== "quente" && sabor.temp !== "frio") return false;
  if (!Array.isArray(sabor.passos)) return false;
  if (sabor.passos.length < 1 || sabor.passos.length > 2) return false;
  for (const passo of sabor.passos) {
    if (!passo || typeof passo.rotulo !== "string") return false;
    if (!Number.isInteger(passo.barras) || passo.barras < 1 || passo.barras > 7) return false;
  }
  if (!Number.isInteger(sabor.estoque) || sabor.estoque < 0) return false;
  if (sabor.nota !== undefined && typeof sabor.nota !== "string") return false;
  return true;
}
