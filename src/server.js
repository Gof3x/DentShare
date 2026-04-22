require("dotenv").config();

const http = require("http");
const { Server } = require("socket.io");

const app = require("./app");
const connectDB = require("./config/db");
const registerSocketHandlers = require("./utils/socket");
const startDueDateCron = require("./jobs/rentalDeadlineCron");

const PORT = process.env.PORT || 3000;

const bootstrap = async () => {
  await connectDB();

  const server = http.createServer(app);
  const io = new Server(server, {
    cors: {
      origin: process.env.CLIENT_URL || "*",
    },
  });

  registerSocketHandlers(io);
  app.set("io", io);

  startDueDateCron();

  server.listen(PORT, () => {
    console.log(`Servidor DentShare rodando na porta ${PORT}.`);
  });
};

bootstrap();
