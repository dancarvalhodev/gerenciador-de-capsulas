# CLAUDE.md

## Projeto
"Minhas Cápsulas": catálogo pessoal de cápsulas Dolce Gusto (como preparar cada uma + estoque). Site no **GitHub Pages**, dados no **Firebase Firestore** com login Google, sincronizando entre aparelhos. Interface e código em **português (pt-BR)**.

O MVP (HTML, CSS e JS puros) está no ar. A **v2** em andamento migra o app para **Vite + React**, com visual neo-brutalista, PWA, backup em JSON e desfazer.

Plano atual: [`.claude/plans/v2-react-pwa-brutalista.md`](.claude/plans/v2-react-pwa-brutalista.md). Leia antes de implementar e mantenha-o atualizado quando uma decisão mudar. O plano do MVP ([`mvp-github-pages-firebase.md`](.claude/plans/mvp-github-pages-firebase.md)) está concluído e fica como histórico.

## Regras de trabalho
- **MVP sempre.** Faça o mínimo que entrega o objetivo. Ideias extras vão para o "Roadmap" no plano, não para o código.
- **Vite + React 19, em JavaScript** (sem TypeScript). Dependências via **npm**, com versões fixas no `package-lock.json`; só entram as previstas no plano (Firebase 13.5.1 pelo pacote `firebase`, `vite-plugin-pwa`). Sem Tailwind, sem biblioteca de componentes e sem roteador. Fontes do Google Fonts **copiadas no projeto** (`src/fontes/*.woff2`, `@font-face` em `src/styles/fontes.css`), para o app ficar igual sem internet.
- **CSS puro**, com tokens em variáveis (`src/styles/tokens.css`) e um arquivo por componente quando fizer sentido. Não colocar `<style>` nem `<script>` inline no HTML.
- **Arquivos separados por assunto** em `src/` (veja "Arquitetura"). Só `src/firebase/firebase.js` importa o SDK do Firebase.
- **Código legível para quem não conhece Firebase.** Nomes em português que dizem a ação (`entrarComGoogle`, `observarLogin`, `quantidadeEmEstoque`), sem abreviações de uma letra fora de callbacks curtos. Comentários curtos, de uma linha: o *porquê* e as chamadas ao Firebase, usando a analogia casa / porteiro / armário / gaveta / ficha. Explicações longas ficam em `docs/` (`docs/firebase.md` tem a tabela da analogia; `docs/como-o-app-funciona.md`, o caminho de um clique). Ao mudar um comportamento documentado, atualize o documento junto.
- **O Claude NUNCA faz commit (nem push) por conta própria.** Quando pedido, apenas gera a mensagem; quem commita é o usuário. Formato: gitmoji + resumo em português, corpo com tópicos e, no fim, `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- **Arquivos `.md` do projeto podem ser editados sem pedir confirmação**, incluindo os da pasta `.claude/` do projeto (planos, skills).
- **A v2 é feita na branch `refactoring/v2`.** Ela só vai para a `master` no passo 10 do plano, depois que o dev trocar a fonte do Pages para "GitHub Actions". Até lá o Pages publica a raiz da `master` sem build, e o código do Vite deixaria o site fora do ar.

## Estado atual
- **MVP entregue** e testado (Firefox, site publicado): https://dancarvalhodev.github.io/gerenciador-de-capsulas/. Cada push na `master` atualiza o site (hoje, "Deploy from a branch", pasta raiz).
- Firebase pronto: projeto criado, login Google ativado, Firestore em `southamerica-east1` no modo produção e regras publicadas no console.
- **v2, passo 1** (regras do projeto): concluído.
- **v2, passo 2** (esqueleto Vite + React): concluído, login testado. Vite 8.4.4, React 19.3.1 e Firebase 13.5.1 pelo npm.
- **v2, passo 3a** (login e catálogo só de leitura): concluído, com o código React simplificado para leitura.
- **v2, passo 3b** (−, +, "Fazer uma" e troca da máquina): concluído.
- **v2, passo 3c** (editor: nova cápsula, editar e excluir): concluído. Só `temp` e `passos` usam `useState`; os outros campos usam `defaultValue` e são lidos com `FormData` ao salvar.
- **v2, passo 3d** (lista pronta e remoção do app antigo): concluído. O app antigo continua no histórico do git.
- **v2, passo 5** (visual neo-brutalista): concluído. `src/styles/tokens.css` (cores, fontes, sombras, `--duracao` das animações), `src/styles/base.css` (peças usadas em vários lugares: botões, campos, selos, contador, janelas, animação `surgir`) e um `.css` ao lado de cada componente com visual próprio, importado no próprio `.jsx`. Na barra das abas, a cor troca sem fade: com fade, fundo e texto passavam pelo mesmo cinza e a barra piscava. As animações somem com `prefers-reduced-motion` (no Windows, "Efeitos de animação" desligado): se "não animar", confira isso antes de mexer no código.
- **v2, passo 6a** (navegação inferior): concluído. As cápsulas são observadas uma vez, no `App.jsx`, e descem para as abas (Catálogo e Adicionar). A aba fica num `useState`, sem mudar a URL.
- **v2, passo 6b** (lista com os sabores do usuário): concluído. "Adicionar da lista" mostra a `LISTA_PRONTA` mais os sabores criados pelo usuário (`montarListaDeSabores`), com busca e "Criar sabor", que abre o editor por cima da lista com o nome buscado. As quantidades ficam guardadas pelo nome do sabor.
- **v2, passo 6c** (desfazer): concluído. `AvisoDesfazer` mostra "NOME −1" por 5 segundos; desfazer grava a variação contrária com `somarNoArmario`. A última mudança fica num `useState` do `Catalogo`.
- **v2, passo 7** (backup em JSON): concluído. Importar apaga o catálogo e grava o do arquivo (`trocarTodas`); `versao: 2`.
- **v2, passo 8** (PWA): concluído (o teste no celular fica para o passo 10). `vite-plugin-pwa` 2.0.0 (dev). O `npm audit` acusa 4 falhas moderadas no `glob`/`minimatch` do `workbox-build`: só rodam no build, não vão para o site. O service worker só existe no build: para testar, `npm run build` e `npm run preview -- --port 5173` (a chave do Firebase só aceita a porta 5173).
- **v2, passo 9** (documentação): entregue, aguardando conferência. README, `docs/como-o-app-funciona.md` (reescrito para React) e `docs/firebase.md` (caminhos `src/firebase/` e porta 5173).
- **Máquina manual removida** (decisão do dev, depois do passo 7): saíram o selo AUTO/MANUAL, a dica do topo, os ml (`ML_POR_BARRA`), o `usePreferencias` e as funções de preferências do `firebase.js`. O campo `maquina` que já existe em `users/{uid}` ficou sem uso, sem problema.
- **v2, passo 4** (deploy por GitHub Actions): arquivo pronto, publicação adiada pelo dev para o passo 10. `.github/workflows/deploy.yml` usa checkout v7, setup-node v7 (Node 24), upload-pages-artifact v5 e deploy-pages v5. O site no ar continua sendo o MVP até lá.
- No WSL, o `npm run dev` às vezes perde o aviso de arquivo alterado e continua servindo a versão velha. Se a tela não refletir o código, reinicie o servidor.
- O Firebase subiu da 12.4.0 (MVP) para a 13.5.1 para zerar o `npm audit` (falhas no `@grpc/grpc-js`). Ele declara Node 24.12 ou mais novo: com o Node 22 o `npm install` mostra avisos `EBADENGINE`, mas o build funciona.
- Repositório: https://github.com/dancarvalhodev/gerenciador-de-capsulas, branch principal `master`.

## Arquitetura (alvo da v2)
- `src/main.jsx` monta o React; `src/App.jsx` decide entre login e app logado e cuida das abas.
- `src/firebase/`: `config.js` e `firebase.js` (login e `acessarCapsulasDoUsuario`).
- `src/hooks/`: `useLogin` e `useCapsulas`. Os dados observados chegam pelos hooks; ações simples (entrar, sair) podem chamar `firebase.js` direto do componente.
- **React simples:** o usuário está aprendendo React e revisa todos os arquivos à mão; entender vale mais do que código bonito ou curto. Um passo por linha, `if` no lugar de ternários aninhados e atalhos, funções com `function` e nome, um comentário no topo dizendo o papel do arquivo e outro curto onde aparece uma ideia nova do React. Escreva os `useEffect` por extenso (ligar o aviso, guardar `pararDeObservar`, devolver a função que desliga), sem a forma curta de uma linha. Cada `useState` fica no componente que o usa, só para o que não dá para calcular; nada de estado repassado por vários arquivos nem limpo à mão (a `key` no `App.jsx` já recomeça a tela ao trocar de conta).
- `src/telas/` (Catalogo, Adicionar, Login), `src/componentes/`, `src/utils/` (`capsulas.js`: estoque, filtro e ordem; `backup.js`, no passo 7), `src/styles/` e `src/dados.js`.
- `public/icones/` (PWA), `firebase/firestore.rules` e `.github/workflows/deploy.yml`.
- **`acessarCapsulasDoUsuario(uid)`** isola o armazenamento com 5 ações: `observar(aoMudar, aoFalhar)`, `criar(dados)`, `atualizar(id, campos)`, `excluir(id)` e `trocarTodas(idsAtuais, novas)` (`writeBatch`: o backup apaga o catálogo e grava o do arquivo), sobre `users/{uid}/capsulas`.
- Ajustes de estoque usam `somarNoArmario(n)` (`increment()` do Firestore) para não perder atualizações concorrentes.
- O React já escapa os textos do usuário: **não usar `dangerouslySetInnerHTML`**.
- **Só máquina com seletor de barras.** O suporte à máquina manual foi removido (decisão do dev): sem selo AUTO/MANUAL, sem ml e sem preferências em `users/{uid}`.
- **Sem `localStorage` próprio.** O filtro não é persistido (abre em "Todas"). O cache offline do Firestore (`persistentLocalCache`, no `firebase.js`) está ligado desde o passo 8, com o ok do usuário.
- Constantes (`dados.js`): `NOMES_DAS_CATEGORIAS`, `LIMITE_ACABANDO = 2`, `LISTA_PRONTA` (valores estimados).
- Tema: tokens CSS em `:root`, modo escuro via `prefers-color-scheme`. Cores, fontes e formas estão na seção "Visual" do plano.

### Modelo de um item (o mesmo do MVP)
```json
{ "nome": "Cappuccino", "categoria": "cafe|leite|choco|cha", "temp": "quente|frio",
  "passos": [{ "rotulo": "Leite", "barras": 4 }, { "rotulo": "Café", "barras": 2 }],
  "estoque": 6, "nota": "" }
```
`id` = id do documento no Firestore. `barras` vai de 1 a 7.
## Firebase
- Projeto: `minhas-capsulas`. GitHub do usuário: `dancarvalhodev` (Pages em `dancarvalhodev.github.io`, que deve estar nos domínios autorizados do Auth).
- O arquivo de configuração (`src/firebase/config.js`) contém chaves públicas do app Web; pode ser commitado. O GitHub acusa a `apiKey` como vazada: é falso positivo (alerta fechado). A chave está restrita por site no Google Cloud (localhost:8000, dancarvalhodev.github.io, minhas-capsulas.firebaseapp.com); ao testar em outra porta ou domínio, é preciso incluí-lo lá (a v2 precisa de `localhost:5173`, no passo 2). A segurança fica em `firebase/firestore.rules` (só o dono do `uid` lê/escreve `users/{uid}` e `users/{uid}/capsulas`).
- Config do console (provedor Google, domínios autorizados, regras) é feita pelo usuário; o Claude orienta, não tem acesso.
- **O usuário não conhece Firebase.** Ao explicar qualquer coisa do Firebase, use português simples, sem jargão, com analogias e um passo de cada vez (veja o critério no passo 2 do plano do MVP).

## Respostas
- **Resumo é resumo.** Relatórios de etapa e respostas ao dev são curtos: uma linha por arquivo, a ideia principal em poucas frases, só os passos de teste que importam. Detalhes e casos raros só se o dev perguntar.

## Formatação
- Prettier com `.prettierrc` (largura 100): `npx --yes prettier@3.3.3 --write index.html vite.config.js src`. Não vira dependência do projeto.
- `LISTA_PRONTA` em `dados.js` usa `// prettier-ignore` para manter um sabor por linha.

## Rodar e testar
- v2: `npm install`, `npm run dev` e abrir `http://localhost:5173/gerenciador-de-capsulas/`. `npm run build` gera a pasta `dist/`.
- Não rodar `npm ci --dry-run`: no npm 9 ele apaga a `node_modules` mesmo sendo simulação. Para conferir o `package-lock.json`, basta o `npm run build` depois de um `npm ci` de verdade.
- Deploy, a partir do passo 4: GitHub Actions roda `npm ci` e `npm run build` a cada push na `master` e publica a `dist/`.
- Não há testes automatizados. Verifique no navegador: login/logout, adicionar pela lista, editar/excluir, "Fazer uma" e −/+, sincronização entre duas abas, filtros e busca, backup, tema escuro, largura de 375 px.
