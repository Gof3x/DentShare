const express = require("express");

const authMiddleware = require("../middlewares/auth");
const {
  solicitarAluguel,
  meusAlugueis,
  alugueisDosMeusAnuncios,
  devolverAluguel,
} = require("../controllers/aluguel.controller");

const router = express.Router();

router.post("/solicitar", authMiddleware, solicitarAluguel);
router.get("/meus", authMiddleware, meusAlugueis);
router.get("/meus-anuncios", authMiddleware, alugueisDosMeusAnuncios);
router.put("/:id/devolver", authMiddleware, devolverAluguel);

module.exports = router;
