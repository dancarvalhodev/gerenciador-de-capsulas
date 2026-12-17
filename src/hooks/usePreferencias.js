// Diz qual é a máquina da pessoa: "auto" (com seletor) ou "manual". Quem usa: App.jsx.
import { useEffect, useState } from "react";
import { observarPreferencias } from "../firebase/firebase.js";

export function usePreferencias(idDoUsuario) {
  const [maquina, setMaquina] = useState("auto");

  // [idDoUsuario] no final: roda quando a tela aparece e de novo se a pessoa mudar.
  useEffect(() => {
    // Liga: o Firebase chama `quandoMudar` agora e a cada mudança na gaveta da pessoa.
    function quandoMudar(gaveta) {
      if (gaveta.maquina === "manual") {
        setMaquina("manual");
      } else {
        setMaquina("auto");
      }
    }
    function quandoFalhar(erro) {
      console.warn(erro);
    }
    const pararDeObservar = observarPreferencias(idDoUsuario, quandoMudar, quandoFalhar);

    // Desliga: o React chama esta função quando a tela some.
    return () => {
      pararDeObservar();
    };
  }, [idDoUsuario]);

  return maquina;
}
