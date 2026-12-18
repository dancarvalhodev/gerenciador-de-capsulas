// A janela "Adicionar da lista": marca quantas bebidas de cada sabor chegaram na caixa.
// Quem usa: Catalogo.jsx, que só desenha esta janela enquanto ela está aberta.
import { useEffect, useRef, useState } from "react";
import { LISTA_PRONTA } from "../dados.js";
import { acessarCapsulasDoUsuario, somarNoArmario } from "../firebase/firebase.js";
import "./ListaPronta.css";

// Procura no catálogo um sabor com o mesmo nome, sem ligar para maiúsculas.
function acharNoCatalogo(capsulas, nome) {
  for (const capsula of capsulas) {
    if (String(capsula.nome).toLowerCase() === nome.toLowerCase()) {
      return capsula;
    }
  }
  return null;
}

export default function ListaPronta({ capsulas, idDoUsuario, fechar }) {
  // Uma quantidade para cada sabor da LISTA_PRONTA, na mesma ordem. Todas começam em 0.
  const [quantidades, setQuantidades] = useState(LISTA_PRONTA.map(() => 0));
  const [adicionando, setAdicionando] = useState(false);

  // Abre a janela assim que ela aparece, como no EditorDeCapsula.
  const dialogo = useRef(null);
  useEffect(() => {
    if (!dialogo.current.open) {
      dialogo.current.showModal();
    }
  }, []);

  // Mesma ideia do mudarPasso do editor: um array novo, trocando só uma posição.
  function somarNaQuantidade(indiceDoSabor, variacao) {
    const novasQuantidades = quantidades.map((quantidade, indice) => {
      if (indice === indiceDoSabor) return quantidade + variacao;
      return quantidade;
    });
    setQuantidades(novasQuantidades);
  }

  // Sabor que já está no catálogo só ganha estoque; os outros viram fichas novas.
  async function adicionar() {
    setAdicionando(true);
    try {
      const fichas = acessarCapsulasDoUsuario(idDoUsuario);
      for (let indice = 0; indice < LISTA_PRONTA.length; indice++) {
        const quantidade = quantidades[indice];
        if (quantidade === 0) continue;

        const modelo = LISTA_PRONTA[indice];
        const saborExistente = acharNoCatalogo(capsulas, modelo.nome);
        if (saborExistente) {
          await fichas.atualizar(saborExistente.id, { estoque: somarNoArmario(quantidade) });
        } else {
          await fichas.criar({
            nome: modelo.nome,
            categoria: modelo.categoria,
            temp: modelo.temp,
            passos: modelo.passos,
            estoque: quantidade,
            nota: "",
          });
        }
      }
      fechar();
    } catch (erro) {
      console.warn(erro);
      alert("Não deu para adicionar. Tente de novo.");
      setAdicionando(false);
    }
  }

  // Quantos sabores têm pelo menos 1 bebida marcada.
  let saboresEscolhidos = 0;
  for (const quantidade of quantidades) {
    if (quantidade > 0) saboresEscolhidos++;
  }

  let contagem = "Nada selecionado";
  if (saboresEscolhidos === 1) contagem = "1 sabor selecionado";
  if (saboresEscolhidos > 1) contagem = `${saboresEscolhidos} sabores selecionados`;

  let textoDoBotao = "Adicionar ao catálogo";
  if (adicionando) textoDoBotao = "Adicionando…";

  return (
    <dialog ref={dialogo} onClose={fechar}>
      <div className="dlg">
        <div className="dlg-head">
          <h3>Adicionar da lista</h3>
          <button type="button" className="btn" onClick={fechar}>
            Fechar
          </button>
        </div>
        <p className="fine">
          Marque quantas bebidas de cada sabor chegaram na caixa. Uma bebida de 2 cápsulas conta
          como 1.
        </p>
        <div className="picklist">
          {LISTA_PRONTA.map((modelo, indice) => (
            <LinhaDoSabor
              key={modelo.nome}
              modelo={modelo}
              quantidade={quantidades[indice]}
              jaEstaNoCatalogo={acharNoCatalogo(capsulas, modelo.nome) !== null}
              tirarUma={() => somarNaQuantidade(indice, -1)}
              somarUma={() => somarNaQuantidade(indice, 1)}
            />
          ))}
        </div>
        <div className="dlg-foot">
          <span className="fine">{contagem}</span>
          <button
            type="button"
            className="btn primary"
            disabled={saboresEscolhidos === 0 || adicionando}
            onClick={adicionar}
          >
            {textoDoBotao}
          </button>
        </div>
      </div>
    </dialog>
  );
}

// Uma linha da lista: o sabor, como preparar e os botões − e +.
function LinhaDoSabor({ modelo, quantidade, jaEstaNoCatalogo, tirarUma, somarUma }) {
  // Ex.: "Leite 4 → Café 2 · fria"
  const partes = modelo.passos.map((passo) => `${passo.rotulo} ${passo.barras}`);
  let comoPreparar = partes.join(" → ");
  if (modelo.temp === "frio") comoPreparar += " · fria";

  let classes = "pickrow";
  if (quantidade > 0) classes = "pickrow sel";

  return (
    <div className={classes}>
      <div>
        <b>{modelo.nome}</b>
        {jaEstaNoCatalogo && <span className="pill low">já no catálogo</span>}
        <small>{comoPreparar}</small>
      </div>
      <div className="stock">
        <button
          type="button"
          aria-label={`Menos ${modelo.nome}`}
          disabled={quantidade === 0}
          onClick={tirarUma}
        >
          −
        </button>
        <output>
          <b>{quantidade}</b>
        </output>
        <button type="button" aria-label={`Mais ${modelo.nome}`} onClick={somarUma}>
          +
        </button>
      </div>
    </div>
  );
}
