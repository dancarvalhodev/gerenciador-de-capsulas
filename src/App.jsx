import Cabecalho from "./componentes/Cabecalho.jsx";
import { useLogin } from "./hooks/useLogin.js";
import { usePreferencias } from "./hooks/usePreferencias.js";
import Catalogo from "./telas/Catalogo.jsx";
import Login from "./telas/Login.jsx";

export default function App() {
  const { usuario, erro, entrar, sair } = useLogin();
  const { maquina } = usePreferencias(usuario?.uid);

  // Enquanto o porteiro não responde (undefined), aparece só o cabeçalho.
  return (
    <div className="wrap">
      <Cabecalho usuario={usuario} maquina={maquina} erro={erro} aoSair={sair} />
      {usuario === null && <Login erro={erro} aoEntrar={entrar} />}
      {usuario && <Catalogo key={usuario.uid} idDoUsuario={usuario.uid} maquina={maquina} />}
    </div>
  );
}
