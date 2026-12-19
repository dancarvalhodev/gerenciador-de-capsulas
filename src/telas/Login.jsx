// A tela de quem não está logado.
import { useState } from "react";
import { entrarComGoogle } from "../firebase/firebase.js";

export default function Login() {
  const [falhou, setFalhou] = useState(false);

  // Se der certo, nada a fazer aqui: o porteiro avisa o useLogin, e o App troca a tela.
  async function entrar() {
    setFalhou(false);
    try {
      await entrarComGoogle();
    } catch (erro) {
      // Fechar a janelinha do Google sem escolher conta não é erro.
      if (erro.code === "auth/popup-closed-by-user") return;
      if (erro.code === "auth/cancelled-popup-request") return;
      console.warn(erro);
      setFalhou(true);
    }
  }

  // {falhou && <p>...</p>} quer dizer: mostre o <p> só se `falhou` for verdadeiro.
  return (
    <section className="empty">
      <h3>Entre para ver seu catálogo</h3>
      <p>
        Suas cápsulas ficam guardadas na sua conta Google e aparecem iguais no celular e no
        computador.
      </p>
      <button type="button" className="btn primary" onClick={entrar}>
        Entrar com Google
      </button>
      {falhou && <p className="erro">Não deu para entrar. Tente de novo.</p>}
    </section>
  );
}
