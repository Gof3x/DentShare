const express = require("express");

const authMiddleware = require("../middlewares/auth");
const {
  criarAvaliacao,
  avaliacoesPorUsuario,
  minhasAvaliacoesFeitas,
} = require("../controllers/avaliacao.controller");

const router = express.Router();

router.post("/", authMiddleware, criarAvaliacao);
router.get("/usuario/:userId", avaliacoesPorUsuario);
router.get("/minhas", authMiddleware, minhasAvaliacoesFeitas);

module.exports = router;
