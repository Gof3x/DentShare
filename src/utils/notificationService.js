const Notificacao = require("../models/Notificacao");

const createNotification = async ({
  usuarioDestinatario,
  tipo,
  mensagem,
  rotaRelacionada = null,
  io = null,
}) => {
  const notification = await Notificacao.create({
    usuarioDestinatario,
    tipo,
    mensagem,
    rotaRelacionada,
  });

  if (io) {
    io.to(`user:${String(usuarioDestinatario)}`).emit("notificacao:nova", notification);
  }

  return notification;
};

module.exports = {
  createNotification,
};
