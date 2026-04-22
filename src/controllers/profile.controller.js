const User = require("../models/User");
const Anuncio = require("../models/Anuncio");
const Aluguel = require("../models/Aluguel");
const Avaliacao = require("../models/Avaliacao");
const { atualizarAlugueisAtrasados } = require("../utils/rentalStatus");

const getProfilePublico = async (req, res) => {
  try {
    const { userId } = req.params;

    await atualizarAlugueisAtrasados();

    const user = await User.findById(userId).select("-senha");
    if (!user) {
      return res.status(404).json({ message: "Usuario nao encontrado." });
    }

    const [anuncios, alugueisComoLocatario, alugueisComoLocador, avaliacoesRecebidas, avaliacoesFeitas] =
      await Promise.all([
        Anuncio.find({ criadoPor: userId }).sort({ createdAt: -1 }),
        Aluguel.find({ locatario: userId })
          .populate("anuncio", "nomeInstrumento")
          .populate("locador", "nomeCompleto fotoPerfilUrl")
          .sort({ createdAt: -1 }),
        Aluguel.find({ locador: userId })
          .populate("anuncio", "nomeInstrumento")
          .populate("locatario", "nomeCompleto fotoPerfilUrl")
          .sort({ createdAt: -1 }),
        Avaliacao.find({ avaliado: userId })
          .populate("avaliador", "nomeCompleto fotoPerfilUrl")
          .populate("aluguel", "status dataInicio dataFimPrevista dataDevolucaoReal")
          .sort({ createdAt: -1 }),
        Avaliacao.find({ avaliador: userId })
          .populate("avaliado", "nomeCompleto fotoPerfilUrl")
          .populate("aluguel", "status dataInicio dataFimPrevista dataDevolucaoReal")
          .sort({ createdAt: -1 }),
      ]);

    return res.status(200).json({
      usuario: user,
      mediaAvaliacoes: user.mediaAvaliacoes,
      anunciosCriados: anuncios,
      alugueisComoLocatario,
      alugueisComoLocador,
      avaliacoesRecebidas,
      avaliacoesFeitas,
      historicoTransacoes: user.historicoTransacoes,
    });
  } catch (error) {
    return res.status(500).json({ message: "Erro ao buscar perfil.", error: error.message });
  }
};

const updateProfile = async (req, res) => {
  try {
    const { userId } = req.params;

    if (String(req.user._id) !== String(userId)) {
      return res.status(403).json({ message: "Sem permissao para atualizar este perfil." });
    }

    const camposPermitidos = ["nomeCompleto", "cursoSemestre", "telefoneWhatsapp", "fotoPerfilUrl"];
    const payload = {};

    camposPermitidos.forEach((campo) => {
      if (req.body[campo] !== undefined) {
        payload[campo] = req.body[campo];
      }
    });

    const userAtualizado = await User.findByIdAndUpdate(userId, payload, {
      new: true,
      runValidators: true,
    }).select("-senha");

    if (!userAtualizado) {
      return res.status(404).json({ message: "Usuario nao encontrado." });
    }

    return res.status(200).json({ message: "Perfil atualizado com sucesso.", user: userAtualizado });
  } catch (error) {
    return res.status(500).json({ message: "Erro ao atualizar perfil.", error: error.message });
  }
};

module.exports = {
  getProfilePublico,
  updateProfile,
};
