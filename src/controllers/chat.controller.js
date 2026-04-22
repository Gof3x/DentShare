const Conversa = require("../models/Conversa");
const Mensagem = require("../models/Mensagem");
const User = require("../models/User");
const { createNotification } = require("../utils/notificationService");

const iniciarConversa = async (req, res) => {
  try {
    const { outroUsuarioId, anuncioId = null } = req.body;

    if (!outroUsuarioId) {
      return res.status(400).json({ message: "outroUsuarioId e obrigatorio." });
    }

    if (String(outroUsuarioId) === String(req.user._id)) {
      return res.status(400).json({ message: "Nao e possivel iniciar conversa consigo mesmo." });
    }

    const outroUsuario = await User.findById(outroUsuarioId);
    if (!outroUsuario) {
      return res.status(404).json({ message: "Usuario de destino nao encontrado." });
    }

    const participantes = [String(req.user._id), String(outroUsuarioId)].sort();

    let conversa = await Conversa.findOne({
      participantes,
      anuncio: anuncioId,
    }).populate("participantes", "nomeCompleto fotoPerfilUrl");

    if (!conversa) {
      conversa = await Conversa.create({
        participantes,
        anuncio: anuncioId,
      });

      conversa = await Conversa.findById(conversa._id).populate("participantes", "nomeCompleto fotoPerfilUrl");
    }

    return res.status(201).json({ message: "Conversa pronta para uso.", conversa });
  } catch (error) {
    return res.status(500).json({ message: "Erro ao iniciar conversa.", error: error.message });
  }
};

const minhasConversas = async (req, res) => {
  try {
    const conversas = await Conversa.find({ participantes: req.user._id })
      .populate("participantes", "nomeCompleto fotoPerfilUrl")
      .populate("anuncio", "nomeInstrumento")
      .sort({ updatedAt: -1 });

    return res.status(200).json(conversas);
  } catch (error) {
    return res.status(500).json({ message: "Erro ao listar conversas.", error: error.message });
  }
};

const mensagensDaConversa = async (req, res) => {
  try {
    const { conversaId } = req.params;

    const conversa = await Conversa.findById(conversaId);
    if (!conversa) {
      return res.status(404).json({ message: "Conversa nao encontrada." });
    }

    if (!conversa.participantes.some((p) => String(p) === String(req.user._id))) {
      return res.status(403).json({ message: "Sem permissao para acessar esta conversa." });
    }

    const mensagens = await Mensagem.find({ conversa: conversaId })
      .populate("remetente", "nomeCompleto fotoPerfilUrl")
      .sort({ createdAt: 1 });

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

    const conversa = await Conversa.findById(conversaId);
    if (!conversa) {
      return res.status(404).json({ message: "Conversa nao encontrada." });
    }

    if (!conversa.participantes.some((p) => String(p) === String(req.user._id))) {
      return res.status(403).json({ message: "Sem permissao para enviar mensagem nesta conversa." });
    }

    const mensagem = await Mensagem.create({
      conversa: conversaId,
      remetente: req.user._id,
      conteudo,
    });

    conversa.ultimaMensagem = {
      texto: conteudo,
      data: new Date(),
    };
    await conversa.save();

    const destinatario = conversa.participantes.find((p) => String(p) !== String(req.user._id));
    const io = req.app.get("io");

    await createNotification({
      usuarioDestinatario: destinatario,
      tipo: "mensagem_nova",
      mensagem: `${req.user.nomeCompleto} enviou uma nova mensagem.`,
      rotaRelacionada: `/conversa/${conversaId}`,
      io,
    });

    if (io) {
      io.to(`conversa:${conversaId}`).emit("chat:nova-mensagem", mensagem);
      io.to(`user:${String(destinatario)}`).emit("chat:nova-mensagem", mensagem);
    }

    return res.status(201).json({ message: "Mensagem enviada.", mensagem });
  } catch (error) {
    return res.status(500).json({ message: "Erro ao enviar mensagem.", error: error.message });
  }
};

const marcarMensagensComoLidas = async (req, res) => {
  try {
    const { conversaId } = req.params;

    const conversa = await Conversa.findById(conversaId);
    if (!conversa) {
      return res.status(404).json({ message: "Conversa nao encontrada." });
    }

    if (!conversa.participantes.some((p) => String(p) === String(req.user._id))) {
      return res.status(403).json({ message: "Sem permissao para esta conversa." });
    }

    await Mensagem.updateMany(
      {
        conversa: conversaId,
        remetente: { $ne: req.user._id },
        lida: false,
      },
      {
        $set: { lida: true },
      }
    );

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
