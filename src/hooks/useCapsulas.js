import { useEffect, useState } from "react";
import { acessarCapsulasDoUsuario } from "../firebase/firebase.js";

export function useCapsulas(idDoUsuario) {
  const [capsulas, setCapsulas] = useState(null); // null = ainda carregando
  const [erro, setErro] = useState("");

  // Fica de olho nas fichas da pessoa, mudem elas aqui ou em outro aparelho.
  useEffect(() => {
    const pararDeObservar = acessarCapsulasDoUsuario(idDoUsuario).observar(setCapsulas, (falha) => {
      console.warn(falha);
      setErro("Não deu para carregar seu catálogo. Recarregue a página.");
    });
    return () => {
      pararDeObservar();
      setCapsulas(null);
      setErro("");
    };
  }, [idDoUsuario]);

  return { capsulas, erro };
}
