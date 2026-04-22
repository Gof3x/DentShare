const Anuncio = require("../models/Anuncio");

const criarAnuncio = async (req, res) => {
  try {
    const { nomeInstrumento, descricao, tipo, valor, imagens } = req.body;

    if (!nomeInstrumento || !descricao || !tipo || valor === undefined) {
      return res.status(400).json({
        message: "nomeInstrumento, descricao, tipo e valor sao obrigatorios.",
      });
    }

    const anuncio = await Anuncio.create({
      criadoPor: req.user._id,
      nomeInstrumento,
      descricao,
      tipo,
      valor,
      imagens: Array.isArray(imagens) ? imagens : [],
    });

    return res.status(201).json({ message: "Anuncio criado com sucesso.", anuncio });
  } catch (error) {
    return res.status(500).json({ message: "Erro ao criar anuncio.", error: error.message });
  }
};

const listarAnuncios = async (req, res) => {
  try {
    const anuncios = await Anuncio.find()
      .populate("criadoPor", "nomeCompleto fotoPerfilUrl mediaAvaliacoes")
      .sort({ createdAt: -1 });

    return res.status(200).json(anuncios);
  } catch (error) {
    return res.status(500).json({ message: "Erro ao listar anuncios.", error: error.message });
  }
};

const buscarAnuncios = async (req, res) => {
  try {
    const termo = (req.query.q || "").trim();

    if (!termo) {
      return res.status(400).json({ message: "Informe o parametro q para busca." });
    }

    const regex = new RegExp(termo, "i");
    const anuncios = await Anuncio.find({ nomeInstrumento: regex })
      .populate("criadoPor", "nomeCompleto fotoPerfilUrl mediaAvaliacoes")
      .sort({ createdAt: -1 });

    return res.status(200).json(anuncios);
  } catch (error) {
    return res.status(500).json({ message: "Erro na busca de anuncios.", error: error.message });
  }
};

const meusAnuncios = async (req, res) => {
  try {
    const anuncios = await Anuncio.find({ criadoPor: req.user._id }).sort({ createdAt: -1 });
    return res.status(200).json(anuncios);
  } catch (error) {
    return res.status(500).json({ message: "Erro ao listar seus anuncios.", error: error.message });
  }
};

const editarAnuncio = async (req, res) => {
  try {
    const { id } = req.params;

    const anuncio = await Anuncio.findById(id);
    if (!anuncio) {
      return res.status(404).json({ message: "Anuncio nao encontrado." });
    }

    if (String(anuncio.criadoPor) !== String(req.user._id)) {
      return res.status(403).json({ message: "Sem permissao para editar este anuncio." });
    }

    const camposPermitidos = ["nomeInstrumento", "descricao", "tipo", "valor", "disponivel", "imagens"];
    camposPermitidos.forEach((campo) => {
      if (req.body[campo] !== undefined) {
        anuncio[campo] = req.body[campo];
      }
    });

    await anuncio.save();

    return res.status(200).json({ message: "Anuncio atualizado com sucesso.", anuncio });
  } catch (error) {
    return res.status(500).json({ message: "Erro ao editar anuncio.", error: error.message });
  }
};

const removerAnuncio = async (req, res) => {
  try {
    const { id } = req.params;

    const anuncio = await Anuncio.findById(id);
    if (!anuncio) {
      return res.status(404).json({ message: "Anuncio nao encontrado." });
    }

    if (String(anuncio.criadoPor) !== String(req.user._id)) {
      return res.status(403).json({ message: "Sem permissao para remover este anuncio." });
    }

    await anuncio.deleteOne();

    return res.status(200).json({ message: "Anuncio removido com sucesso." });
  } catch (error) {
    return res.status(500).json({ message: "Erro ao remover anuncio.", error: error.message });
  }
};

module.exports = {
  criarAnuncio,
  listarAnuncios,
  buscarAnuncios,
  meusAnuncios,
  editarAnuncio,
  removerAnuncio,
};
