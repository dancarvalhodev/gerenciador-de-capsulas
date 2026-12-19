// O topo da página. Sem `usuario`, mostra só o título.
import { sairDaConta } from "../firebase/firebase.js";
// Importar um .css aqui faz o Vite incluir esse visual no site. Ele vale para a página toda.
import "./Cabecalho.css";

export default function Cabecalho({ usuario }) {
  return (
    <header className="top">
      <div>
        <h1>
          Minhas
          <br />
          Cápsulas
        </h1>
        <p className="sub">
          Quantas barras de água, quente ou gelado, e em que ordem colocar cada cápsula. Toque em
          “Fazer uma” para descontar do estoque.
        </p>
      </div>
      {usuario && <Conta email={usuario.email} />}
    </header>
  );
}

// O e-mail e o botão "Sair".
function Conta({ email }) {
  // Não precisa trocar a tela aqui: o porteiro avisa o useLogin, e o App faz isso.
  async function sair() {
    try {
      await sairDaConta();
    } catch (erro) {
      console.warn(erro);
    }
  }

  return (
    <div className="user">
      <span className="fine">{email}</span>
      <button type="button" className="btn" onClick={sair}>
        Sair
      </button>
    </div>
  );
}
