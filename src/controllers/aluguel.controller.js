const Aluguel = require("../models/Aluguel");
const Anuncio = require("../models/Anuncio");
const User = require("../models/User");
const { createNotification } = require("../utils/notificationService");
const { atualizarAlugueisAtrasados } = require("../utils/rentalStatus");

const solicitarAluguel = async (req, res) => {
  try {
    const { anuncioId, dataFimPrevista, valorTotalPago } = req.body;

    if (!anuncioId || !dataFimPrevista || valorTotalPago === undefined) {
      return res.status(400).json({
        message: "anuncioId, dataFimPrevista e valorTotalPago sao obrigatorios.",
      });
    }

    const anuncio = await Anuncio.findById(anuncioId);
    if (!anuncio) {
      return res.status(404).json({ message: "Anuncio nao encontrado." });
    }

    if (anuncio.tipo !== "aluguel") {
      return res.status(400).json({ message: "Este anuncio nao e do tipo aluguel." });
    }

    if (!anuncio.disponivel) {
      return res.status(400).json({ message: "Anuncio indisponivel para aluguel." });
    }

    if (String(anuncio.criadoPor) === String(req.user._id)) {
      return res.status(400).json({ message: "Nao e possivel alugar seu proprio instrumento." });
    }

    const aluguel = await Aluguel.create({
      anuncio: anuncio._id,
      locatario: req.user._id,
      locador: anuncio.criadoPor,
      dataInicio: new Date(),
      dataFimPrevista: new Date(dataFimPrevista),
      valorTotalPago,
      status: "ativo",
    });

    anuncio.disponivel = false;
    await anuncio.save();

    await User.updateOne(
      { _id: req.user._id },
      { $addToSet: { historicoTransacoes: aluguel._id } }
    );
    await User.updateOne(
      { _id: anuncio.criadoPor },
      { $addToSet: { historicoTransacoes: aluguel._id } }
    );

    const io = req.app.get("io");
    await createNotification({
      usuarioDestinatario: anuncio.criadoPor,
      tipo: "aluguel_criado",
      mensagem: `${req.user.nomeCompleto} solicitou aluguel do seu instrumento ${anuncio.nomeInstrumento}.`,
      rotaRelacionada: `/alugueis/${aluguel._id}`,
      io,
    });

    return res.status(201).json({ message: "Aluguel criado com sucesso.", aluguel });
  } catch (error) {
    return res.status(500).json({ message: "Erro ao solicitar aluguel.", error: error.message });
  }
};

const meusAlugueis = async (req, res) => {
  try {
    await atualizarAlugueisAtrasados();

    const alugueis = await Aluguel.find({ locatario: req.user._id })
      .populate("anuncio", "nomeInstrumento tipo valor")
      .populate("locador", "nomeCompleto fotoPerfilUrl")
      .sort({ createdAt: -1 });

    return res.status(200).json(alugueis);
  } catch (error) {
    return res.status(500).json({ message: "Erro ao listar alugueis do locatario.", error: error.message });
  }
};

const alugueisDosMeusAnuncios = async (req, res) => {
  try {
    await atualizarAlugueisAtrasados();

    const alugueis = await Aluguel.find({ locador: req.user._id })
      .populate("anuncio", "nomeInstrumento tipo valor")
      .populate("locatario", "nomeCompleto fotoPerfilUrl")
      .sort({ createdAt: -1 });

    return res.status(200).json(alugueis);
  } catch (error) {
    return res.status(500).json({ message: "Erro ao listar alugueis como locador.", error: error.message });
  }
};

const devolverAluguel = async (req, res) => {
  try {
    const { id } = req.params;

    const aluguel = await Aluguel.findById(id).populate("anuncio", "nomeInstrumento");
    if (!aluguel) {
      return res.status(404).json({ message: "Aluguel nao encontrado." });
    }

    const ehLocador = String(aluguel.locador) === String(req.user._id);
    const ehLocatario = String(aluguel.locatario) === String(req.user._id);

    if (!ehLocador && !ehLocatario) {
      return res.status(403).json({ message: "Sem permissao para registrar devolucao." });
    }

    if (aluguel.status === "finalizado") {
      return res.status(400).json({ message: "Aluguel ja esta finalizado." });
    }

    aluguel.dataDevolucaoReal = new Date();
    aluguel.status = "finalizado";
    await aluguel.save();

    await Anuncio.findByIdAndUpdate(aluguel.anuncio._id, { disponivel: true });

    const io = req.app.get("io");
    await createNotification({
      usuarioDestinatario: aluguel.locatario,
      tipo: "devolucao_registrada",
      mensagem: `A devolucao do instrumento ${aluguel.anuncio.nomeInstrumento} foi registrada.`,
      rotaRelacionada: `/alugueis/${aluguel._id}`,
      io,
    });

    return res.status(200).json({ message: "Devolucao registrada com sucesso.", aluguel });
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
