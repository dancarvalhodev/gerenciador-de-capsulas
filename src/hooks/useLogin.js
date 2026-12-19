// Diz quem está logado. Quem usa: App.jsx.
import { useEffect, useState } from "react";
import { observarLogin } from "../firebase/firebase.js";

export function useLogin() {
  // undefined = o porteiro ainda não respondeu; null = ninguém; senão, os dados da pessoa.
  const [usuario, setUsuario] = useState(undefined);

  // O [] no final faz isto rodar uma vez só, quando a tela aparece.
  useEffect(() => {
    // Liga: o porteiro chama esta função agora e sempre que alguém entrar ou sair.
    const pararDeObservar = observarLogin((pessoa) => {
      setUsuario(pessoa);
    });

    // Desliga: o React chama esta função quando a tela some.
    return () => {
      pararDeObservar();
    };
  }, []);

  return usuario;
}
