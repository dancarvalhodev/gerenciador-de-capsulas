// A janela de criar ou editar um sabor. Sem `capsula`, cria um novo; com `capsula`, edita.
// Quem usa: Catalogo.jsx, Adicionar.jsx e ListaPronta.jsx, só enquanto a janela está aberta.
import { useEffect, useRef, useState } from "react";
import { ML_POR_BARRA } from "../dados.js";
import { acessarCapsulasDoUsuario } from "../firebase/firebase.js";
import "./EditorDeCapsula.css";

const NIVEIS_DE_AGUA = [1, 2, 3, 4, 5, 6, 7];
const SABOR_VAZIO = {
  nome: "",
  categoria: "cafe",
  temp: "quente",
  passos: [{ rotulo: "Café", barras: 2 }],
  estoque: 0,
  nota: "",
};

// `nomeSugerido` (opcional): o nome com que um sabor novo abre, vindo da busca da lista pronta.
export default function EditorDeCapsula({ capsula, nomeSugerido, idDoUsuario, fechar }) {
  let inicial = SABOR_VAZIO;
  if (capsula) inicial = capsula;
  if (!capsula && nomeSugerido) inicial = { ...SABOR_VAZIO, nome: nomeSugerido };

  // Só o que muda o desenho da janela precisa de useState. Os outros campos (nome, tipo,
  // estoque, observação) o navegador guarda sozinho, e o `salvar` lê todos de uma vez.
  const [temp, setTemp] = useState(inicial.temp);
  const [passos, setPassos] = useState(inicial.passos);
  const [salvando, setSalvando] = useState(false);
  const [confirmandoExclusao, setConfirmandoExclusao] = useState(false);

  // useRef aponta para o <dialog> da página, como um querySelector, para chamar showModal().
  const dialogo = useRef(null);
  useEffect(() => {
    if (!dialogo.current.open) {
      dialogo.current.showModal(); // abre com o fundo escurecido; Esc fecha
    }
  }, []);

  // O React não percebe mudança dentro de um array: criamos um novo, trocando só um passo.
  function mudarPasso(indiceDoPasso, passoNovo) {
    const novosPassos = passos.map((passo, indice) => {
      if (indice === indiceDoPasso) return passoNovo;
      return passo;
    });
    setPassos(novosPassos);
  }

  // De 1 para 2 cápsulas: entra o leite antes. De 2 para 1: fica a segunda (café ou chocolate).
  function mudarQuantidadeDeCapsulas(quantidade) {
    if (quantidade === 2 && passos.length === 1) {
      setPassos([{ rotulo: "Leite", barras: 4 }, passos[0]]);
    }
    if (quantidade === 1 && passos.length === 2) {
      setPassos([passos[1]]);
    }
  }

  async function salvar(evento) {
    evento.preventDefault(); // não deixa o navegador recarregar a página
    // FormData lê os campos do formulário pelo `name` de cada um.
    const campos = new FormData(evento.target);
    const dadosDoSabor = {
      nome: campos.get("nome").trim(),
      categoria: campos.get("categoria"),
      temp: temp,
      passos: passos,
      estoque: Number(campos.get("estoque")),
      nota: campos.get("nota").trim(),
    };
    if (dadosDoSabor.nome === "") return; // o `required` deixa passar um nome só de espaços

    setSalvando(true);
    try {
      const fichas = acessarCapsulasDoUsuario(idDoUsuario);
      if (capsula) {
        await fichas.atualizar(capsula.id, dadosDoSabor);
      } else {
        await fichas.criar(dadosDoSabor);
      }
      fechar(); // o cartão aparece sozinho: o observar do useCapsulas avisa
    } catch (erro) {
      console.warn(erro);
      alert("Não deu para salvar. Tente de novo.");
      setSalvando(false);
    }
  }

  // Excluir pede um segundo toque: o primeiro só "arma" o botão.
  async function excluir() {
    if (!confirmandoExclusao) {
      setConfirmandoExclusao(true);
      return;
    }
    setSalvando(true);
    try {
      const fichas = acessarCapsulasDoUsuario(idDoUsuario);
      await fichas.excluir(capsula.id);
      fechar();
    } catch (erro) {
      console.warn(erro);
      alert("Não deu para excluir. Tente de novo.");
      setSalvando(false);
    }
  }

  let titulo = "Nova cápsula";
  if (capsula) titulo = "Editar cápsula";

  let corDasBarras = "steps hot-c";
  if (temp === "frio") corDasBarras = "steps cold-c";

  let classesDoExcluir = "btn danger";
  let textoDoExcluir = "Excluir";
  if (confirmandoExclusao) {
    classesDoExcluir = "btn danger armed";
    textoDoExcluir = "Toque de novo para excluir";
  }

  // `defaultValue`: o valor com que o campo abre; depois, quem guarda o que foi digitado é o navegador.
  // `onClose` roda quando a janela fecha, inclusive pelo Esc.
  return (
    <dialog ref={dialogo} onClose={fechar}>
      <form className="dlg" onSubmit={salvar}>
        <div className="dlg-head">
          <h3>{titulo}</h3>
          <button type="button" className="btn" onClick={fechar}>
            Fechar
          </button>
        </div>

        <label className="field">
          <span className="label">Nome do sabor</span>
          <input
            name="nome"
            type="text"
            required
            maxLength={60}
            placeholder="Ex.: Cappuccino"
            defaultValue={inicial.nome}
          />
        </label>

        <div className="row2">
          <label className="field">
            <span className="label">Tipo</span>
            <select name="categoria" defaultValue={inicial.categoria}>
              <option value="cafe">Café puro</option>
              <option value="leite">Café com leite</option>
              <option value="choco">Chocolate</option>
              <option value="cha">Chá e outros</option>
            </select>
          </label>
          <div className="field">
            <span className="label">Água</span>
            <div className="seg" role="group" aria-label="Temperatura da água">
              {/* `() => setTemp("quente")` cria uma função que só roda no clique, já com o valor. */}
              <button
                type="button"
                aria-pressed={temp === "quente"}
                onClick={() => setTemp("quente")}
              >
                Quente
              </button>
              <button type="button" aria-pressed={temp === "frio"} onClick={() => setTemp("frio")}>
                Fria
              </button>
            </div>
          </div>
        </div>

        <div className="field">
          <span className="label">Cápsulas por bebida</span>
          <div className="seg" role="group" aria-label="Cápsulas por bebida">
            <button
              type="button"
              aria-pressed={passos.length === 1}
              onClick={() => mudarQuantidadeDeCapsulas(1)}
            >
              1 cápsula
            </button>
            <button
              type="button"
              aria-pressed={passos.length === 2}
              onClick={() => mudarQuantidadeDeCapsulas(2)}
            >
              2 cápsulas
            </button>
          </div>
        </div>

        <div className={corDasBarras}>
          {passos.map((passo, indice) => (
            <PassoNoEditor
              key={indice}
              passo={passo}
              indice={indice}
              temDuasCapsulas={passos.length === 2}
              mudarPasso={mudarPasso}
            />
          ))}
        </div>

        <div className="row2">
          <label className="field">
            <span className="label">Bebidas em estoque</span>
            <input
              name="estoque"
              type="number"
              required
              min={0}
              max={999}
              defaultValue={inicial.estoque}
            />
          </label>
          <label className="field">
            <span className="label">Observação</span>
            <input
              name="nota"
              type="text"
              maxLength={120}
              placeholder="Ex.: fica melhor com menos água"
              defaultValue={inicial.nota}
            />
          </label>
        </div>

        <div className="dlg-foot">
          {capsula && (
            <button
              type="button"
              className={classesDoExcluir}
              disabled={salvando}
              onClick={excluir}
            >
              {textoDoExcluir}
            </button>
          )}
          <span></span>
          <button type="submit" className="btn primary" disabled={salvando}>
            Salvar
          </button>
        </div>
      </form>
    </dialog>
  );
}

// O bloco de uma cápsula: o nome dela e as barras de água.
function PassoNoEditor({ passo, indice, temDuasCapsulas, mudarPasso }) {
  let titulo = "Cápsula";
  if (temDuasCapsulas) titulo = `${indice + 1}ª cápsula`;

  return (
    <div className="step-edit">
      <label className="field">
        <span className="label">{titulo}</span>
        <input
          type="text"
          required
          maxLength={30}
          value={passo.rotulo}
          onChange={(evento) =>
            mudarPasso(indice, { rotulo: evento.target.value, barras: passo.barras })
          }
        />
      </label>
      <div className="field">
        <span className="label">Barras de água · ≈{passo.barras * ML_POR_BARRA} ml</span>
        <div className="ledpick" role="group" aria-label="Barras de água">
          {NIVEIS_DE_AGUA.map((nivel) => (
            <button
              key={nivel}
              type="button"
              className={nivel <= passo.barras ? "on" : ""}
              aria-pressed={nivel === passo.barras}
              onClick={() => mudarPasso(indice, { rotulo: passo.rotulo, barras: nivel })}
            >
              {nivel}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
