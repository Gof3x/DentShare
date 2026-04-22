const {
  getAluguelById,
  publicAluguel,
  createAvaliacao,
  listAvaliacoes,
  createNotification,
  getUserById,
} = require("../services/localStore");

const criarAvaliacao = async (req, res) => {
  try {
    const { aluguelId, avaliadoId, nota, comentario, criterios } = req.body;

    if (!aluguelId || !avaliadoId || nota === undefined) {
      return res.status(400).json({ message: "aluguelId, avaliadoId e nota sao obrigatorios." });
    }

    const aluguel = getAluguelById(aluguelId);
    if (!aluguel) {
      return res.status(404).json({ message: "Aluguel nao encontrado." });
    }

    if (aluguel.status !== "finalizado") {
      return res.status(400).json({ message: "Avaliacao so pode ser feita apos a devolucao." });
    }

    const usuarioLogado = String(req.user._id);
    const locador = String(aluguel.locador?._id || aluguel.locador);
    const locatario = String(aluguel.locatario?._id || aluguel.locatario);

    const participaDoAluguel = usuarioLogado === locador || usuarioLogado === locatario;
    if (!participaDoAluguel) {
      return res.status(403).json({ message: "Sem permissao para avaliar este aluguel." });
    }

    const avaliado = String(avaliadoId);
    const alvoValido =
      (usuarioLogado === locador && avaliado === locatario) ||
      (usuarioLogado === locatario && avaliado === locador);

    if (!alvoValido) {
      return res.status(400).json({ message: "O avaliado deve ser a outra parte do aluguel." });
    }

    const avaliacao = createAvaliacao({
      avaliador: req.user._id,
      avaliado: avaliadoId,
      aluguel: aluguelId,
      nota,
      comentario,
      criterios,
    });

    await createNotification({
      usuarioDestinatario: avaliadoId,
      tipo: "nova_avaliacao",
      mensagem: `${req.user.nomeCompleto} deixou uma nova avaliacao para voce.`,
      rotaRelacionada: `/avaliacoes/usuario/${avaliadoId}`,
    });

    return res.status(201).json({ message: "Avaliacao criada com sucesso.", avaliacao });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: "Voce ja avaliou este aluguel." });
    }

    return res.status(500).json({ message: "Erro ao criar avaliacao.", error: error.message });
  }
};

const avaliacoesPorUsuario = async (req, res) => {
  try {
    const { userId } = req.params;

    const avaliacoes = listAvaliacoes().filter((item) => (item.avaliado?._id || item.avaliado) === userId || item.avaliado === userId).sort((a, b) => new Date(b.createdAt || b.data) - new Date(a.createdAt || a.data));

    return res.status(200).json(avaliacoes);
  } catch (error) {
    return res.status(500).json({ message: "Erro ao listar avaliacoes do usuario.", error: error.message });
  }
};

const minhasAvaliacoesFeitas = async (req, res) => {
  try {
    const avaliacoes = listAvaliacoes().filter((item) => (item.avaliador?._id || item.avaliador) === req.user._id || item.avaliador === req.user._id).sort((a, b) => new Date(b.createdAt || b.data) - new Date(a.createdAt || a.data));

    return res.status(200).json(avaliacoes);
  } catch (error) {
    return res.status(500).json({ message: "Erro ao listar suas avaliacoes.", error: error.message });
  }
};

module.exports = {
  criarAvaliacao,
  avaliacoesPorUsuario,
  minhasAvaliacoesFeitas,
};
