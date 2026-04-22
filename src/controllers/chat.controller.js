const {
  getUserById,
  publicUser,
  getOrCreateConversa,
  publicConversa,
  listConversas,
  listMensagens,
  getConversaById,
  createMensagem,
  updateMensagensLidas,
  getAnuncioById,
  publicAnuncio,
  publicMensagem,
  createNotification,
} = require("../services/localStore");

const iniciarConversa = async (req, res) => {
  try {
    const { outroUsuarioId, anuncioId = null } = req.body;

    if (!outroUsuarioId) {
      return res.status(400).json({ message: "outroUsuarioId e obrigatorio." });
    }

    if (String(outroUsuarioId) === String(req.user._id)) {
      return res.status(400).json({ message: "Nao e possivel iniciar conversa consigo mesmo." });
    }

    const outroUsuario = getUserById(outroUsuarioId);
    if (!outroUsuario) {
      return res.status(404).json({ message: "Usuario de destino nao encontrado." });
    }

    const conversa = getOrCreateConversa({
      participantes: [String(req.user._id), String(outroUsuarioId)],
      anuncioId,
    });

    return res.status(201).json({ message: "Conversa pronta para uso.", conversa: publicConversa(conversa) });
  } catch (error) {
    return res.status(500).json({ message: "Erro ao iniciar conversa.", error: error.message });
  }
};

const minhasConversas = async (req, res) => {
  try {
    const conversas = listConversas()
      .filter((item) => (item.participantes || []).includes(req.user._id))
      .sort((a, b) => new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt))
      .map(publicConversa);

    return res.status(200).json(conversas);
  } catch (error) {
    return res.status(500).json({ message: "Erro ao listar conversas.", error: error.message });
  }
};

const mensagensDaConversa = async (req, res) => {
  try {
    const { conversaId } = req.params;

    const conversa = getConversaById(conversaId);
    if (!conversa) {
      return res.status(404).json({ message: "Conversa nao encontrada." });
    }

    if (!(conversa.participantes || []).includes(req.user._id)) {
      return res.status(403).json({ message: "Sem permissao para acessar esta conversa." });
    }

    const mensagens = listMensagens(conversaId);

    return res.status(200).json(mensagens);
  } catch (error) {
    return res.status(500).json({ message: "Erro ao buscar mensagens.", error: error.message });
  }
};

const enviarMensagem = async (req, res) => {
  try {
    const { conversaId, conteudo } = req.body;

    if (!conversaId || !conteudo) {
      return res.status(400).json({ message: "conversaId e conteudo sao obrigatorios." });
    }

    const conversa = getConversaById(conversaId);
    if (!conversa) {
      return res.status(404).json({ message: "Conversa nao encontrada." });
    }

    if (!(conversa.participantes || []).includes(req.user._id)) {
      return res.status(403).json({ message: "Sem permissao para enviar mensagem nesta conversa." });
    }

    const mensagem = createMensagem({ conversaId, remetente: req.user._id, conteudo });

    const destinatario = (conversa.participantes || []).find((p) => p !== req.user._id);
    const io = req.app.get("io");

    await createNotification({
      usuarioDestinatario: destinatario,
      tipo: "mensagem_nova",
      mensagem: `${req.user.nomeCompleto} enviou uma nova mensagem.`,
      rotaRelacionada: `/conversa/${conversaId}`,
      io,
    });

    return res.status(201).json({ message: "Mensagem enviada.", mensagem: publicMensagem(mensagem) });
  } catch (error) {
    return res.status(500).json({ message: "Erro ao enviar mensagem.", error: error.message });
  }
};

const marcarMensagensComoLidas = async (req, res) => {
  try {
    const { conversaId } = req.params;

    const conversa = getConversaById(conversaId);
    if (!conversa) {
      return res.status(404).json({ message: "Conversa nao encontrada." });
    }

    if (!(conversa.participantes || []).includes(req.user._id)) {
      return res.status(403).json({ message: "Sem permissao para esta conversa." });
    }

    updateMensagensLidas(conversaId, req.user._id);

    return res.status(200).json({ message: "Mensagens marcadas como lidas." });
  } catch (error) {
    return res.status(500).json({ message: "Erro ao marcar mensagens.", error: error.message });
  }
};

module.exports = {
  iniciarConversa,
  minhasConversas,
  mensagensDaConversa,
  enviarMensagem,
  marcarMensagensComoLidas,
};
