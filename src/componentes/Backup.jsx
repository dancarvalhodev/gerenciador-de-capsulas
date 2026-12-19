// A caixa "Backup" da aba Adicionar: baixa o catálogo num arquivo e o traz de volta.
import { useState } from "react";
import { acessarCapsulasDoUsuario, salvarPreferencias } from "../firebase/firebase.js";
import { lerBackup, montarBackup, nomeDoArquivo } from "../utils/backup.js";

export default function Backup({ capsulas, maquina, idDoUsuario }) {
  const [importando, setImportando] = useState(false);

  // Cria um arquivo na memória do navegador e "clica" num link invisível para baixá-lo.
  function exportar() {
    const texto = JSON.stringify(montarBackup(capsulas, maquina), null, 2);
    const arquivo = new Blob([texto], { type: "application/json" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(arquivo);
    link.download = nomeDoArquivo(new Date());
    link.click();
    URL.revokeObjectURL(link.href); // libera o arquivo da memória
  }

  async function importar(evento) {
    const arquivo = evento.target.files[0];
    evento.target.value = ""; // limpa o campo: escolher o mesmo arquivo de novo também funciona
    if (!arquivo) return;

    let backup;
    try {
      backup = lerBackup(await arquivo.text());
    } catch (erro) {
      alert(erro.message);
      return;
    }

    const aviso =
      `Isto apaga os ${capsulas.length} sabores do catálogo e coloca no lugar ` +
      `os ${backup.capsulas.length} do backup. Continuar?`;
    if (!confirm(aviso)) return;

    setImportando(true);
    try {
      const fichas = acessarCapsulasDoUsuario(idDoUsuario);
      const idsAtuais = capsulas.map((capsula) => capsula.id);
      await fichas.trocarTodas(idsAtuais, backup.capsulas);
      await salvarPreferencias(idDoUsuario, { maquina: backup.maquina });
      alert("Backup importado.");
    } catch (erro) {
      console.warn(erro);
      alert("Não deu para importar. Tente de novo.");
    }
    setImportando(false);
  }

  let textoDoImportar = "Importar backup";
  if (importando) textoDoImportar = "Importando…";

  // O <input type="file"> fica escondido dentro do <label>: tocar no "botão" abre o seletor.
  return (
    <section className="opcao-de-adicionar">
      <h2>Backup</h2>
      <p>Guarde o catálogo num arquivo e traga de volta quando precisar.</p>
      <button type="button" className="btn" onClick={exportar}>
        Exportar backup
      </button>
      <label className="btn botao-de-arquivo">
        {textoDoImportar}
        <input
          type="file"
          accept=".json,application/json"
          hidden
          onChange={importar}
          disabled={importando}
        />
      </label>
    </section>
  );
}
