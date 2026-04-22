const mongoose = require("mongoose");

const aluguelSchema = new mongoose.Schema(
  {
    anuncio: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Anuncio",
      required: true,
    },
    locatario: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    locador: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    dataInicio: {
      type: Date,
      required: true,
      default: Date.now,
    },
    dataFimPrevista: {
      type: Date,
      required: true,
    },
    dataDevolucaoReal: {
      type: Date,
      default: null,
    },
    valorTotalPago: {
      type: Number,
      required: true,
      min: 0,
    },
    status: {
      type: String,
      enum: ["ativo", "finalizado", "atrasado"],
      default: "ativo",
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

aluguelSchema.virtual("diasRestantes").get(function () {
  if (this.status === "finalizado") {
    return 0;
  }

  const hoje = new Date();
  const fim = new Date(this.dataFimPrevista);
  const diffMs = fim.setHours(23, 59, 59, 999) - hoje.getTime();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
});

module.exports = mongoose.model("Aluguel", aluguelSchema);
