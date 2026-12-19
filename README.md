# Minhas Cápsulas

Catálogo pessoal de cápsulas Nescafé Dolce Gusto: como preparar cada sabor (quantas barras de água, quente ou fria, em que ordem) e quantas bebidas ainda tem em estoque. Os dados ficam na sua conta Google, pelo Firebase, e aparecem iguais no celular e no computador.

**Site:** https://dancarvalhodev.github.io/gerenciador-de-capsulas/

## O que o app faz
- **Cartão por sabor** com as cápsulas na ordem de uso e as barras de água (1 a 7, a escala da tampa), para máquinas com seletor de barras.
- **Estoque:** botões − e +, e "Fazer uma" desconta 1. Selos "Acabando" e "Esgotado". Depois de cada clique, "Desfazer" fica na tela por 5 segundos.
- **Filtros e busca** por tipo, gelados, acabando e nome.
- **Adicionar da lista:** sabores prontos e os que você criou, com busca e a quantidade que chegou na caixa.
- **Backup:** exporta o catálogo num arquivo `.json` e importa de volta (a importação troca o catálogo inteiro).
- **Instalável e offline:** instale pelo navegador; sem internet, o catálogo abre e os cliques são gravados quando a conexão voltar.
- Tema claro e escuro, feito para o celular.

As barras da lista pronta são **sugestões**, não dados oficiais. Confira a tampa da cápsula e edite o cartão se for diferente.

## Versão 2
A versão 2 trocou o HTML, CSS e JS puros por **Vite + React**, com visual neo-brutalista, abas, desfazer, backup e PWA. O modo de máquina manual saiu: o app é só para máquinas com seletor de barras.

## Rodar no seu computador
Com o Node 24.12 ou mais novo instalado (o 22 também funciona, com avisos na instalação), rode na pasta do projeto:
```bash
npm install
npm run dev
```
Abra `http://localhost:5173/gerenciador-de-capsulas/`. O `npm install` só é necessário na primeira vez ou quando as dependências mudarem. Use a porta 5173: a chave do Firebase só funciona nela (veja [firebase.md](docs/firebase.md)).

O modo offline e a instalação só existem no build:
```bash
npm run build
npm run preview -- --port 5173
```

## Como o site é publicado
Cada push na `master` faz o GitHub Actions (`.github/workflows/deploy.yml`) rodar `npm ci` e `npm run build` e publicar a pasta `dist/` no GitHub Pages.

## Documentação
- [O Firebase deste app](docs/firebase.md): login, regras de segurança, onde os dados ficam e o modo offline, explicados com analogias.
- [Como o app funciona](docs/como-o-app-funciona.md): o papel de cada arquivo e o caminho de um clique até o dado salvo.
- [Plano da versão 2](.claude/plans/v2-react-pwa-brutalista.md)
