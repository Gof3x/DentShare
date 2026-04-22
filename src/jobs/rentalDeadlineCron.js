const { atualizarAlugueisAtrasados, notificarPrazosVencendo } = require("../utils/rentalStatus");

const startDueDateCron = () => {
  const runCheck = async () => {
    try {
      await atualizarAlugueisAtrasados();
      await notificarPrazosVencendo();
    } catch (error) {
      console.error("Erro no monitor de prazos:", error.message);
    }
  };

  runCheck();
  setInterval(runCheck, 60 * 1000);

  console.log("Monitor de prazos de aluguel iniciado (a cada 1 minuto).");
};

module.exports = startDueDateCron;
