const { listNotificacoes, markNotificationRead, markAllNotificationsRead } = require("../services/localStore");

const listarNotificacoes = async (req, res) => {
  try {
    const todas = listNotificacoes().filter((item) => item.usuarioDestinatario === req.user._id).sort((a, b) => new Date(b.createdAt || b.dataCriacao) - new Date(a.createdAt || a.dataCriacao));
    const naoLidas = todas.filter((item) => !item.lida);
    const ultimas = todas.slice(0, 50);

    return res.status(200).json({ naoLidas, ultimas });
  } catch (error) {
    return res.status(500).json({ message: "Erro ao listar notificacoes.", error: error.message });
  }
};

const marcarNotificacaoLida = async (req, res) => {
  try {
    const { id } = req.params;

    const notificacao = markNotificationRead(id, req.user._id);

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
    markAllNotificationsRead(req.user._id);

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
