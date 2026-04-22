const { getDueSoonRentals, markOverdueRentals, createNotification } = require("../services/localStore");

const atualizarAlugueisAtrasados = async () => {
  markOverdueRentals();
};

const notificarPrazosVencendo = async () => {
  const alugueisVencendo = getDueSoonRentals();
  alugueisVencendo.forEach((aluguel) => {
    createNotification({
      usuarioDestinatario: aluguel.locatario,
      tipo: "prazo_vencendo",
      mensagem: `O aluguel do instrumento vence em ate 2 dias.`,
      rotaRelacionada: `/alugueis/${aluguel._id}`,
      dedupeKey: `prazo_vencendo:${aluguel._id}`,
    });
  });
};

module.exports = {
  atualizarAlugueisAtrasados,
  notificarPrazosVencendo,
};
