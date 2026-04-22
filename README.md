# DentShare

Aplicacao local para analisar o fluxo do DentShare no navegador, sem MongoDB, sem Docker e sem dependencia de infraestrutura externa.

O projeto roda com:

- API REST em Express
- persistencia local em arquivo JSON
- interface web estatica em `public/`
- seeds de demo para testar o fluxo imediatamente

## Como rodar

1. Instale as dependencias com `npm install`.
2. Inicie a aplicacao com `run-dev.cmd` no Windows.
3. Abra `http://localhost:3000` ou a porta informada no terminal.

Se quiser executar direto pelo Node, use `npm run dev`.

## O que a aplicacao mostra

- autenticacao local com cadastro e login
- lista de usuarios demo para entrar rapidamente
- anuncios, conversas, alugueis, notificacoes e avaliacoes
- perfil publico com resumo dos dados
- healthcheck em `GET /health`

## Persistencia

Os dados ficam salvos em `data/dentshare.json`.

Se o arquivo nao existir, a aplicacao cria um seed inicial com usuarios e anuncios de exemplo.

## Porta

O servidor tenta usar a porta definida em `PORT` e, se ela estiver ocupada, avanca para a proxima disponivel.

## Arquivos principais

- [src/server.js](src/server.js)
- [src/app.js](src/app.js)
- [src/services/localStore.js](src/services/localStore.js)
- [public/index.html](public/index.html)
- [public/styles.css](public/styles.css)
- [public/app.js](public/app.js)

## Observacao

O banco MongoDB, o fallback em memoria e o fluxo com Docker foram removidos nesta versao para simplificar a execucao local e deixar o projeto pronto para inspecao do fluxo completo no navegador.