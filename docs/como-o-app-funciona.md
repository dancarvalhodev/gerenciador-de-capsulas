# Como o app funciona

O caminho de um clique até o dado salvo, arquivo por arquivo. Os termos do Firebase (porteiro, armário, gaveta, ficha) estão explicados em [firebase.md](firebase.md).

## 1. Mapa dos arquivos

| Arquivo ou pasta | Papel |
| --- | --- |
| `index.html` | A página vazia onde o React monta o app, com os ícones e a cor da barra do sistema. |
| `src/main.jsx` | Liga o React e carrega fontes e estilos gerais. |
| `src/App.jsx` | Decide a tela: carregando, login ou a área logada com as duas abas. |
| `src/telas/` | As telas inteiras: `Login`, `Catalogo` e `Adicionar`. |
| `src/componentes/` | Os pedaços da tela: cartão do sabor, editor, lista pronta, filtros, aviso de desfazer, backup, barra das abas. |
| `src/hooks/` | `useLogin` (quem está logado) e `useCapsulas` (a lista de cápsulas, sempre atualizada). |
| `src/firebase/firebase.js` | O único arquivo que conversa com o Firebase (login e fichas). |
| `src/firebase/config.js` | O endereço público do projeto no Firebase. |
| `src/utils/capsulas.js` | Contas sem tela: estoque, "acabando", filtro, ordem e a lista de sabores. |
| `src/utils/backup.js` | Monta e confere o arquivo de backup. |
| `src/dados.js` | Valores fixos: nomes das categorias, limite "Acabando" e a lista pronta. |
| `src/styles/` | Cores e fontes (`tokens.css`), peças usadas em vários lugares (`base.css`) e as fontes (`fontes.css`). Cada componente com visual próprio tem o seu `.css` ao lado. |
| `public/icones/` | Os ícones do app instalado. |
| `vite.config.js` | Configura o Vite e o PWA (nome do app, ícones, o que fica guardado para usar offline). |
| `firebase/firestore.rules` | Cópia das regras de segurança publicadas no console. |

Quem chama quem:

```
main.jsx → App.jsx → useLogin → firebase.js → porteiro
                   → AreaLogada → useCapsulas → firebase.js → armário
                                → Catalogo → CartaoDoSabor → firebase.js
                                → Adicionar → ListaPronta, EditorDeCapsula, Backup
```

## 2. Ao abrir a página

1. O navegador carrega `index.html`, e `main.jsx` monta o `App`.
2. `useLogin` pergunta ao porteiro quem está logado. Enquanto ele não responde, aparece só o título.
3. **Ninguém logado:** aparece a tela `Login`, com "Entrar com Google".
4. **Alguém logado:** aparece a `AreaLogada`:
   - `useCapsulas` começa a **observar** a pasta de fichas da pessoa;
   - enquanto a lista não chega, o catálogo mostra "Carregando seu catálogo…";
   - quando chega, o React desenha os cartões.

A lista de cápsulas fica num lugar só, no `App.jsx`, e desce para as duas abas. Trocar de aba não recarrega nada.

## 3. Exemplo completo: clicar em "Fazer uma"

**1. O botão (`src/componentes/CartaoDoSabor.jsx`)**
```jsx
<button type="button" className="btn primary" onClick={tirarUma}>
  Fazer uma
</button>
```
Cada cartão é um componente que já sabe qual é o seu sabor (`capsula`). O clique chama `tirarUma`, que chama `mudarEstoque(-1)`.

**2. O pedido ao armário (`CartaoDoSabor.jsx` → `firebase.js`)**
```js
const fichas = acessarCapsulasDoUsuario(idDoUsuario);
await fichas.atualizar(capsula.id, { estoque: somarNoArmario(variacao) });
avisarMudanca(capsula, variacao);
```
O app pede ao armário: "na ficha deste sabor, tire 1 do estoque". Depois que o armário confirma, o cartão avisa o catálogo, que mostra "NOME −1" com o botão "Desfazer".

**3. O armário grava** e avisa todos os aparelhos que estão observando aquela pasta, inclusive este.

**4. O aviso chega (`src/hooks/useCapsulas.js`)**
```js
function quandoMudar(lista) {
  setCapsulas(lista);
}
```
O `setCapsulas` guarda a lista nova. É como trocar a folha do quadro de avisos: o React percebe a troca e redesenha.

**5. O React redesenha.** O cartão aparece com o estoque novo. Se o estoque chegar a 2, aparece o selo "Acabando"; se chegar a 0, "Esgotado", e o cartão vai para o fim da lista.

Resumindo: **componente → `firebase.js` → armário → observação → React redesenha**. O cartão nunca muda o número na tela por conta própria: ele espera o aviso do armário, e assim todos os aparelhos mostram o mesmo número.

**Desfazer** faz o mesmo caminho, com a conta contrária: grava `somarNoArmario(+1)`. Nada é apagado, como no estorno de um caixa.

## 4. Onde mexer para tarefas comuns

| Tarefa | Onde |
| --- | --- |
| Adicionar um sabor à lista pronta | `src/dados.js`, em `LISTA_PRONTA`: copie uma linha parecida e troque os valores. Sabores que o usuário cria pelo app já entram na lista sozinhos (`montarListaDeSabores`, em `src/utils/capsulas.js`). |
| Mudar quando aparece "Acabando" | `src/dados.js`, `LIMITE_ACABANDO` (hoje 2). |
| Mudar os nomes das categorias | `src/dados.js`, `NOMES_DAS_CATEGORIAS`. |
| Mudar textos de uma tela ou de um cartão | O `.jsx` da tela (`src/telas/`) ou do componente (`src/componentes/`). |
| Mudar cores, fontes ou sombras | `src/styles/tokens.css`: o tema claro no topo, em `:root`, e o escuro logo abaixo. |
| Mudar o nome ou as cores do app instalado | `vite.config.js` (manifest) e os ícones em `public/icones/`. |

O React já trata os textos digitados pelo usuário como texto comum: um nome como `<b>x</b>` aparece na tela assim mesmo, sem virar HTML. Por isso o app não usa `dangerouslySetInnerHTML`.
