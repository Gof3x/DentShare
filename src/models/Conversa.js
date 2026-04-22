const mongoose = require("mongoose");

const conversaSchema = new mongoose.Schema(
  {
    participantes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
      },
    ],
    anuncio: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Anuncio",
      default: null,
    },
    ultimaMensagem: {
      texto: {
        type: String,
        default: "",
      },
      data: {
        type: Date,
        default: null,
      },
    },
  },
  {
    timestamps: true,
  }
);

conversaSchema.path("participantes").validate(function (value) {
  if (!Array.isArray(value) || value.length !== 2) {
    return false;
  }

  return String(value[0]) !== String(value[1]);
}, "Uma conversa deve ter exatamente dois participantes distintos.");

module.exports = mongoose.model("Conversa", conversaSchema);
