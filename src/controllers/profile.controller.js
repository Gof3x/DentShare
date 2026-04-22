const {
  getUserById,
  publicUser,
  listAnuncios,
  listAlugueis,
  listAvaliacoes,
  updateUser,
} = require("../services/localStore");
const { atualizarAlugueisAtrasados } = require("../utils/rentalStatus");

const getProfilePublico = async (req, res) => {
  try {
    const { userId } = req.params;

    await atualizarAlugueisAtrasados();

    const user = publicUser(getUserById(userId));
    if (!user) {
      return res.status(404).json({ message: "Usuario nao encontrado." });
    }

    const anuncios = listAnuncios().filter((item) => item.criadoPor?._id === userId).sort((a, b) => new Date(b.createdAt || b.dataCriacao) - new Date(a.createdAt || a.dataCriacao));
    const alugueis = listAlugueis();
    const avaliacoes = listAvaliacoes();

    const alugueisComoLocatario = alugueis.filter((item) => item.locatario?._id === userId).sort((a, b) => new Date(b.createdAt || b.dataInicio) - new Date(a.createdAt || a.dataInicio));
    const alugueisComoLocador = alugueis.filter((item) => item.locador?._id === userId).sort((a, b) => new Date(b.createdAt || b.dataInicio) - new Date(a.createdAt || a.dataInicio));
    const avaliacoesRecebidas = avaliacoes.filter((item) => item.avaliado?._id === userId).sort((a, b) => new Date(b.createdAt || b.data) - new Date(a.createdAt || a.data));
    const avaliacoesFeitas = avaliacoes.filter((item) => item.avaliador?._id === userId).sort((a, b) => new Date(b.createdAt || b.data) - new Date(a.createdAt || a.data));

    return res.status(200).json({
      usuario: user,
      mediaAvaliacoes: user.mediaAvaliacoes,
      anunciosCriados: anuncios,
      alugueisComoLocatario,
      alugueisComoLocador,
      avaliacoesRecebidas,
      avaliacoesFeitas,
      historicoTransacoes: user.historicoTransacoes,
    });
  } catch (error) {
    return res.status(500).json({ message: "Erro ao buscar perfil.", error: error.message });
  }
};

const updateProfile = async (req, res) => {
  try {
    const { userId } = req.params;

    if (String(req.user._id) !== String(userId)) {
      return res.status(403).json({ message: "Sem permissao para atualizar este perfil." });
    }

    const camposPermitidos = ["nomeCompleto", "cursoSemestre", "telefoneWhatsapp", "fotoPerfilUrl"];
    const payload = {};

    camposPermitidos.forEach((campo) => {
      if (req.body[campo] !== undefined) {
        payload[campo] = req.body[campo];
      }
    });

    const userAtualizado = updateUser(userId, payload);

    if (!userAtualizado) {
      return res.status(404).json({ message: "Usuario nao encontrado." });
    }

    return res.status(200).json({ message: "Perfil atualizado com sucesso.", user: publicUser(userAtualizado) });
  } catch (error) {
    return res.status(500).json({ message: "Erro ao atualizar perfil.", error: error.message });
  }
};

module.exports = {
  getProfilePublico,
  updateProfile,
};
