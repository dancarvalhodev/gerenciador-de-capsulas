// A janela de criar ou editar um sabor. Sem `capsula`, cria um novo; com `capsula`, edita.
// Quem usa: Catalogo.jsx, que só desenha esta janela enquanto ela está aberta.
import { useEffect, useRef, useState } from "react";
import { ML_POR_BARRA } from "../dados.js";
import { acessarCapsulasDoUsuario } from "../firebase/firebase.js";
import { quantidadeEmEstoque } from "../utils/capsulas.js";

// A escala de água impressa na tampa vai de 1 a 7 barras.
const NIVEIS_DE_AGUA = [1, 2, 3, 4, 5, 6, 7];

// Os valores com que o formulário abre.
function valoresIniciais(capsula) {
  if (!capsula) {
    return {
      nome: "",
      categoria: "cafe",
      temp: "quente",
      passos: [{ rotulo: "Café", barras: 2 }],
      estoque: "0",
      nota: "",
    };
  }

  let passos = capsula.passos || [];
  if (passos.length === 0) {
    passos = [{ rotulo: "Café", barras: 2 }];
  }

  return {
    nome: capsula.nome || "",
    categoria: capsula.categoria || "cafe",
    temp: capsula.temp || "quente",
    passos: passos,
    estoque: String(quantidadeEmEstoque(capsula)),
    nota: capsula.nota || "",
  };
}

export default function EditorDeCapsula({ capsula, idDoUsuario, fechar }) {
  // Esta janela nasce a cada abertura, então os useState sempre começam destes valores.
  const inicial = valoresIniciais(capsula);
  const [nome, setNome] = useState(inicial.nome);
  const [categoria, setCategoria] = useState(inicial.categoria);
  const [temp, setTemp] = useState(inicial.temp);
  const [passos, setPassos] = useState(inicial.passos);
  const [estoque, setEstoque] = useState(inicial.estoque);
  const [nota, setNota] = useState(inicial.nota);
  const [salvando, setSalvando] = useState(false);
  const [falhouAoSalvar, setFalhouAoSalvar] = useState(false);
  const [confirmandoExclusao, setConfirmandoExclusao] = useState(false);

  // useRef guarda uma referência ao <dialog> de verdade da página, para chamar showModal().
  const dialogo = useRef(null);

  // Abre a janela assim que ela aparece na tela. O `if` evita abrir duas vezes.
  useEffect(() => {
    if (!dialogo.current.open) {
      dialogo.current.showModal();
    }
  }, []);

  // O React não deixa mudar um array guardado no useState: criamos um novo, com a mudança.
  function mudarRotulo(indiceDoPasso, rotulo) {
    const novosPassos = passos.map((passo, indice) => {
      if (indice !== indiceDoPasso) return passo;
      return { rotulo: rotulo, barras: passo.barras };
    });
    setPassos(novosPassos);
  }

  function mudarBarras(indiceDoPasso, barras) {
    const novosPassos = passos.map((passo, indice) => {
      if (indice !== indiceDoPasso) return passo;
      return { rotulo: passo.rotulo, barras: barras };
    });
    setPassos(novosPassos);
  }

  // De 1 para 2 cápsulas: entra o leite antes. De 2 para 1: fica a segunda (café ou chocolate).
  function mudarQuantidadeDeCapsulas(quantidade) {
    const primeira = passos[0];
    const segunda = passos[1];
    if (quantidade === 2 && !segunda) {
      setPassos([
        { rotulo: "Leite", barras: 4 },
        { rotulo: primeira.rotulo, barras: Math.min(primeira.barras, 3) },
      ]);
    }
    if (quantidade === 1 && segunda) {
      setPassos([segunda]);
    }
  }

  async function salvar(evento) {
    evento.preventDefault(); // não deixa o navegador recarregar a página
    if (nome.trim() === "") return;

    // Estoque entre 0 e 999; campo vazio ou inválido vira 0.
    let estoqueNumero = parseInt(estoque, 10) || 0;
    if (estoqueNumero < 0) estoqueNumero = 0;
    if (estoqueNumero > 999) estoqueNumero = 999;

    const passosLimpos = passos.map((passo) => {
      return { rotulo: passo.rotulo.trim() || "Cápsula", barras: passo.barras };
    });

    const dadosDoSabor = {
      nome: nome.trim(),
      categoria: categoria,
      temp: temp,
      passos: passosLimpos,
      estoque: estoqueNumero,
      nota: nota.trim(),
    };

    setSalvando(true);
    setFalhouAoSalvar(false);
    try {
      const fichas = acessarCapsulasDoUsuario(idDoUsuario);
      if (capsula) {
        await fichas.atualizar(capsula.id, dadosDoSabor);
      } else {
        await fichas.criar(dadosDoSabor);
      }
      fechar(); // o cartão novo aparece sozinho: o observar do useCapsulas avisa
    } catch (erro) {
      console.warn(erro);
      setFalhouAoSalvar(true);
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
      setSalvando(false);
    }
  }

  let titulo = "Nova cápsula";
  if (capsula) titulo = "Editar cápsula";

  let textoDoSalvar = "Salvar";
  if (falhouAoSalvar) textoDoSalvar = "Não salvou. Tente de novo";

  let classesDosPassos = "steps hot-c";
  if (temp === "frio") classesDosPassos = "steps cold-c";

  const temDuasCapsulas = passos.length > 1;

  // `ref={dialogo}` liga o useRef a este <dialog>. `onClose` roda também quando a pessoa aperta Esc.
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
            type="text"
            required
            maxLength={60}
            placeholder="Ex.: Cappuccino"
            value={nome}
            onChange={(evento) => setNome(evento.target.value)}
          />
        </label>

        <div className="row2">
          <label className="field">
            <span className="label">Tipo</span>
            <select value={categoria} onChange={(evento) => setCategoria(evento.target.value)}>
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
              aria-pressed={!temDuasCapsulas}
              onClick={() => mudarQuantidadeDeCapsulas(1)}
            >
              1 cápsula
            </button>
            <button
              type="button"
              aria-pressed={temDuasCapsulas}
              onClick={() => mudarQuantidadeDeCapsulas(2)}
            >
              2 cápsulas
            </button>
          </div>
        </div>

        <div className={classesDosPassos}>
          {passos.map((passo, indice) => (
            <PassoNoEditor
              key={indice}
              passo={passo}
              indice={indice}
              temDuasCapsulas={temDuasCapsulas}
              mudarRotulo={mudarRotulo}
              mudarBarras={mudarBarras}
            />
          ))}
        </div>

        <div className="row2">
          <label className="field">
            <span className="label">Bebidas em estoque</span>
            <input
              type="number"
              min={0}
              max={999}
              value={estoque}
              onChange={(evento) => setEstoque(evento.target.value)}
            />
          </label>
          <label className="field">
            <span className="label">Observação</span>
            <input
              type="text"
              maxLength={120}
              placeholder="Ex.: fica melhor com menos água"
              value={nota}
              onChange={(evento) => setNota(evento.target.value)}
            />
          </label>
        </div>

        <div className="dlg-foot">
          {capsula && (
            <BotaoExcluir
              confirmando={confirmandoExclusao}
              desligado={salvando}
              excluir={excluir}
            />
          )}
          <span></span>
          <button type="submit" className="btn primary" disabled={salvando}>
            {textoDoSalvar}
          </button>
        </div>
      </form>
    </dialog>
  );
}

// O bloco de uma cápsula no formulário: o nome dela e as barras de água.
function PassoNoEditor({ passo, indice, temDuasCapsulas, mudarRotulo, mudarBarras }) {
  let titulo = "Cápsula";
  let exemplo = "Café";
  if (temDuasCapsulas) {
    titulo = `${indice + 1}ª cápsula`;
    if (indice === 0) exemplo = "Leite";
  }

  return (
    <div className="step-edit">
      <label className="field">
        <span className="label">{titulo}</span>
        <input
          type="text"
          maxLength={30}
          placeholder={exemplo}
          value={passo.rotulo}
          onChange={(evento) => mudarRotulo(indice, evento.target.value)}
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
              onClick={() => mudarBarras(indice, nivel)}
            >
              {nivel}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// "Excluir" muda de cara no primeiro toque, para a pessoa confirmar com o segundo.
function BotaoExcluir({ confirmando, desligado, excluir }) {
  let classes = "btn danger";
  let texto = "Excluir";
  if (confirmando) {
    classes = "btn danger armed";
    texto = "Toque de novo para excluir";
  }

  return (
    <button type="button" className={classes} disabled={desligado} onClick={excluir}>
      {texto}
    </button>
  );
}
