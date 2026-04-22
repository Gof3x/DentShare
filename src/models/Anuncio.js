const mongoose = require("mongoose");

const anuncioSchema = new mongoose.Schema(
  {
    criadoPor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    nomeInstrumento: {
      type: String,
      required: true,
      trim: true,
      index: true,
    },
    descricao: {
      type: String,
      required: true,
      trim: true,
    },
    tipo: {
      type: String,
      enum: ["aluguel", "venda"],
      required: true,
    },
    valor: {
      type: Number,
      required: true,
      min: 0,
    },
    disponivel: {
      type: Boolean,
      default: true,
    },
    dataCriacao: {
      type: Date,
      default: Date.now,
    },
    imagens: [
      {
        type: String,
        trim: true,
      },
    ],
  },
  {
    timestamps: true,
  }
);

anuncioSchema.index({ nomeInstrumento: "text", descricao: "text" });

module.exports = mongoose.model("Anuncio", anuncioSchema);
