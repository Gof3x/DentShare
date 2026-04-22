const express = require("express");

const authMiddleware = require("../middlewares/auth");
const {
  listarNotificacoes,
  marcarNotificacaoLida,
  marcarTodasComoLidas,
} = require("../controllers/notificacao.controller");

const router = express.Router();

router.get("/", authMiddleware, listarNotificacoes);
router.put("/:id/marcar-lida", authMiddleware, marcarNotificacaoLida);
router.put("/marcar-todas-lidas", authMiddleware, marcarTodasComoLidas);

module.exports = router;
