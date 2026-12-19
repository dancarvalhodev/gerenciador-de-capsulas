# Plano: Minhas Cápsulas v2 (React, PWA e visual neo-brutalista)

## Objetivo
Levar o MVP (já no ar) para uma versão de produto: **Vite + React em JavaScript**, **visual neo-brutalista**, **PWA instalável**, **backup em JSON** e **melhorias de UX** (desfazer, navegação inferior, lista com os sabores do usuário). Os dados continuam no mesmo Firebase, no mesmo formato: quem já usa o app não perde nada.

O plano do MVP (`mvp-github-pages-firebase.md`) fica como histórico. A partir daqui, este é o plano atual.

## Decisões tomadas
| Tema | Decisão |
| --- | --- |
| Framework | **React 19 + Vite**, em **JavaScript** (sem TypeScript). |
| Dependências | Via **npm**, versões fixas no `package-lock.json`. Firebase pelo pacote `firebase`, não mais pela CDN, na versão **13.5.1** (a 12.4.0 do MVP tinha falhas apontadas pelo `npm audit`). |
| Estilo | CSS puro com tokens em variáveis (`src/styles/tokens.css`), um arquivo de CSS por componente quando fizer sentido. Sem Tailwind, sem biblioteca de componentes. |
| Hospedagem | Continua no **GitHub Pages**, mesma URL. O deploy passa a ser por **GitHub Actions**: a cada push na `master`, o Action roda `npm ci && npm run build` e publica a pasta `dist/`. |
| Caminho base | `base: "/gerenciador-de-capsulas/"` no `vite.config.js` (o site mora numa subpasta do `github.io`). |
| Dados | **Mesmo modelo** do MVP, em `users/{uid}/capsulas`. |
| Máquina | **Só máquina com seletor de barras.** O suporte à máquina manual (selo AUTO/MANUAL, "pare em ≈ ml", `ML_POR_BARRA`, dica do topo e o campo `maquina` em `users/{uid}`) foi removido por decisão do dev, depois do passo 7. |
| Persistência local | O app continua sem `localStorage` próprio. O **cache offline do Firestore** (IndexedDB, gerido pelo Firebase) passa a ser ativado, para o PWA abrir sem internet. Confirmar com o dev no passo 8 antes de ligar. |
| PWA | `vite-plugin-pwa`: manifest, ícones e service worker gerados no build. |
| Backup | Exportar baixa um `.json`; importar avisa que o catálogo atual será apagado e, confirmado, troca tudo pelo do arquivo. |
| Visual | Direção **C · Neo-brutalista**, aprovada no canvas de direções visuais. Tokens abaixo. |

## Visual: direção C (neo-brutalista)
Referência: canvas "Minhas Cápsulas — direções visuais", artboard C. Os valores que importam estão aqui, porque o Claude Code não enxerga o canvas.

**Cores (tema claro)**
| Token | Valor | Uso |
| --- | --- | --- |
| `--fundo` | `#fff6dc` | fundo da página |
| `--superficie` | `#ffffff` | cartões, campos, filtros inativos |
| `--tinta` | `#111111` | texto, bordas, sombras, LEDs acesos |
| `--destaque` | `#ffd23f` | botão principal ("Fazer uma", "Desfazer") |
| `--quente` | `#ff9b6a` | faixa do cabeçalho do cartão quente |
| `--frio` | `#8ecbff` | faixa do cabeçalho do cartão gelado |
| `--alerta` | `#ff7a45` | selo "Acabando", número de "acabando" no resumo |
| `--esgotado` | `#d9d2bf` | cartão esgotado (faixa do cabeçalho) |

**Tema escuro**: inverter a lógica, mantendo o contraste duro. `--fundo #111111`, `--superficie #1c1c1c`, `--tinta #fff6dc` (texto, bordas e sombras claras), destaques iguais (texto escuro sobre eles). Seguir `prefers-color-scheme`, como hoje.

**Tipografia** (do Google Fonts, com cópia local em `src/fontes/`)
- Títulos e números: **Archivo Black**, em caixa alta (`text-transform: uppercase`).
- Rótulos, botões, filtros, selos: **Space Mono** 700, caixa alta, 11 a 14 px.
- Texto corrido: **Archivo** 500/700.

**Forma**
- Borda: `3px solid var(--tinta)` em tudo que é caixa (cartão, filtro, campo, botão). LEDs com `2px`.
- Sombra dura, sem desfoque: `6px 6px 0 var(--tinta)` nos cartões, `5px` no resumo, `3px` nos botões de destaque.
- **Sem cantos arredondados.**
- Botão apertado: `transform: translate(3px, 3px)` e sombra zerada (parece que afundou).
- Toques de pelo menos 44 px.

**Peças da tela principal**
- Cabeçalho: "MINHAS CÁPSULAS" em duas linhas (Archivo Black ~34 px) e, à direita, o e-mail e "Sair".
- Resumo: uma caixa dividida em 3 colunas com borda entre elas: sabores, bebidas e acabando (esta coluna com fundo `--alerta`).
- Filtros: botões quadrados; o ativo fica preto com texto creme.
- Busca: campo com borda grossa, placeholder "BUSCAR SABOR…".
- Cartão: faixa de cabeçalho colorida pela temperatura, com nome em caixa alta e, à direita, os selos ("ACABANDO") e "QUENTE"/"GELADO". Corpo com um passo por linha: rótulo numerado ("1. LEITE"), **7 quadradinhos** (acesos = `--tinta`, apagados = `--superficie`) e o número de barras. Embaixo: `−`, estoque grande, `+` e "FAZER UMA" amarelo à direita.
- Aviso de desfazer: faixa preta com texto creme, "CAPPUCCINO −1" e botão amarelo "DESFAZER".
- Navegação inferior: 2 abas de largura igual, separadas por borda: CATÁLOGO e ADICIONAR. A ativa fica preta.

## Estrutura de arquivos (alvo)
```
index.html                    # ponto de entrada do Vite (fica na raiz do projeto)
vite.config.js                # base do Pages + plugin do PWA
package.json / package-lock.json
public/
  icones/                     # ícones do PWA (192, 512, maskable) e favicon
src/
  main.jsx                    # monta o React
  App.jsx                     # login x app logado, abas
  firebase/
    config.js                 # o antigo js/firebase-config.js
    firebase.js               # o antigo js/firebase.js, agora importando do pacote npm
  dados.js                    # o antigo js/dados.js, sem mudança
  hooks/
    useLogin.js
    useCapsulas.js            # observa e expõe criar/atualizar/excluir/ajustarEstoque
  componentes/                # Cabecalho, Resumo, Filtros, CartaoDoSabor, Editor, ListaPronta, AvisoDesfazer, NavInferior...
  telas/                      # Catalogo, Adicionar, Login
  utils/
    capsulas.js               # estoque, filtro, busca e ordem da lista
    backup.js                 # montar e validar o JSON de backup
  styles/
    tokens.css
    base.css
firebase/firestore.rules
docs/
.github/workflows/deploy.yml
```
Os arquivos antigos (`js/`, `css/`, `legado/`) saem no passo 3d, depois que a versão React estiver igual.

## Dados novos

### Formato do backup
```json
{
  "app": "minhas-capsulas",
  "versao": 2,
  "exportadoEm": "2026-12-17T10:00:00.000Z",
  "capsulas": [ { "nome": "Cappuccino", "categoria": "leite", "temp": "quente", "passos": [...], "estoque": 6, "nota": "" } ]
}
```
Sem ids do Firestore (backup do catálogo). `versao` é a versão do app (2). Importar **apaga todo o catálogo atual** e grava o do arquivo, numa operação só (`writeBatch`). Antes, um `confirm()` avisa que tudo será apagado, decisão do dev para simplificar.

## Passos
1. ✅ **Atualizar as regras do projeto** (só documentação, nada de código):
   - No `CLAUDE.md`, trocar "Sem build e sem npm" pelas decisões deste plano (Vite + React em JS, npm com versões fixas, deploy por Actions), apontar o "Plano atual" para este arquivo e atualizar "Estado atual", estrutura e comandos.
   - No plano do MVP, uma linha no topo dizendo que ele foi concluído e que o plano atual é este.
   - Conferir com o dev o texto novo do `CLAUDE.md` antes de seguir.

2. ✅ **Esqueleto Vite + React**, sem mexer no app antigo:
   - `npm create vite@latest` com o template `react` (JavaScript), adaptado à raiz do repositório. O `index.html` antigo vai para `legado/index.html` só durante a migração, para servir de referência.
   - `vite.config.js` com `base: "/gerenciador-de-capsulas/"`.
   - `.gitignore` ganha `node_modules/` e `dist/`.
   - Instalar `firebase@13.5.1`. Copiar `firebase-config.js`, `firebase.js` e `dados.js` para `src/`, trocando só os imports da CDN pelos do pacote.
   - Tela mínima: botão "Entrar com Google" e, logado, o e-mail e quantas cápsulas a conta tem. Isso prova que login e Firestore funcionam pelo npm.
   - Conferir: `npm run dev` abre em `http://localhost:5173/gerenciador-de-capsulas/` e o login funciona. Antes, o dev inclui `http://localhost:5173/*` na restrição da chave no Google Cloud.

3. ✅ **Migrar o app para React, com o visual antigo** (paridade primeiro, visual novo depois). Os componentes reaproveitam o `styles.css` atual, para dar para comparar lado a lado com o site no ar.

   ✅ **3a. Login e catálogo só de leitura:** hooks `useLogin`, `useCapsulas`, `usePreferencias`; componentes de cabeçalho, resumo, filtros, busca e cartão. Ordem (esgotados no fim) e filtros iguais ao `app.js`.

   ✅ **3b. Ações do catálogo:** "Fazer uma", `−`, `+` (com `increment`, botões do cartão desabilitados enquanto grava), troca da máquina (sincronizando pelo `users/{uid}`).

   ✅ **3c. Editor:** diálogo de nova cápsula / editar / excluir (com a confirmação em dois toques), com os botões "Nova cápsula" e "Editar".

   ✅ **3d. Lista pronta e limpeza:** diálogo "Adicionar da lista" (inclusive o botão do catálogo vazio). Depois disso, apagar `js/`, `css/` e `legado/`.
   - Conferir a lista de testes do passo 6 do MVP, agora no `npm run dev`.

4. ✅ **Deploy por GitHub Actions** (só o arquivo; a publicação ficou para o passo 10, por decisão do dev):
   - Criar `.github/workflows/deploy.yml` com o fluxo oficial (`actions/checkout`, `actions/setup-node` com Node 24 (exigido pelo Firebase 13) e cache de npm, `npm ci`, `npm run build`, `actions/upload-pages-artifact` com `dist/`, `actions/deploy-pages`), disparado por push na `master`.
   - A troca da fonte do Pages, o merge na `master` e a conferência no ar estão no passo 10.

5. ✅ **Visual neo-brutalista** (seção "Visual" acima). O selo da máquina virou dois radios ("MÁQUINA: [AUTO] [MANUAL]"), a pedido do dev. Animações simples de 160 ms (janelas e cartões surgem, cores trocam em fade; na barra das abas a cor troca na hora, porque o fade piscava), desligadas para quem pede ao sistema para reduzir movimento.
   - `tokens.css` com as cores dos dois temas, fontes e a sombra; `base.css` com o reset e os estilos de botão, campo e foco visível.
   - Aplicar em todas as telas: login, catálogo, editor, lista pronta. Diálogos seguem a mesma linguagem (caixa com borda grossa e sombra dura).
   - Apagar o `styles.css` antigo.
   - Conferir: tema claro e escuro, largura de 375 px e de computador, contraste do texto sobre cada cor de destaque.

6. **Navegação, lista de sabores e desfazer** (dividido em 6a, 6b e 6c, a pedido do dev):

   ✅ **6a. Navegação inferior.** As cápsulas passaram a ser observadas uma vez só, no `App.jsx`, e descem para as abas; o catálogo vazio leva à aba Adicionar.
   - `NavInferior` com as abas Catálogo e Adicionar. "Adicionar" reúne "Nova cápsula" e "Adicionar da lista", que saem da barra de ferramentas.
   - Trocar de aba não muda a URL (sem roteador): a aba fica num `useState`, e o botão voltar do celular sai do app. Decisão do dev: sem `#catalogo` no endereço.

   ✅ **6b. Lista com os sabores do usuário.** Sabores novos na `LISTA_PRONTA` (pesquisa de dez/2026, barras estimadas): Starbucks Espresso Roast, Caffè Matinal, Café Caseiro, Cappuccino Moça Doce de Leite, Mochaccino Canela e Nesquik.
   - "Adicionar da lista" mostra a `LISTA_PRONTA` **mais os sabores que o usuário criou** (os do catálogo que não estão na lista pronta, comparando o nome sem diferenciar maiúsculas). Assim, uma cápsula recém-lançada é cadastrada uma vez e depois só ganha estoque pela lista. Não muda os dados nem as regras do Firebase; excluir o sabor do catálogo também o tira da lista.
   - Busca por nome na lista e, no fim dela, o botão "Não achou? Criar sabor", que abre o formulário de nova cápsula com o nome buscado já preenchido.
   - Completar a `LISTA_PRONTA` com os sabores vendidos hoje no Brasil (pesquisar os nomes; as barras continuam sendo sugestões, para conferir na tampa).

   ✅ **6c. Desfazer:**
   - `AvisoDesfazer`: depois de "Fazer uma", `−` ou `+`, mostra "NOME −1" por 5 segundos com "DESFAZER", que grava a variação contrária. Um aviso novo substitui o anterior.

7. ✅ **Backup em JSON.** A confirmação usa o `confirm()` do navegador, sem janela própria.
   - Na aba Adicionar (ou num menu da conta), "Exportar backup" baixa `minhas-capsulas-AAAA-MM-DD.json`.
   - "Importar backup" abre o seletor de arquivo, valida o JSON (`app`, `versao`, campos de cada sabor, `barras` de 1 a 7, `estoque` ≥ 0) e avisa que o catálogo atual será apagado. Só troca tudo depois da confirmação.
   - Arquivo inválido mostra uma mensagem clara e não grava nada.

8. ✅ **PWA**. `vite-plugin-pwa` 2.0.0; ícones em `public/icones/` (SVG convertido com o `qlmanage` do macOS); cache offline do Firestore ligado, com o ok do dev. As fontes foram copiadas para `src/fontes/` (só "latin"), a pedido do dev, e entram no cache do service worker: sem internet, o app fica igual.
   - `vite-plugin-pwa` com manifest em português (`name: "Minhas Cápsulas"`, `short_name: "Cápsulas"`, `theme_color` e `background_color` do tema, `display: "standalone"`, `start_url` e `scope` com o caminho base).
   - Ícones 192 e 512 px e uma versão maskable, no estilo do visual (caixa amarela com borda preta e a letra "C" ou uma cápsula simples).
   - Perguntar ao dev se liga o cache offline do Firestore (`persistentLocalCache`). Com ele, o catálogo abre sem internet e os cliques são gravados quando a conexão voltar.
   - Testar o login dentro do app instalado (Android e iOS). O popup do Google pode falhar no iOS instalado. Se falhar, registrar no plano e decidir com o dev (por exemplo, mostrar a dica "entre pelo navegador antes de instalar").
   - Conferir: Lighthouse mostra o app como instalável; instalar no celular e abrir sem internet.

9. **Documentação** (entregue, aguardando conferência):
    - `README.md`: o que mudou, link do site, `npm install` e `npm run dev`, como o deploy acontece.
    - `docs/como-o-app-funciona.md`: reescrever o mapa de arquivos e o "caminho de um clique" para React (componente → hook → `firebase.js` → armário → observação → React redesenha).
    - `docs/firebase.md`: cache offline (se ligado) e a URL nova do localhost na restrição da chave.
    - Mesmo critério de escrita do MVP: frases curtas, analogias, código curto → o que faz → analogia.

10. **Publicar e testar** no site publicado e no app instalado:
    - Publicar, nesta ordem: o dev muda, em Settings → Pages, a fonte de "Deploy from a branch" para **"GitHub Actions"** (o site atual continua no ar); depois leva a `refactoring/v2` para a `master` e faz o push. Se a v2 chegar à `master` antes da troca, o Pages publica o código sem build e o site sai do ar.
    - Conferir: o Action fica verde, o site abre na mesma URL e o login funciona no endereço publicado.
    - O teste do app instalado no celular, do passo 8, também acontece aqui, porque depende do site publicado.
    - tudo da lista do MVP (login/logout, adicionar pela lista, editar/excluir, Fazer uma e −/+, sincronização entre duas abas, filtros e busca, tema escuro, 375 px);
    - desfazer (inclusive dois cliques seguidos);
    - exportar, apagar um sabor, importar e ver o sabor voltar; importar arquivo inválido;
    - instalar como app, abrir offline, voltar online e ver as mudanças sincronizarem.

## Roadmap
- Lembrete de "acabando" (notificação) quando o estoque de um sabor chegar ao limite.
- Fotos das cápsulas no cartão.
