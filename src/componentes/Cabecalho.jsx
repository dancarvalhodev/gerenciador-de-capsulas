export default function Cabecalho({ usuario, maquina, erro, aoSair }) {
  return (
    <header className="top">
      <div>
        <h1>Minhas Cápsulas</h1>
        <p className="sub">
          Quantas barras de água, quente ou gelado, e em que ordem colocar cada cápsula. Toque em
          “Fazer uma” para descontar do estoque.
        </p>
      </div>
      {usuario && (
        <div className="conta">
          <label className="machine">
            <span className="label">Sua máquina</span>
            <select value={maquina} disabled>
              <option value="auto">
                Com seletor de nível (Mini Me, Genio S, Infinissima Touch…)
              </option>
              <option value="manual">Manual (Piccolo XS, Oblo, Esperta, Infinissima…)</option>
            </select>
          </label>
          <div className="user">
            <span className="fine">{usuario.email}</span>
            <button type="button" className="btn" onClick={aoSair}>
              Sair
            </button>
          </div>
          {erro && (
            <p className="fine" role="alert">
              {erro}
            </p>
          )}
        </div>
      )}
    </header>
  );
}
