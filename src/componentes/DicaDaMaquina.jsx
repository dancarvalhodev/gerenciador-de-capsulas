export default function DicaDaMaquina({ maquina }) {
  return (
    <div className="tip">
      {maquina === "manual" ? (
        <p>
          <strong>Máquina manual:</strong> ela não para sozinha. Acione a alavanca e solte quando o
          copo chegar aos ml indicados. Vale marcar no seu copo a altura de 60, 120 e 180 ml. Para
          bebidas geladas, use a posição fria (ícone azul).
        </p>
      ) : (
        <p>
          <strong>Máquina com seletor:</strong> ajuste o número de barras e escolha quente ou frio;
          ela para sozinha. Nas bebidas de 2 cápsulas, faça uma de cada vez, na ordem do cartão.
        </p>
      )}
    </div>
  );
}
