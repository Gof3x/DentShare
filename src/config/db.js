const { initStore } = require("../services/localStore");

const connectDB = async () => {
  initStore();
  console.log("Banco local carregado com sucesso.");
};

module.exports = connectDB;
