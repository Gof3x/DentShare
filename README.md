# DentShare API

API RESTful para o aplicativo DentShare (estudantes de odontologia), com suporte a:

- autenticacao JWT
- anuncios de aluguel e venda
- chat entre usuarios
- fluxo de aluguel com prazo
- notificacoes e cron diario
- avaliacoes entre usuarios
- historico completo no perfil

## Como rodar

1. Copie `.env.example` para `.env` e ajuste os valores.
2. Instale dependencias:
   - `npm install`
3. Execute em desenvolvimento:
   - `npm run dev`

## Endpoints principais

### Auth
- `POST /auth/register`
- `POST /auth/login`

### Perfil
- `GET /profile/:userId`
- `PUT /profile/:userId`

### Anuncios
- `POST /anuncios`
- `GET /anuncios`
- `GET /anuncios/search?q=termo`
- `GET /anuncios/meus`
- `PUT /anuncios/:id`
- `DELETE /anuncios/:id`

### Chat
- `POST /chat/iniciar`
- `GET /chat/minhas-conversas`
- `GET /chat/conversa/:conversaId`
- `POST /chat/enviar`
- `PUT /chat/marcar-lidas/:conversaId`

### Alugueis
- `POST /alugueis/solicitar`
- `GET /alugueis/meus`
- `GET /alugueis/meus-anuncios`
- `PUT /alugueis/:id/devolver`

### Notificacoes
- `GET /notificacoes`
- `PUT /notificacoes/:id/marcar-lida`
- `PUT /notificacoes/marcar-todas-lidas`

### Avaliacoes
- `POST /avaliacoes`
- `GET /avaliacoes/usuario/:userId`
- `GET /avaliacoes/minhas`
