// O topo da página. Sem `usuario`, mostra só o título.
import { sairDaConta, salvarPreferencias } from "../firebase/firebase.js";

export default function Cabecalho({ usuario, maquina }) {
  return (
    <header className="top">
      <div>
        <h1>Minhas Cápsulas</h1>
        <p className="sub">
          Quantas barras de água, quente ou gelado, e em que ordem colocar cada cápsula. Toque em
          “Fazer uma” para descontar do estoque.
        </p>
      </div>
      {usuario && <Conta email={usuario.email} idDoUsuario={usuario.uid} maquina={maquina} />}
    </header>
  );
}

// A máquina escolhida, o e-mail e o botão "Sair".
function Conta({ email, idDoUsuario, maquina }) {
  // Só grava na gaveta. A tela muda porque o usePreferencias observa a gaveta, e o
  // Firebase avisa na hora, neste aparelho, antes mesmo de a gravação chegar ao servidor.
  async function trocarMaquina(evento) {
    try {
      await salvarPreferencias(idDoUsuario, { maquina: evento.target.value });
    } catch (erro) {
      console.warn(erro);
    }
  }

  // Não precisa trocar a tela aqui: o porteiro avisa o useLogin, e o App faz isso.
  async function sair() {
    try {
      await sairDaConta();
    } catch (erro) {
      console.warn(erro);
    }
  }

  return (
    <div className="conta">
      <label className="machine">
        <span className="label">Sua máquina</span>
        <select value={maquina} onChange={trocarMaquina}>
          <option value="auto">Com seletor de nível (Mini Me, Genio S, Infinissima Touch…)</option>
          <option value="manual">Manual (Piccolo XS, Oblo, Esperta, Infinissima…)</option>
        </select>
      </label>
      <div className="user">
        <span className="fine">{email}</span>
        <button type="button" className="btn" onClick={sair}>
          Sair
        </button>
      </div>
    </div>
  );
}
