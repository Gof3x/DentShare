const express = require("express");
const cors = require("cors");
const path = require("path");
const {
  listUsers,
  listAnuncios,
  listConversas,
  listAlugueis,
  listNotificacoes,
  listAvaliacoes,
} = require("./services/localStore");

const authRoutes = require("./routes/auth.routes");
const profileRoutes = require("./routes/profile.routes");
const anuncioRoutes = require("./routes/anuncio.routes");
const chatRoutes = require("./routes/chat.routes");
const aluguelRoutes = require("./routes/aluguel.routes");
const notificacaoRoutes = require("./routes/notificacao.routes");
const avaliacaoRoutes = require("./routes/avaliacao.routes");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "..", "public")));

app.get("/health", (req, res) => {
  return res.status(200).json({ status: "ok", service: "DentShare API" });
});

app.get("/demo", (req, res) => {
  return res.status(200).json({
    defaultPassword: "123456",
    users: listUsers(),
    anuncios: listAnuncios(),
    conversas: listConversas(),
    alugueis: listAlugueis(),
    notificacoes: listNotificacoes(),
    avaliacoes: listAvaliacoes(),
  });
});

app.get("/", (req, res) => {
  return res.sendFile(path.join(__dirname, "..", "public", "index.html"));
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
