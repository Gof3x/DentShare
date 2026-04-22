const cron = require("node-cron");

const Aluguel = require("../models/Aluguel");
const { createNotification } = require("../utils/notificationService");
const { atualizarAlugueisAtrasados } = require("../utils/rentalStatus");

const startDueDateCron = () => {
  cron.schedule("0 9 * * *", async () => {
    try {
      await atualizarAlugueisAtrasados();

      const hoje = new Date();
      const inicio = new Date(hoje);
      inicio.setHours(0, 0, 0, 0);

      const fim = new Date(hoje);
      fim.setDate(fim.getDate() + 2);
      fim.setHours(23, 59, 59, 999);

      const alugueisVencendo = await Aluguel.find({
        status: "ativo",
        dataFimPrevista: { $gte: inicio, $lte: fim },
      }).populate("anuncio", "nomeInstrumento");

      for (const aluguel of alugueisVencendo) {
        await createNotification({
          usuarioDestinatario: aluguel.locatario,
          tipo: "prazo_vencendo",
          mensagem: `O aluguel do instrumento ${aluguel.anuncio?.nomeInstrumento || "instrumento"} vence em ate 2 dias.`,
          rotaRelacionada: `/alugueis/${aluguel._id}`,
        });
      }
    } catch (error) {
      console.error("Erro no cron de prazos:", error.message);
    }
  });

  console.log("Cron de prazos de aluguel iniciado (09:00 diariamente).");
};

module.exports = startDueDateCron;
