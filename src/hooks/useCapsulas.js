// Entrega a lista de cápsulas da pessoa, sempre atualizada. Quem usa: App.jsx (AreaLogada).
import { useEffect, useState } from "react";
import { acessarCapsulasDoUsuario } from "../firebase/firebase.js";

export function useCapsulas(idDoUsuario) {
  const [capsulas, setCapsulas] = useState(null); // null = ainda carregando
  const [falhou, setFalhou] = useState(false);

  // [idDoUsuario] no final: roda quando a tela aparece e de novo se a pessoa mudar.
  useEffect(() => {
    // Liga: o Firebase chama `quandoMudar` agora e a cada mudança nas fichas.
    function quandoMudar(lista) {
      setCapsulas(lista);
    }
    function quandoFalhar(erro) {
      console.warn(erro);
      setFalhou(true);
    }
    const fichas = acessarCapsulasDoUsuario(idDoUsuario);
    const pararDeObservar = fichas.observar(quandoMudar, quandoFalhar);

    // Desliga: o React chama esta função quando a tela some.
    return () => {
      pararDeObservar();
    };
  }, [idDoUsuario]);

  // Devolve as duas coisas juntas, num objeto.
  return { capsulas, falhou };
}
