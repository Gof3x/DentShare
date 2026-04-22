const express = require("express");

const authMiddleware = require("../middlewares/auth");
const {
  criarAnuncio,
  listarAnuncios,
  buscarAnuncios,
  meusAnuncios,
  editarAnuncio,
  removerAnuncio,
} = require("../controllers/anuncio.controller");

const router = express.Router();

router.post("/", authMiddleware, criarAnuncio);
router.get("/", listarAnuncios);
router.get("/search", buscarAnuncios);
router.get("/meus", authMiddleware, meusAnuncios);
router.put("/:id", authMiddleware, editarAnuncio);
router.delete("/:id", authMiddleware, removerAnuncio);

module.exports = router;
