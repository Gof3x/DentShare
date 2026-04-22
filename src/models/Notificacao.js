const mongoose = require("mongoose");

const notificacaoSchema = new mongoose.Schema(
  {
    usuarioDestinatario: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    tipo: {
      type: String,
      enum: [
        "prazo_vencendo",
        "aluguel_criado",
        "devolucao_registrada",
        "nova_avaliacao",
        "mensagem_nova",
      ],
      required: true,
    },
    mensagem: {
      type: String,
      required: true,
      trim: true,
    },
    lida: {
      type: Boolean,
      default: false,
    },
    dataCriacao: {
      type: Date,
      default: Date.now,
    },
    rotaRelacionada: {
      type: String,
      default: null,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Notificacao", notificacaoSchema);
