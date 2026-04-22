const {
  createAnuncio,
  listAnuncios,
  getAnuncioById,
  updateAnuncio,
  deleteAnuncio,
  publicAnuncio,
  getUserById,
} = require("../services/localStore");

const criarAnuncio = async (req, res) => {
  try {
    const { nomeInstrumento, descricao, tipo, valor, imagens } = req.body;

    if (!nomeInstrumento || !descricao || !tipo || valor === undefined) {
      return res.status(400).json({
        message: "nomeInstrumento, descricao, tipo e valor sao obrigatorios.",
      });
    }

    const anuncio = createAnuncio({
      criadoPor: req.user._id,
      nomeInstrumento,
      descricao,
      tipo,
      valor,
      imagens: Array.isArray(imagens) ? imagens : [],
    });

    return res.status(201).json({ message: "Anuncio criado com sucesso.", anuncio: publicAnuncio(anuncio) });
  } catch (error) {
    return res.status(500).json({ message: "Erro ao criar anuncio.", error: error.message });
  }
};

const listarAnuncios = async (req, res) => {
  try {
    const anuncios = listAnuncios().sort((a, b) => new Date(b.createdAt || b.dataCriacao) - new Date(a.createdAt || a.dataCriacao));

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

    const anuncios = listAnuncios()
      .filter((item) => item.nomeInstrumento.toLowerCase().includes(termo.toLowerCase()))
      .sort((a, b) => new Date(b.createdAt || b.dataCriacao) - new Date(a.createdAt || a.dataCriacao));

    return res.status(200).json(anuncios);
  } catch (error) {
    return res.status(500).json({ message: "Erro na busca de anuncios.", error: error.message });
  }
};

const meusAnuncios = async (req, res) => {
  try {
    const anuncios = listAnuncios().filter((item) => item.criadoPor?._id === req.user._id || item.criadoPor === req.user._id);
    return res.status(200).json(anuncios);
  } catch (error) {
    return res.status(500).json({ message: "Erro ao listar seus anuncios.", error: error.message });
  }
};

const editarAnuncio = async (req, res) => {
  try {
    const { id } = req.params;

    const anuncio = getAnuncioById(id);
    if (!anuncio) {
      return res.status(404).json({ message: "Anuncio nao encontrado." });
    }

    const ownerId = anuncio.criadoPor?._id || anuncio.criadoPor;
    if (String(ownerId) !== String(req.user._id)) {
      return res.status(403).json({ message: "Sem permissao para editar este anuncio." });
    }

    const camposPermitidos = ["nomeInstrumento", "descricao", "tipo", "valor", "disponivel", "imagens"];
    camposPermitidos.forEach((campo) => {
      if (req.body[campo] !== undefined) {
        anuncio[campo] = req.body[campo];
      }
    });

    const atualizado = updateAnuncio(id, Object.fromEntries(camposPermitidos.filter((campo) => req.body[campo] !== undefined).map((campo) => [campo, req.body[campo]])));

    return res.status(200).json({ message: "Anuncio atualizado com sucesso.", anuncio: publicAnuncio(atualizado) });
  } catch (error) {
    return res.status(500).json({ message: "Erro ao editar anuncio.", error: error.message });
  }
};

const removerAnuncio = async (req, res) => {
  try {
    const { id } = req.params;

    const anuncio = getAnuncioById(id);
    if (!anuncio) {
      return res.status(404).json({ message: "Anuncio nao encontrado." });
    }

    const ownerId = anuncio.criadoPor?._id || anuncio.criadoPor;
    if (String(ownerId) !== String(req.user._id)) {
      return res.status(403).json({ message: "Sem permissao para remover este anuncio." });
    }

    deleteAnuncio(id);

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
