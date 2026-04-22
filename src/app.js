const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/auth.routes");
const profileRoutes = require("./routes/profile.routes");
const anuncioRoutes = require("./routes/anuncio.routes");
const chatRoutes = require("./routes/chat.routes");
const aluguelRoutes = require("./routes/aluguel.routes");
const notificacaoRoutes = require("./routes/notificacao.routes");
const avaliacaoRoutes = require("./routes/avaliacao.routes");

const app = express();

app.use(
  cors({
    origin: process.env.CLIENT_URL || "*",
  })
);
app.use(express.json());

app.get("/health", (req, res) => {
  return res.status(200).json({ status: "ok", service: "DentShare API" });
});

app.use("/auth", authRoutes);
app.use("/profile", profileRoutes);
app.use("/anuncios", anuncioRoutes);
app.use("/chat", chatRoutes);
app.use("/alugueis", aluguelRoutes);
app.use("/notificacoes", notificacaoRoutes);
app.use("/avaliacoes", avaliacaoRoutes);

app.use((req, res) => {
  return res.status(404).json({ message: "Rota nao encontrada." });
});

module.exports = app;
