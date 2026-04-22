const mongoose = require("mongoose");

const mensagemSchema = new mongoose.Schema(
  {
    conversa: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Conversa",
      required: true,
      index: true,
    },
    remetente: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    conteudo: {
      type: String,
      required: true,
      trim: true,
    },
    dataEnvio: {
      type: Date,
      default: Date.now,
    },
    lida: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Mensagem", mensagemSchema);
