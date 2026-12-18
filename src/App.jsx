// Decide qual tela mostrar: carregando, login ou a área logada com as três abas.
import { useState } from "react";
import Cabecalho from "./componentes/Cabecalho.jsx";
import NavInferior from "./componentes/NavInferior.jsx";
import { useCapsulas } from "./hooks/useCapsulas.js";
import { useLogin } from "./hooks/useLogin.js";
import { usePreferencias } from "./hooks/usePreferencias.js";
import Adicionar from "./telas/Adicionar.jsx";
import Catalogo from "./telas/Catalogo.jsx";
import Historico from "./telas/Historico.jsx";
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
  // As cápsulas ficam aqui, e não em cada tela: trocar de aba não volta a "Carregando…".
  const { capsulas, falhou } = useCapsulas(usuario.uid);
  const [aba, setAba] = useState("catalogo"); // "catalogo", "adicionar" ou "historico"

  function irParaAdicionar() {
    setAba("adicionar");
  }

  // Só uma das três telas é desenhada por vez.
  let tela = null;
  if (aba === "catalogo") {
    tela = (
      <Catalogo
        capsulas={capsulas}
        falhou={falhou}
        idDoUsuario={usuario.uid}
        maquina={maquina}
        irParaAdicionar={irParaAdicionar}
      />
    );
  }
  if (aba === "adicionar") {
    tela = <Adicionar capsulas={capsulas} idDoUsuario={usuario.uid} />;
  }
  if (aba === "historico") {
    tela = <Historico />;
  }

  // <> </> agrupa os componentes sem criar uma <div> a mais na página.
  return (
    <>
      <Cabecalho usuario={usuario} maquina={maquina} />
      {tela}
      <NavInferior aba={aba} setAba={setAba} />
    </>
  );
}
