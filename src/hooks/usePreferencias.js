import { useEffect, useState } from "react";
import { observarPreferencias } from "../firebase/firebase.js";

const MAQUINA_PADRAO = "auto";

export function usePreferencias(idDoUsuario) {
  const [maquina, setMaquina] = useState(MAQUINA_PADRAO); // "auto" (com seletor) ou "manual"

  // Fica de olho na gaveta da pessoa; sem ninguém logado, vale a máquina padrão.
  useEffect(() => {
    if (!idDoUsuario) return;
    const pararDeObservar = observarPreferencias(
      idDoUsuario,
      (preferencias) => setMaquina(preferencias.maquina === "manual" ? "manual" : MAQUINA_PADRAO),
      console.warn,
    );
    return () => {
      pararDeObservar();
      setMaquina(MAQUINA_PADRAO);
    };
  }, [idDoUsuario]);

  return { maquina };
}
