// Primeiro arquivo a rodar: liga o React à página.
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
// Fontes e cores primeiro, porque o base.css e o CSS de cada componente usam as variáveis.
import "./styles/fontes.css";
import "./styles/tokens.css";
import "./styles/base.css";

// A <div id="raiz"> está vazia no index.html; o React desenha o app inteiro dentro dela.
const raiz = createRoot(document.getElementById("raiz"));

// StrictMode só age durante o desenvolvimento: ajuda a achar erros cedo.
raiz.render(
  <StrictMode>
    <App />
  </StrictMode>,
);
