const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    nomeCompleto: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    senha: {
      type: String,
      required: true,
      minlength: 6,
    },
    cursoSemestre: {
      type: String,
      default: null,
      trim: true,
    },
    telefoneWhatsapp: {
      type: String,
      required: true,
      trim: true,
    },
    fotoPerfilUrl: {
      type: String,
      default: null,
      trim: true,
    },
    dataCadastro: {
      type: Date,
      default: Date.now,
    },
    mediaAvaliacoes: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    historicoTransacoes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Aluguel",
      },
    ],
  },
  {
    timestamps: true,
  }
);

userSchema.statics.recalcularMediaAvaliacoes = async function (userId) {
  const Avaliacao = mongoose.model("Avaliacao");

  const result = await Avaliacao.aggregate([
    {
      $match: {
        avaliado: new mongoose.Types.ObjectId(userId),
      },
    },
    {
      $group: {
        _id: "$avaliado",
        media: { $avg: "$nota" },
      },
    },
  ]);

  const media = result.length ? Number(result[0].media.toFixed(2)) : 0;
  await this.findByIdAndUpdate(userId, { mediaAvaliacoes: media });
};

module.exports = mongoose.model("User", userSchema);
