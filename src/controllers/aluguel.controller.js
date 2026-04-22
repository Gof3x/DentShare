const {
  getAnuncioById,
  updateAnuncio,
  getUserById,
  publicUser,
  createAluguel,
  updateAluguel,
  listAlugueis,
  publicAluguel,
  createNotification,
  updateUser,
  markOverdueRentals,
} = require("../services/localStore");
const { atualizarAlugueisAtrasados } = require("../utils/rentalStatus");

const solicitarAluguel = async (req, res) => {
  try {
    const { anuncioId, dataFimPrevista, valorTotalPago } = req.body;

    if (!anuncioId || !dataFimPrevista || valorTotalPago === undefined) {
      return res.status(400).json({
        message: "anuncioId, dataFimPrevista e valorTotalPago sao obrigatorios.",
      });
    }

    const anuncio = getAnuncioById(anuncioId);
    if (!anuncio) {
      return res.status(404).json({ message: "Anuncio nao encontrado." });
    }

    if (anuncio.tipo !== "aluguel") {
      return res.status(400).json({ message: "Este anuncio nao e do tipo aluguel." });
    }

    if (!anuncio.disponivel) {
      return res.status(400).json({ message: "Anuncio indisponivel para aluguel." });
    }

    const ownerId = anuncio.criadoPor?._id || anuncio.criadoPor;
    if (String(ownerId) === String(req.user._id)) {
      return res.status(400).json({ message: "Nao e possivel alugar seu proprio instrumento." });
    }

    const aluguel = createAluguel({
      anuncio: anuncio._id,
      locatario: req.user._id,
      locador: ownerId,
      dataInicio: new Date(),
      dataFimPrevista: new Date(dataFimPrevista),
      valorTotalPago,
      status: "ativo",
    });

    updateAnuncio(anuncio._id, { disponivel: false });

    const locatario = getUserById(req.user._id);
    const locador = getUserById(ownerId);
    if (locatario && !locatario.historicoTransacoes.includes(aluguel._id)) {
      updateUser(locatario._id, { historicoTransacoes: [...locatario.historicoTransacoes, aluguel._id] });
    }
    if (locador && !locador.historicoTransacoes.includes(aluguel._id)) {
      updateUser(locador._id, { historicoTransacoes: [...locador.historicoTransacoes, aluguel._id] });
    }

    const io = req.app.get("io");
    await createNotification({
      usuarioDestinatario: ownerId,
      tipo: "aluguel_criado",
      mensagem: `${req.user.nomeCompleto} solicitou aluguel do seu instrumento ${anuncio.nomeInstrumento}.`,
      rotaRelacionada: `/alugueis/${aluguel._id}`,
      io,
    });

    return res.status(201).json({ message: "Aluguel criado com sucesso.", aluguel: publicAluguel(aluguel) });
  } catch (error) {
    return res.status(500).json({ message: "Erro ao solicitar aluguel.", error: error.message });
  }
};

const meusAlugueis = async (req, res) => {
  try {
    await atualizarAlugueisAtrasados();

    const alugueis = listAlugueis().filter((item) => (item.locatario?._id || item.locatario) === req.user._id || item.locatario === req.user._id);

    return res.status(200).json(alugueis);
  } catch (error) {
    return res.status(500).json({ message: "Erro ao listar alugueis do locatario.", error: error.message });
  }
};

const alugueisDosMeusAnuncios = async (req, res) => {
  try {
    await atualizarAlugueisAtrasados();

    const alugueis = listAlugueis().filter((item) => (item.locador?._id || item.locador) === req.user._id || item.locador === req.user._id);

    return res.status(200).json(alugueis);
  } catch (error) {
    return res.status(500).json({ message: "Erro ao listar alugueis como locador.", error: error.message });
  }
};

const devolverAluguel = async (req, res) => {
  try {
    const { id } = req.params;

    const aluguel = listAlugueis().find((item) => item._id === id);
    if (!aluguel) {
      return res.status(404).json({ message: "Aluguel nao encontrado." });
    }

    const ehLocador = String((aluguel.locador?._id || aluguel.locador)) === String(req.user._id);
    const ehLocatario = String((aluguel.locatario?._id || aluguel.locatario)) === String(req.user._id);

    if (!ehLocador && !ehLocatario) {
      return res.status(403).json({ message: "Sem permissao para registrar devolucao." });
    }

    if (aluguel.status === "finalizado") {
      return res.status(400).json({ message: "Aluguel ja esta finalizado." });
    }

    const anuncioId = aluguel.anuncio?._id || aluguel.anuncio;
    const anuncio = getAnuncioById(anuncioId);
    updateAluguel(id, { dataDevolucaoReal: new Date().toISOString(), status: "finalizado" });
    if (anuncio) {
      updateAnuncio(anuncioId, { disponivel: true });
    }

    const io = req.app.get("io");
    await createNotification({
      usuarioDestinatario: aluguel.locatario?._id || aluguel.locatario,
      tipo: "devolucao_registrada",
      mensagem: `A devolucao do instrumento ${anuncio?.nomeInstrumento || "instrumento"} foi registrada.`,
      rotaRelacionada: `/alugueis/${aluguel._id}`,
      io,
    });

    return res.status(200).json({ message: "Devolucao registrada com sucesso.", aluguel: publicAluguel(getAluguelById(id)) });
  } catch (error) {
    return res.status(500).json({ message: "Erro ao registrar devolucao.", error: error.message });
  }
};

module.exports = {
  solicitarAluguel,
  meusAlugueis,
  alugueisDosMeusAnuncios,
  devolverAluguel,
};
