const jwt = require("jsonwebtoken");

const registerSocketHandlers = (io) => {
  io.use((socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) {
        return next(new Error("Token nao informado"));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = decoded.userId;
      return next();
    } catch (error) {
      return next(new Error("Token invalido"));
    }
  });

  io.on("connection", (socket) => {
    const room = `user:${String(socket.userId)}`;
    socket.join(room);

    socket.on("chat:join", (conversaId) => {
      socket.join(`conversa:${conversaId}`);
    });

    socket.on("disconnect", () => {
      socket.leave(room);
    });
  });
};

module.exports = registerSocketHandlers;
