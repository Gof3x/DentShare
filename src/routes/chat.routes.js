const express = require("express");

const authMiddleware = require("../middlewares/auth");
const {
  iniciarConversa,
  minhasConversas,
  mensagensDaConversa,
  enviarMensagem,
  marcarMensagensComoLidas,
} = require("../controllers/chat.controller");

const router = express.Router();

router.post("/iniciar", authMiddleware, iniciarConversa);
router.get("/minhas-conversas", authMiddleware, minhasConversas);
router.get("/conversa/:conversaId", authMiddleware, mensagensDaConversa);
router.post("/enviar", authMiddleware, enviarMensagem);
router.put("/marcar-lidas/:conversaId", authMiddleware, marcarMensagensComoLidas);

module.exports = router;
