export default function Login({ erro, aoEntrar }) {
  return (
    <section className="empty">
      <h3>Entre para ver seu catálogo</h3>
      <p>
        Suas cápsulas ficam guardadas na sua conta Google e aparecem iguais no celular e no
        computador.
      </p>
      <button type="button" className="btn primary" onClick={aoEntrar}>
        Entrar com Google
      </button>
      {erro && (
        <p className="erro" role="alert">
          {erro}
        </p>
      )}
    </section>
  );
}
