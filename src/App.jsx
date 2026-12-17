import { useEffect, useState } from "react";
import {
  acessarCapsulasDoUsuario,
  entrarComGoogle,
  observarLogin,
  sairDaConta,
} from "./firebase/firebase.js";

// Fechar a janelinha do Google sem escolher conta não é erro.
const FECHOU_A_JANELA = ["auth/popup-closed-by-user", "auth/cancelled-popup-request"];

export default function App() {
  const [usuario, setUsuario] = useState(undefined); // undefined = o porteiro ainda não respondeu
  const [capsulas, setCapsulas] = useState(null); // null = ainda carregando
  const [mensagemDeErro, setMensagemDeErro] = useState("");

  // O porteiro avisa agora e sempre que alguém entra ou sai.
  useEffect(() => observarLogin(setUsuario), []);

  // Com alguém logado, fica de olho nas fichas dessa pessoa; ao sair, para de olhar.
  const idDoUsuario = usuario?.uid;
  useEffect(() => {
    if (!idDoUsuario) return;
    const pararDeObservar = acessarCapsulasDoUsuario(idDoUsuario).observar(setCapsulas, (erro) => {
      console.warn(erro);
      setMensagemDeErro("Não deu para carregar seu catálogo. Recarregue a página.");
    });
    return () => {
      pararDeObservar();
      setCapsulas(null);
      setMensagemDeErro("");
    };
  }, [idDoUsuario]);

  async function entrar() {
    setMensagemDeErro("");
    try {
      await entrarComGoogle();
    } catch (erro) {
      if (FECHOU_A_JANELA.includes(erro?.code)) return;
      console.warn(erro);
      setMensagemDeErro("Não deu para entrar. Tente de novo.");
    }
  }

  async function sair() {
    setMensagemDeErro("");
    try {
      await sairDaConta();
    } catch (erro) {
      console.warn(erro);
      setMensagemDeErro("Não deu para sair. Tente de novo.");
    }
  }

  return (
    <main>
      <h1>Minhas Cápsulas</h1>
      {usuario === undefined && <p>Carregando…</p>}
      {usuario === null && (
        <button type="button" onClick={entrar}>
          Entrar com Google
        </button>
      )}
      {usuario && (
        <>
          <p>{usuario.email}</p>
          {!mensagemDeErro && (
            <p>{capsulas ? `Cápsulas na conta: ${capsulas.length}` : "Carregando seu catálogo…"}</p>
          )}
          <button type="button" onClick={sair}>
            Sair
          </button>
        </>
      )}
      {mensagemDeErro && <p role="alert">{mensagemDeErro}</p>}
    </main>
  );
}
