require("dotenv").config();

const http = require("http");

const app = require("./app");
const connectDB = require("./config/db");
const startDueDateCron = require("./jobs/rentalDeadlineCron");

const PORT = process.env.PORT || 3000;

const bootstrap = async () => {
  await connectDB();

  const server = http.createServer(app);

  startDueDateCron();

  const maxTentativas = Number(process.env.PORT_RETRY_LIMIT || 5);
  let portaAtual = Number(PORT);

  const iniciarServidor = () => {
    server.listen(portaAtual, () => {
      console.log(`Servidor DentShare rodando na porta ${portaAtual}.`);
    });
  };

  server.on("error", (error) => {
    if (error.code === "EADDRINUSE" && portaAtual < Number(PORT) + maxTentativas) {
      portaAtual += 1;
      console.log(`Porta ocupada. Tentando novamente na porta ${portaAtual}...`);
      server.listen(portaAtual);
      return;
    }

    console.error("Erro ao iniciar servidor:", error.message);
    process.exit(1);
  });

  iniciarServidor();
};

bootstrap();
