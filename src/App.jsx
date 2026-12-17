// Decide qual tela mostrar: carregando, login ou catálogo.
import Cabecalho from "./componentes/Cabecalho.jsx";
import { useLogin } from "./hooks/useLogin.js";
import { usePreferencias } from "./hooks/usePreferencias.js";
import Catalogo from "./telas/Catalogo.jsx";
import Login from "./telas/Login.jsx";

export default function App() {
  const usuario = useLogin();

  // O porteiro ainda não respondeu: mostra só o título.
  if (usuario === undefined) {
    return (
      <div className="wrap">
        <Cabecalho />
      </div>
    );
  }

  // O porteiro respondeu que não há ninguém: mostra o botão de entrar.
  if (usuario === null) {
    return (
      <div className="wrap">
        <Cabecalho />
        <Login />
      </div>
    );
  }

  // Há alguém logado. Com `key`, trocar de conta faz o React recomeçar esta parte do zero.
  return (
    <div className="wrap">
      <AreaLogada key={usuario.uid} usuario={usuario} />
    </div>
  );
}

// Fica separada do App porque só dá para abrir a gaveta da pessoa quando há alguém logado.
function AreaLogada({ usuario }) {
  const maquina = usePreferencias(usuario.uid);

  // <> </> agrupa dois componentes sem criar uma <div> a mais na página.
  return (
    <>
      <Cabecalho usuario={usuario} maquina={maquina} />
      <Catalogo idDoUsuario={usuario.uid} maquina={maquina} />
    </>
  );
}
