// A faixa "CAPPUCCINO −1 · DESFAZER", que aparece por 5 segundos depois de mudar um estoque.
// Quem usa: Catalogo.jsx, que só desenha a faixa enquanto há uma mudança para desfazer.
import { useEffect, useState } from "react";
import { acessarCapsulasDoUsuario, somarNoArmario } from "../firebase/firebase.js";
import "./AvisoDesfazer.css";

const TEMPO_NA_TELA = 5000; // em milissegundos

// `mudanca` é { capsula, variacao }: qual sabor mudou e quanto (-1 ou +1).
export default function AvisoDesfazer({ mudanca, idDoUsuario, fechar }) {
  const [desfazendo, setDesfazendo] = useState(false);

  // Liga um cronômetro quando a faixa aparece e o desliga se ela sair antes.
  // [mudanca]: uma mudança nova desliga o cronômetro antigo e liga outro, de 5 segundos cheios.
  useEffect(() => {
    const cronometro = setTimeout(fechar, TEMPO_NA_TELA);
    function desligarCronometro() {
      clearTimeout(cronometro);
    }
    return desligarCronometro;
  }, [mudanca]);

  async function desfazer() {
    setDesfazendo(true); // desliga o botão para evitar clique duplo

    const idDaCapsula = mudanca.capsula.id;
    const variacaoContraria = -mudanca.variacao; // o −1 vira +1 e o +1 vira −1

    try {
      const fichas = acessarCapsulasDoUsuario(idDoUsuario);
      await fichas.atualizar(idDaCapsula, { estoque: somarNoArmario(variacaoContraria) });
    } catch (erro) {
      console.warn(erro);
      alert("Não deu para desfazer. Tente de novo.");
    }

    fechar(); // a faixa sai nos dois casos: deu certo ou já avisou o erro
  }

  // Ex.: "Cappuccino −1" ou "Cappuccino +1" (o − é o sinal de menos, não o hífen).
  let texto = `${mudanca.capsula.nome} +${mudanca.variacao}`;
  if (mudanca.variacao < 0) texto = `${mudanca.capsula.nome} −${-mudanca.variacao}`;

  // role="status": o leitor de tela anuncia a faixa quando ela aparece.
  return (
    <div className="aviso-desfazer" role="status">
      <span>{texto}</span>
      <button type="button" className="btn primary" disabled={desfazendo} onClick={desfazer}>
        Desfazer
      </button>
    </div>
  );
}
