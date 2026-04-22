const Aluguel = require("../models/Aluguel");

const atualizarAlugueisAtrasados = async () => {
  const agora = new Date();

  await Aluguel.updateMany(
    {
      status: "ativo",
      dataFimPrevista: { $lt: agora },
    },
    {
      $set: { status: "atrasado" },
    }
  );
};

module.exports = {
  atualizarAlugueisAtrasados,
};
