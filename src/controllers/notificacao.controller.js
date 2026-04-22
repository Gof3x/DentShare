const Notificacao = require("../models/Notificacao");

const listarNotificacoes = async (req, res) => {
  try {
    const [naoLidas, ultimas] = await Promise.all([
      Notificacao.find({ usuarioDestinatario: req.user._id, lida: false }).sort({ createdAt: -1 }),
      Notificacao.find({ usuarioDestinatario: req.user._id }).sort({ createdAt: -1 }).limit(50),
    ]);

    return res.status(200).json({ naoLidas, ultimas });
  } catch (error) {
    return res.status(500).json({ message: "Erro ao listar notificacoes.", error: error.message });
  }
};

const marcarNotificacaoLida = async (req, res) => {
  try {
    const { id } = req.params;

    const notificacao = await Notificacao.findOneAndUpdate(
      { _id: id, usuarioDestinatario: req.user._id },
      { lida: true },
      { new: true }
    );

    if (!notificacao) {
      return res.status(404).json({ message: "Notificacao nao encontrada." });
    }

    return res.status(200).json({ message: "Notificacao marcada como lida.", notificacao });
  } catch (error) {
    return res.status(500).json({ message: "Erro ao atualizar notificacao.", error: error.message });
  }
};

const marcarTodasComoLidas = async (req, res) => {
  try {
    await Notificacao.updateMany(
      { usuarioDestinatario: req.user._id, lida: false },
      { $set: { lida: true } }
    );

    return res.status(200).json({ message: "Todas as notificacoes foram marcadas como lidas." });
  } catch (error) {
    return res.status(500).json({ message: "Erro ao marcar todas as notificacoes.", error: error.message });
  }
};

module.exports = {
  listarNotificacoes,
  marcarNotificacaoLida,
  marcarTodasComoLidas,
};
