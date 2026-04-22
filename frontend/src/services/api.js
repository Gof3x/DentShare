import axios from "axios";

const baseURL = import.meta.env.VITE_API_URL || "http://localhost:3013";

const http = axios.create({ baseURL });

http.interceptors.request.use((config) => {
  const token = localStorage.getItem("dentshare_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

const safeData = (promise) => promise.then((res) => res.data);

export const api = {
  getDemo: () => safeData(http.get("/demo")),
  health: () => safeData(http.get("/health")),
  login: (payload) => safeData(http.post("/auth/login", payload)),
  register: (payload) => safeData(http.post("/auth/register", payload)),
  getProfile: (userId) => safeData(http.get(`/profile/${userId}`)),
  updateProfile: (userId, payload) => safeData(http.put(`/profile/${userId}`, payload)),
  listAnuncios: () => safeData(http.get("/anuncios")),
  searchAnuncios: (query) => safeData(http.get(`/anuncios/search?q=${encodeURIComponent(query)}`)),
  createAnuncio: (payload) => safeData(http.post("/anuncios", payload)),
  updateAnuncio: (id, payload) => safeData(http.put(`/anuncios/${id}`, payload)),
  deleteAnuncio: (id) => safeData(http.delete(`/anuncios/${id}`)),
  iniciarConversa: (payload) => safeData(http.post("/chat/iniciar", payload)),
  minhasConversas: () => safeData(http.get("/chat/minhas-conversas")),
  mensagensConversa: (id) => safeData(http.get(`/chat/conversa/${id}`)),
  enviarMensagem: (payload) => safeData(http.post("/chat/enviar", payload)),
  solicitarAluguel: (payload) => safeData(http.post("/alugueis/solicitar", payload)),
  meusAlugueis: () => safeData(http.get("/alugueis/meus")),
  meusAlugueisComoLocador: () => safeData(http.get("/alugueis/meus-anuncios")),
  devolverAluguel: (id) => safeData(http.put(`/alugueis/${id}/devolver`)),
  listNotificacoes: () => safeData(http.get("/notificacoes")),
  marcarNotificacaoLida: (id) => safeData(http.put(`/notificacoes/${id}/marcar-lida`)),
  marcarTodasNotificacoes: () => safeData(http.put("/notificacoes/marcar-todas-lidas")),
  criarAvaliacao: (payload) => safeData(http.post("/avaliacoes", payload)),
  avaliacoesUsuario: (userId) => safeData(http.get(`/avaliacoes/usuario/${userId}`)),
  minhasAvaliacoes: () => safeData(http.get("/avaliacoes/minhas")),
};

export default http;
