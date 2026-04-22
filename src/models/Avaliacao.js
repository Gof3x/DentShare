const mongoose = require("mongoose");

const avaliacaoSchema = new mongoose.Schema(
  {
    avaliador: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    avaliado: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    aluguel: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Aluguel",
      required: true,
    },
    nota: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    comentario: {
      type: String,
      default: "",
      trim: true,
    },
    criterios: {
      cuidouBemInstrumento: {
        type: Boolean,
        default: null,
      },
      entregouNoPrazo: {
        type: Boolean,
        default: null,
      },
      comunicacaoTranquila: {
        type: Boolean,
        default: null,
      },
    },
    data: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

avaliacaoSchema.index({ avaliador: 1, aluguel: 1 }, { unique: true });

avaliacaoSchema.post("save", async function () {
  const User = mongoose.model("User");
  await User.recalcularMediaAvaliacoes(this.avaliado);
});

module.exports = mongoose.model("Avaliacao", avaliacaoSchema);
