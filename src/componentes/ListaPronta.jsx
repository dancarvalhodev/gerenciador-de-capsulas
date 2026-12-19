// A janela "Adicionar da lista": marca quantas bebidas de cada sabor chegaram na caixa.
// Quem usa: Adicionar.jsx, que só desenha esta janela enquanto ela está aberta.
import { useEffect, useRef, useState } from "react";
import { acessarCapsulasDoUsuario, somarNoArmario } from "../firebase/firebase.js";
import { acharPeloNome, combinaComFiltroEBusca, montarListaDeSabores } from "../utils/capsulas.js";
import EditorDeCapsula from "./EditorDeCapsula.jsx";
import "./ListaPronta.css";

export default function ListaPronta({ capsulas, idDoUsuario, fechar }) {
  // Quantas bebidas de cada sabor, pelo nome: { "Cappuccino": 2 }. Sabor sem marcação não aparece.
  const [quantidades, setQuantidades] = useState({});
  const [busca, setBusca] = useState("");
  const [criandoSabor, setCriandoSabor] = useState(false);
  const [adicionando, setAdicionando] = useState(false);

  // Abre a janela assim que ela aparece, como no EditorDeCapsula.
  const dialogo = useRef(null);
  useEffect(() => {
    if (!dialogo.current.open) {
      dialogo.current.showModal();
    }
  }, []);

  // Refeita a cada desenho: um sabor criado aqui mesmo já aparece no fim da lista.
  const sabores = montarListaDeSabores(capsulas);
  // A busca só escolhe o que desenhar; as quantidades ficam guardadas mesmo para quem sumiu.
  const saboresVisiveis = sabores.filter((modelo) =>
    combinaComFiltroEBusca(modelo, "todas", busca),
  );

  function quantidadeDe(nome) {
    if (quantidades[nome] === undefined) return 0;
    return quantidades[nome];
  }

  // Um objeto novo, copiando o antigo; `[nome]: ...` troca só o sabor com esse nome.
  function somarNaQuantidade(nome, variacao) {
    setQuantidades({ ...quantidades, [nome]: quantidadeDe(nome) + variacao });
  }

  // Sabor que já está no catálogo só ganha estoque; os outros viram fichas novas.
  async function adicionar() {
    setAdicionando(true);
    try {
      const fichas = acessarCapsulasDoUsuario(idDoUsuario);
      for (const modelo of sabores) {
        const quantidade = quantidadeDe(modelo.nome);
        if (quantidade === 0) continue;

        const saborExistente = acharPeloNome(capsulas, modelo.nome);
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
  for (const quantidade of Object.values(quantidades)) {
    if (quantidade > 0) saboresEscolhidos++;
  }

  let contagem = "Nada selecionado";
  if (saboresEscolhidos === 1) contagem = "1 sabor selecionado";
  if (saboresEscolhidos > 1) contagem = `${saboresEscolhidos} sabores selecionados`;

  let textoDoBotao = "Adicionar ao catálogo";
  if (adicionando) textoDoBotao = "Adicionando…";

  // O editor fica fora do <dialog> da lista: assim fechar o editor não fecha a lista junto.
  return (
    <>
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
          <input
            className="search"
            type="search"
            placeholder="Buscar sabor…"
            aria-label="Buscar sabor na lista"
            value={busca}
            onChange={(evento) => setBusca(evento.target.value)}
          />
          <div className="picklist">
            {saboresVisiveis.map((modelo) => (
              <LinhaDoSabor
                key={modelo.nome}
                modelo={modelo}
                quantidade={quantidadeDe(modelo.nome)}
                jaEstaNoCatalogo={acharPeloNome(capsulas, modelo.nome) !== null}
                tirarUma={() => somarNaQuantidade(modelo.nome, -1)}
                somarUma={() => somarNaQuantidade(modelo.nome, 1)}
              />
            ))}
            <div className="criar-sabor">
              <span className="fine">Não achou?</span>
              <button type="button" className="btn" onClick={() => setCriandoSabor(true)}>
                Criar sabor
              </button>
            </div>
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
      {criandoSabor && (
        <EditorDeCapsula
          capsula={null}
          nomeSugerido={busca.trim()}
          idDoUsuario={idDoUsuario}
          fechar={() => setCriandoSabor(false)}
        />
      )}
    </>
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
