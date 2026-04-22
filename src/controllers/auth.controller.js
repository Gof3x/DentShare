const bcrypt = require("bcryptjs");

const User = require("../models/User");
const generateToken = require("../utils/generateToken");

const register = async (req, res) => {
  try {
    const {
      nomeCompleto,
      email,
      senha,
      cursoSemestre,
      telefoneWhatsapp,
      fotoPerfilUrl,
    } = req.body;

    if (!nomeCompleto || !email || !senha || !telefoneWhatsapp) {
      return res.status(400).json({
        message: "nomeCompleto, email, senha e telefoneWhatsapp sao obrigatorios.",
      });
    }

    const existeEmail = await User.findOne({ email: email.toLowerCase() });
    if (existeEmail) {
      return res.status(409).json({ message: "E-mail ja cadastrado." });
    }

    const senhaHash = await bcrypt.hash(senha, 10);

    const user = await User.create({
      nomeCompleto,
      email: email.toLowerCase(),
      senha: senhaHash,
      cursoSemestre,
      telefoneWhatsapp,
      fotoPerfilUrl,
    });

    const token = generateToken(user._id);

    return res.status(201).json({
      message: "Usuario cadastrado com sucesso.",
      token,
      user: {
        id: user._id,
        nomeCompleto: user.nomeCompleto,
        email: user.email,
        cursoSemestre: user.cursoSemestre,
        telefoneWhatsapp: user.telefoneWhatsapp,
        fotoPerfilUrl: user.fotoPerfilUrl,
        mediaAvaliacoes: user.mediaAvaliacoes,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: "Erro ao cadastrar usuario.", error: error.message });
  }
};

const login = async (req, res) => {
  try {
    const { email, senha } = req.body;

    if (!email || !senha) {
      return res.status(400).json({ message: "email e senha sao obrigatorios." });
    }

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      return res.status(401).json({ message: "Credenciais invalidas." });
    }

    const senhaCorreta = await bcrypt.compare(senha, user.senha);
    if (!senhaCorreta) {
      return res.status(401).json({ message: "Credenciais invalidas." });
    }

    const token = generateToken(user._id);

    return res.status(200).json({
      token,
      user: {
        id: user._id,
        nomeCompleto: user.nomeCompleto,
        email: user.email,
        cursoSemestre: user.cursoSemestre,
        telefoneWhatsapp: user.telefoneWhatsapp,
        fotoPerfilUrl: user.fotoPerfilUrl,
        mediaAvaliacoes: user.mediaAvaliacoes,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: "Erro ao realizar login.", error: error.message });
  }
};

module.exports = {
  register,
  login,
};
