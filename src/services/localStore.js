const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const bcrypt = require("bcryptjs");

const dataDir = path.join(__dirname, "..", "..", "data");
const dataFile = path.join(dataDir, "dentshare.json");

let state = null;

const id = (prefix) => `${prefix}_${crypto.randomUUID()}`;

const nowIso = () => new Date().toISOString();

const normalizeEmail = (email) => String(email || "").trim().toLowerCase();

const clone = (value) => JSON.parse(JSON.stringify(value));

const ensureDir = () => {
  fs.mkdirSync(dataDir, { recursive: true });
};

const publicUser = (user) => {
  if (!user) return null;
  const { senha, ...safe } = user;
  return clone(safe);
};

const publicAnuncio = (anuncio) => {
  if (!anuncio) return null;
  return {
    ...clone(anuncio),
    criadoPor: publicUser(getUserById(anuncio.criadoPor)),
  };
};

const publicMensagem = (mensagem) => {
  if (!mensagem) return null;
  return {
    ...clone(mensagem),
    remetente: publicUser(getUserById(mensagem.remetente)),
  };
};

const publicAluguel = (aluguel) => {
  if (!aluguel) return null;
  return {
    ...clone(aluguel),
    anuncio: aluguel.anuncio ? {
      ...clone(getAnuncioById(aluguel.anuncio)),
      criadoPor: publicUser(getUserById(getAnuncioById(aluguel.anuncio)?.criadoPor)),
    } : null,
    locatario: publicUser(getUserById(aluguel.locatario)),
    locador: publicUser(getUserById(aluguel.locador)),
    diasRestantes: getDaysRemaining(aluguel),
  };
};

const publicAvaliacao = (avaliacao) => {
  if (!avaliacao) return null;
  return {
    ...clone(avaliacao),
    avaliador: publicUser(getUserById(avaliacao.avaliador)),
    avaliado: publicUser(getUserById(avaliacao.avaliado)),
    aluguel: aluguelSummary(getAluguelById(avaliacao.aluguel)),
  };
};

const aluguelSummary = (aluguel) => {
  if (!aluguel) return null;
  const anuncio = getAnuncioById(aluguel.anuncio);
  return {
    _id: aluguel._id,
    status: aluguel.status,
    dataInicio: aluguel.dataInicio,
    dataFimPrevista: aluguel.dataFimPrevista,
    dataDevolucaoReal: aluguel.dataDevolucaoReal,
    anuncio: anuncio ? { _id: anuncio._id, nomeInstrumento: anuncio.nomeInstrumento } : null,
  };
};

const publicConversa = (conversa) => {
  if (!conversa) return null;
  return {
    ...clone(conversa),
    participantes: (conversa.participantes || []).map((participantId) => publicUser(getUserById(participantId))).filter(Boolean),
    anuncio: conversa.anuncio ? publicAnuncio(getAnuncioById(conversa.anuncio)) : null,
    ultimaMensagem: conversa.ultimaMensagem ? publicMensagem(getMensagemById(conversa.ultimaMensagem.mensagemId || conversa.ultimaMensagem._id || null) || { texto: conversa.ultimaMensagem.texto, data: conversa.ultimaMensagem.data }) : null,
  };
};

const publicNotification = (notification) => notification ? clone(notification) : null;

const getState = () => {
  if (!state) initStore();
  return state;
};

const saveStore = () => {
  ensureDir();
  fs.writeFileSync(dataFile, JSON.stringify(state, null, 2), "utf8");
};

const baseState = () => ({
  users: [],
  anuncios: [],
  conversas: [],
  mensagens: [],
  alugueis: [],
  notificacoes: [],
  avaliacoes: [],
});

const seedState = () => {
  const senhaHash = bcrypt.hashSync("123456", 10);
  const agora = new Date();
  const duasHoras = 2 * 60 * 60 * 1000;
  const doisDias = 2 * 24 * 60 * 60 * 1000;
  const seteDias = 7 * 24 * 60 * 60 * 1000;

  const ana = {
    _id: id("user"),
    nomeCompleto: "Ana Clara Santos",
    email: "ana@dentshare.local",
    senha: senhaHash,
    cursoSemestre: "Odontologia - 6o semestre",
    telefoneWhatsapp: "+55 11 99999-1001",
    fotoPerfilUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80",
    dataCadastro: nowIso(),
    mediaAvaliacoes: 5,
    historicoTransacoes: [],
  };

  const bruno = {
    _id: id("user"),
    nomeCompleto: "Bruno Lima",
    email: "bruno@dentshare.local",
    senha: senhaHash,
    cursoSemestre: "Odontologia - 8o semestre",
    telefoneWhatsapp: "+55 11 99999-1002",
    fotoPerfilUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80",
    dataCadastro: nowIso(),
    mediaAvaliacoes: 4,
    historicoTransacoes: [],
  };

  const anuncio1 = {
    _id: id("anuncio"),
    criadoPor: ana._id,
    nomeInstrumento: "Sonda Periodontal",
    descricao: "Instrumento para avaliacao periodontal em praticas clinicas.",
    tipo: "aluguel",
    valor: 120,
    disponivel: false,
    dataCriacao: nowIso(),
    imagens: ["https://images.unsplash.com/photo-1581594693703-8f43f9d9d3d8?auto=format&fit=crop&w=800&q=80"],
  };

  const anuncio2 = {
    _id: id("anuncio"),
    criadoPor: ana._id,
    nomeInstrumento: "Espelho Bucal Reposicao",
    descricao: "Pacote de espelhos para aulas e monitoria.",
    tipo: "venda",
    valor: 55,
    disponivel: true,
    dataCriacao: nowIso(),
    imagens: [],
  };

  const anuncio3 = {
    _id: id("anuncio"),
    criadoPor: bruno._id,
    nomeInstrumento: "Fórceps 150",
    descricao: "Indicado para extrações em laboratorio e demonstracao.",
    tipo: "aluguel",
    valor: 90,
    disponivel: true,
    dataCriacao: nowIso(),
    imagens: [],
  };

  const aluguelFinalizado = {
    _id: id("aluguel"),
    anuncio: anuncio3._id,
    locatario: ana._id,
    locador: bruno._id,
    dataInicio: new Date(agora.getTime() - seteDias).toISOString(),
    dataFimPrevista: new Date(agora.getTime() - duasHoras).toISOString(),
    dataDevolucaoReal: new Date(agora.getTime() - duasHoras + 15 * 60 * 1000).toISOString(),
    valorTotalPago: 90,
    status: "finalizado",
    createdAt: new Date(agora.getTime() - seteDias).toISOString(),
    updatedAt: nowIso(),
  };

  const aluguelAtivo = {
    _id: id("aluguel"),
    anuncio: anuncio1._id,
    locatario: bruno._id,
    locador: ana._id,
    dataInicio: new Date(agora.getTime() - doisDias).toISOString(),
    dataFimPrevista: new Date(agora.getTime() + doisDias).toISOString(),
    dataDevolucaoReal: null,
    valorTotalPago: 120,
    status: "ativo",
    createdAt: new Date(agora.getTime() - doisDias).toISOString(),
    updatedAt: nowIso(),
  };

  const conversa = {
    _id: id("conversa"),
    participantes: [ana._id, bruno._id],
    anuncio: anuncio1._id,
    ultimaMensagem: {
      texto: "Posso retirar amanha pela manha?",
      data: nowIso(),
    },
    createdAt: nowIso(),
    updatedAt: nowIso(),
  };

  const mensagem1 = {
    _id: id("mensagem"),
    conversa: conversa._id,
    remetente: bruno._id,
    conteudo: "Posso retirar amanha pela manha?",
    dataEnvio: nowIso(),
    lida: true,
    createdAt: nowIso(),
    updatedAt: nowIso(),
  };

  const mensagem2 = {
    _id: id("mensagem"),
    conversa: conversa._id,
    remetente: ana._id,
    conteudo: "Sim, vamos alinhar o horario.",
    dataEnvio: nowIso(),
    lida: false,
    createdAt: nowIso(),
    updatedAt: nowIso(),
  };

  const avaliacao1 = {
    _id: id("avaliacao"),
    avaliador: bruno._id,
    avaliado: ana._id,
    aluguel: aluguelFinalizado._id,
    nota: 5,
    comentario: "Muito organizada e pontual.",
    criterios: {
      cuidouBemInstrumento: true,
      entregouNoPrazo: true,
      comunicacaoTranquila: true,
    },
    data: nowIso(),
    createdAt: nowIso(),
    updatedAt: nowIso(),
  };

  const avaliacao2 = {
    _id: id("avaliacao"),
    avaliador: ana._id,
    avaliado: bruno._id,
    aluguel: aluguelFinalizado._id,
    nota: 4,
    comentario: "Boa comunicacao e devolucao correta.",
    criterios: {
      cuidouBemInstrumento: true,
      entregouNoPrazo: true,
      comunicacaoTranquila: true,
    },
    data: nowIso(),
    createdAt: nowIso(),
    updatedAt: nowIso(),
  };

  const notificacoes = [
    {
      _id: id("notificacao"),
      usuarioDestinatario: ana._id,
      tipo: "aluguel_criado",
      mensagem: "Bruno solicitou aluguel do seu instrumento Sonda Periodontal.",
      lida: false,
      dataCriacao: nowIso(),
      rotaRelacionada: `/alugueis/${aluguelAtivo._id}`,
      createdAt: nowIso(),
      updatedAt: nowIso(),
    },
    {
      _id: id("notificacao"),
      usuarioDestinatario: ana._id,
      tipo: "mensagem_nova",
      mensagem: "Bruno enviou uma nova mensagem.",
      lida: false,
      dataCriacao: nowIso(),
      rotaRelacionada: `/conversa/${conversa._id}`,
      createdAt: nowIso(),
      updatedAt: nowIso(),
    },
    {
      _id: id("notificacao"),
      usuarioDestinatario: bruno._id,
      tipo: "devolucao_registrada",
      mensagem: "A devolucao do instrumento Fórceps 150 foi registrada.",
      lida: true,
      dataCriacao: nowIso(),
      rotaRelacionada: `/alugueis/${aluguelFinalizado._id}`,
      createdAt: nowIso(),
      updatedAt: nowIso(),
    },
    {
      _id: id("notificacao"),
      usuarioDestinatario: ana._id,
      tipo: "nova_avaliacao",
      mensagem: "Bruno deixou uma nova avaliacao para voce.",
      lida: false,
      dataCriacao: nowIso(),
      rotaRelacionada: `/avaliacoes/usuario/${ana._id}`,
      createdAt: nowIso(),
      updatedAt: nowIso(),
    },
    {
      _id: id("notificacao"),
      usuarioDestinatario: bruno._id,
      tipo: "nova_avaliacao",
      mensagem: "Ana deixou uma nova avaliacao para voce.",
      lida: false,
      dataCriacao: nowIso(),
      rotaRelacionada: `/avaliacoes/usuario/${bruno._id}`,
      createdAt: nowIso(),
      updatedAt: nowIso(),
    },
    {
      _id: id("notificacao"),
      usuarioDestinatario: bruno._id,
      tipo: "prazo_vencendo",
      mensagem: "O aluguel do instrumento Sonda Periodontal vence em ate 2 dias.",
      lida: false,
      dataCriacao: nowIso(),
      rotaRelacionada: `/alugueis/${aluguelAtivo._id}`,
      createdAt: nowIso(),
      updatedAt: nowIso(),
    },
  ];

  const users = [ana, bruno];
  const anuncios = [anuncio1, anuncio2, anuncio3];
  const alugueis = [aluguelFinalizado, aluguelAtivo];

  users[0].historicoTransacoes = alugueis.map((item) => item._id);
  users[1].historicoTransacoes = alugueis.map((item) => item._id);

  return {
    users,
    anuncios,
    conversas: [conversa],
    mensagens: [mensagem1, mensagem2],
    alugueis,
    notificacoes,
    avaliacoes: [avaliacao1, avaliacao2],
  };
};

const initStore = () => {
  ensureDir();

  if (fs.existsSync(dataFile)) {
    try {
      state = JSON.parse(fs.readFileSync(dataFile, "utf8"));
      return state;
    } catch {
      state = seedState();
      saveStore();
      return state;
    }
  }

  state = seedState();
  saveStore();
  return state;
};

const getUserById = (userId) => getState().users.find((user) => user._id === userId) || null;

const getUserByEmail = (email) => getState().users.find((user) => user.email === normalizeEmail(email)) || null;

const getAnuncioById = (anuncioId) => getState().anuncios.find((item) => item._id === anuncioId) || null;

const getConversaById = (conversaId) => getState().conversas.find((item) => item._id === conversaId) || null;

const getMensagemById = (mensagemId) => getState().mensagens.find((item) => item._id === mensagemId) || null;

const getAluguelById = (aluguelId) => getState().alugueis.find((item) => item._id === aluguelId) || null;

const getAvaliacaoById = (avaliacaoId) => getState().avaliacoes.find((item) => item._id === avaliacaoId) || null;

const getNotificationById = (notificationId) => getState().notificacoes.find((item) => item._id === notificationId) || null;

const createUser = ({ nomeCompleto, email, senha, cursoSemestre = null, telefoneWhatsapp, fotoPerfilUrl = null }) => {
  const user = {
    _id: id("user"),
    nomeCompleto,
    email: normalizeEmail(email),
    senha,
    cursoSemestre,
    telefoneWhatsapp,
    fotoPerfilUrl,
    dataCadastro: nowIso(),
    mediaAvaliacoes: 0,
    historicoTransacoes: [],
  };

  getState().users.push(user);
  saveStore();
  return user;
};

const updateUser = (userId, payload) => {
  const user = getUserById(userId);
  if (!user) return null;
  Object.assign(user, payload, { updatedAt: nowIso() });
  saveStore();
  return user;
};

const createAnuncio = (payload) => {
  const anuncio = {
    _id: id("anuncio"),
    dataCriacao: nowIso(),
    disponivel: true,
    imagens: [],
    ...payload,
  };
  getState().anuncios.push(anuncio);
  saveStore();
  return anuncio;
};

const updateAnuncio = (anuncioId, payload) => {
  const anuncio = getAnuncioById(anuncioId);
  if (!anuncio) return null;
  Object.assign(anuncio, payload, { updatedAt: nowIso() });
  saveStore();
  return anuncio;
};

const deleteAnuncio = (anuncioId) => {
  const index = getState().anuncios.findIndex((item) => item._id === anuncioId);
  if (index < 0) return false;
  getState().anuncios.splice(index, 1);
  saveStore();
  return true;
};

const getOrCreateConversa = ({ participantes, anuncioId = null }) => {
  const participantesOrdenados = [...new Set(participantes)].sort();
  let conversa = getState().conversas.find(
    (item) =>
      item.anuncio === anuncioId &&
      item.participantes.length === participantesOrdenados.length &&
      item.participantes.every((participant) => participantesOrdenados.includes(participant))
  );

  if (conversa) return conversa;

  conversa = {
    _id: id("conversa"),
    participantes: participantesOrdenados,
    anuncio: anuncioId,
    ultimaMensagem: null,
    createdAt: nowIso(),
    updatedAt: nowIso(),
  };
  getState().conversas.push(conversa);
  saveStore();
  return conversa;
};

const createMensagem = ({ conversaId, remetente, conteudo }) => {
  const mensagem = {
    _id: id("mensagem"),
    conversa: conversaId,
    remetente,
    conteudo,
    dataEnvio: nowIso(),
    lida: false,
    createdAt: nowIso(),
    updatedAt: nowIso(),
  };
  getState().mensagens.push(mensagem);

  const conversa = getConversaById(conversaId);
  if (conversa) {
    conversa.ultimaMensagem = {
      mensagemId: mensagem._id,
      texto: conteudo,
      data: mensagem.dataEnvio,
    };
    conversa.updatedAt = nowIso();
  }

  saveStore();
  return mensagem;
};

const updateMensagensLidas = (conversaId, userId) => {
  let count = 0;
  getState().mensagens.forEach((mensagem) => {
    if (mensagem.conversa === conversaId && mensagem.remetente !== userId && !mensagem.lida) {
      mensagem.lida = true;
      count += 1;
    }
  });
  if (count > 0) saveStore();
  return count;
};

const createAluguel = (payload) => {
  const aluguel = {
    _id: id("aluguel"),
    dataInicio: nowIso(),
    dataDevolucaoReal: null,
    status: "ativo",
    createdAt: nowIso(),
    updatedAt: nowIso(),
    ...payload,
  };
  getState().alugueis.push(aluguel);
  saveStore();
  return aluguel;
};

const updateAluguel = (aluguelId, payload) => {
  const aluguel = getAluguelById(aluguelId);
  if (!aluguel) return null;
  Object.assign(aluguel, payload, { updatedAt: nowIso() });
  saveStore();
  return aluguel;
};

const createNotification = (payload) => {
  if (payload.dedupeKey) {
    const existing = getState().notificacoes.find((notification) => notification.dedupeKey === payload.dedupeKey);
    if (existing) {
      return existing;
    }
  }

  const notification = {
    _id: id("notificacao"),
    lida: false,
    dataCriacao: nowIso(),
    createdAt: nowIso(),
    updatedAt: nowIso(),
    dedupeKey: payload.dedupeKey || null,
    ...payload,
  };
  getState().notificacoes.push(notification);
  saveStore();
  return notification;
};

const markNotificationRead = (notificationId, userId) => {
  const notification = getNotificationById(notificationId);
  if (!notification || notification.usuarioDestinatario !== userId) return null;
  notification.lida = true;
  notification.updatedAt = nowIso();
  saveStore();
  return notification;
};

const markAllNotificationsRead = (userId) => {
  let updated = 0;
  getState().notificacoes.forEach((notification) => {
    if (notification.usuarioDestinatario === userId && !notification.lida) {
      notification.lida = true;
      updated += 1;
    }
  });
  if (updated > 0) saveStore();
  return updated;
};

const createAvaliacao = (payload) => {
  const existing = getState().avaliacoes.find(
    (avaliacao) => avaliacao.avaliador === payload.avaliador && avaliacao.aluguel === payload.aluguel
  );
  if (existing) {
    const error = new Error("duplicate_review");
    error.code = 11000;
    throw error;
  }

  const avaliacao = {
    _id: id("avaliacao"),
    data: nowIso(),
    createdAt: nowIso(),
    updatedAt: nowIso(),
    ...payload,
  };
  getState().avaliacoes.push(avaliacao);
  recalculateUserAverage(avaliacao.avaliado);
  saveStore();
  return avaliacao;
};

const recalculateUserAverage = (userId) => {
  const ratings = getState().avaliacoes.filter((avaliacao) => avaliacao.avaliado === userId).map((avaliacao) => Number(avaliacao.nota));
  const user = getUserById(userId);
  if (!user) return 0;
  const average = ratings.length ? Number((ratings.reduce((sum, value) => sum + value, 0) / ratings.length).toFixed(2)) : 0;
  user.mediaAvaliacoes = average;
  user.updatedAt = nowIso();
  return average;
};

const getDaysRemaining = (aluguel) => {
  if (!aluguel || aluguel.status === "finalizado") return 0;
  const diff = new Date(aluguel.dataFimPrevista).getTime() - Date.now();
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
};

const markOverdueRentals = () => {
  let changed = false;
  getState().alugueis.forEach((aluguel) => {
    if (aluguel.status === "ativo" && new Date(aluguel.dataFimPrevista).getTime() < Date.now()) {
      aluguel.status = "atrasado";
      aluguel.updatedAt = nowIso();
      changed = true;
    }
  });
  if (changed) saveStore();
};

const getDueSoonRentals = () => {
  const target = Date.now() + 2 * 24 * 60 * 60 * 1000;
  return getState().alugueis.filter((aluguel) => aluguel.status === "ativo" && new Date(aluguel.dataFimPrevista).getTime() <= target);
};

const listUsers = () => getState().users.map(publicUser);
const listAnuncios = () => getState().anuncios.map(publicAnuncio);
const listConversas = () => getState().conversas.map(publicConversa);
const listMensagens = (conversaId) => getState().mensagens.filter((item) => item.conversa === conversaId).map(publicMensagem);
const listAlugueis = () => getState().alugueis.map(publicAluguel);
const listNotificacoes = () => getState().notificacoes.map(publicNotification);
const listAvaliacoes = () => getState().avaliacoes.map(publicAvaliacao);

module.exports = {
  initStore,
  getState,
  saveStore,
  normalizeEmail,
  publicUser,
  publicAnuncio,
  publicMensagem,
  publicAluguel,
  publicAvaliacao,
  publicConversa,
  publicNotification,
  aluguelSummary,
  getUserById,
  getUserByEmail,
  getAnuncioById,
  getConversaById,
  getMensagemById,
  getAluguelById,
  getAvaliacaoById,
  getNotificationById,
  createUser,
  updateUser,
  createAnuncio,
  updateAnuncio,
  deleteAnuncio,
  getOrCreateConversa,
  createMensagem,
  updateMensagensLidas,
  createAluguel,
  updateAluguel,
  createNotification,
  markNotificationRead,
  markAllNotificationsRead,
  createAvaliacao,
  recalculateUserAverage,
  getDaysRemaining,
  markOverdueRentals,
  getDueSoonRentals,
  listUsers,
  listAnuncios,
  listConversas,
  listMensagens,
  listAlugueis,
  listNotificacoes,
  listAvaliacoes,
};