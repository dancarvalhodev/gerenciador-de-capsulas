import { useEffect, useState } from "react";
import { entrarComGoogle, observarLogin, sairDaConta } from "../firebase/firebase.js";

// Fechar a janelinha do Google sem escolher conta não é erro.
const FECHOU_A_JANELA = ["auth/popup-closed-by-user", "auth/cancelled-popup-request"];

export function useLogin() {
  const [usuario, setUsuario] = useState(undefined); // undefined = o porteiro ainda não respondeu
  const [erro, setErro] = useState("");

  // O porteiro avisa agora e sempre que alguém entra ou sai (null = ninguém logado).
  useEffect(() => observarLogin(setUsuario), []);

  async function entrar() {
    setErro("");
    try {
      await entrarComGoogle();
    } catch (falha) {
      if (FECHOU_A_JANELA.includes(falha?.code)) return;
      console.warn(falha);
      setErro("Não deu para entrar. Tente de novo.");
    }
  }

  async function sair() {
    setErro("");
    try {
      await sairDaConta();
    } catch (falha) {
      console.warn(falha);
      setErro("Não deu para sair. Tente de novo.");
    }
  }

  return { usuario, erro, entrar, sair };
}
