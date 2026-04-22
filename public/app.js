const state = {
  token: localStorage.getItem("dentshare_token") || "",
  user: JSON.parse(localStorage.getItem("dentshare_user") || "null"),
  demo: null,
  currentProfile: null,
};

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => Array.from(document.querySelectorAll(selector));

const elements = {
  apiStatus: $("#apiStatus"),
  portLabel: $("#portLabel"),
  demoUsers: $("#demoUsers"),
  profileSummary: $("#profileSummary"),
  anunciosList: $("#anunciosList"),
  conversasList: $("#conversasList"),
  alugueisList: $("#alugueisList"),
  notificacoesList: $("#notificacoesList"),
  avaliacoesList: $("#avaliacoesList"),
  profileResult: $("#profileResult"),
  sessionTitle: $("#sessionTitle"),
  sessionEmail: $("#sessionEmail"),
  sessionAverage: $("#sessionAverage"),
  logoutBtn: $("#logoutBtn"),
  tabButtons: $$("[data-tab]"),
  tabPanels: $$("[data-panel]"),
  tabJumps: $$("[data-tab-jump]"),
};

const setActiveTab = (tabName) => {
  elements.tabButtons.forEach((button) => {
    button.classList.toggle("active", button.dataset.tab === tabName);
  });

  elements.tabPanels.forEach((panel) => {
    panel.classList.toggle("active", panel.dataset.panel === tabName);
  });
};

const escapeHtml = (value) =>
  String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");

const formatDate = (value) => {
  if (!value) return "-";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "-" : date.toLocaleString("pt-BR");
};

const api = async (path, options = {}) => {
  const headers = new Headers(options.headers || {});

  if (state.token) {
    headers.set("Authorization", `Bearer ${state.token}`);
  }

  if (options.body && typeof options.body === "object" && !(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
    options.body = JSON.stringify(options.body);
  }

  const response = await fetch(path, { ...options, headers });
  const text = await response.text();
  let data = null;

  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }

  if (!response.ok) {
    const message = data?.message || `Erro HTTP ${response.status}`;
    throw new Error(message);
  }

  return data;
};

const saveSession = () => {
  localStorage.setItem("dentshare_token", state.token || "");
  localStorage.setItem("dentshare_user", JSON.stringify(state.user || null));
};

const setSession = (payload) => {
  state.token = payload?.token || "";
  state.user = payload?.user || null;
  saveSession();
  updateSessionUI();
};

const clearSession = () => {
  state.token = "";
  state.user = null;
  saveSession();
  updateSessionUI();
};

const updateSessionUI = () => {
  if (state.user) {
    elements.sessionTitle.textContent = state.user.nomeCompleto;
    elements.sessionEmail.textContent = state.user.email;
    elements.sessionAverage.textContent = `Média: ${state.user.mediaAvaliacoes ?? 0}`;
  } else {
    elements.sessionTitle.textContent = "Nenhum usuário logado";
    elements.sessionEmail.textContent = "-";
    elements.sessionAverage.textContent = "Média: -";
  }
};

const renderStats = (profile) => {
  if (!profile) {
    elements.profileSummary.innerHTML = `
      <div class="stat"><span>Usuário</span><strong>Sem sessão</strong></div>
      <div class="stat"><span>Anúncios</span><strong>-</strong></div>
      <div class="stat"><span>Aluguéis</span><strong>-</strong></div>
      <div class="stat"><span>Avaliações</span><strong>-</strong></div>
    `;
    return;
  }

  const anuncios = profile.anunciosCriados?.length || 0;
  const alugueis = (profile.alugueisComoLocatario?.length || 0) + (profile.alugueisComoLocador?.length || 0);
  const avaliacoes = (profile.avaliacoesRecebidas?.length || 0) + (profile.avaliacoesFeitas?.length || 0);

  elements.profileSummary.innerHTML = `
    <div class="stat"><span>Usuário</span><strong>${escapeHtml(profile.usuario?.nomeCompleto || "-")}</strong></div>
    <div class="stat"><span>Anúncios criados</span><strong>${anuncios}</strong></div>
    <div class="stat"><span>Aluguéis no histórico</span><strong>${alugueis}</strong></div>
    <div class="stat"><span>Avaliações</span><strong>${avaliacoes}</strong></div>
  `;
};

const renderDemoUsers = () => {
  if (!state.demo?.users?.length) {
    elements.demoUsers.innerHTML = `<div class="demo-user">Nenhum usuário demo disponível.</div>`;
    return;
  }

  elements.demoUsers.innerHTML = state.demo.users
    .map(
      (user) => `
        <article class="demo-user">
          <strong>${escapeHtml(user.nomeCompleto)}</strong>
          <div class="muted">${escapeHtml(user.email)}</div>
          <div class="muted">${escapeHtml(user.cursoSemestre || "Sem curso informado")}</div>
          <div class="actions">
            <button class="secondary" data-demo-login="${escapeHtml(user.email)}">Entrar como este</button>
            <button class="secondary" data-fill-user="${escapeHtml(user._id)}">Usar ID</button>
          </div>
        </article>
      `
    )
    .join("");
};

const renderLists = () => {
  const anuncios = state.demo?.anuncios || [];
  const conversas = state.currentProfile?.alugueisComoLocatario || [];
  const rentals = state.currentProfile ? [...(state.currentProfile.alugueisComoLocatario || []), ...(state.currentProfile.alugueisComoLocador || [])] : [];
  const notifications = state.demo?.notificacoes || [];
  const reviews = state.currentProfile ? [...(state.currentProfile.avaliacoesRecebidas || []), ...(state.currentProfile.avaliacoesFeitas || [])] : [];

  elements.anunciosList.innerHTML = anuncios.length
    ? anuncios
        .map(
          (item) => `
            <article class="item">
              <div class="item-head">
                <div>
                  <h4>${escapeHtml(item.nomeInstrumento)}</h4>
                  <small>${escapeHtml(item.tipo)} • R$ ${Number(item.valor).toFixed(2)}</small>
                </div>
                <button class="secondary" data-use-anuncio="${escapeHtml(item._id)}">Usar</button>
              </div>
              <p>${escapeHtml(item.descricao)}</p>
              <div class="meta">
                <span class="badge ${item.disponivel ? "ok" : "warn"}">${item.disponivel ? "disponível" : "indisponível"}</span>
                <span class="badge">ID: ${escapeHtml(item._id)}</span>
                <span class="badge">Autor: ${escapeHtml(item.criadoPor?.nomeCompleto || "-")}</span>
              </div>
            </article>
          `
        )
        .join("")
    : `<div class="item">Sem anúncios no momento.</div>`;

  elements.conversasList.innerHTML = state.currentProfile?.alugueisComoLocatario?.length || state.currentProfile?.alugueisComoLocador?.length
    ? (state.demo?.conversas || [])
        .map(
          (item) => `
            <article class="item">
              <div class="item-head">
                <div>
                  <h4>Conversa ${escapeHtml(item._id)}</h4>
                  <small>${escapeHtml(item.anuncio?.nomeInstrumento || "sem anúncio")}</small>
                </div>
                <button class="secondary" data-fill-conversa="${escapeHtml(item._id)}">Abrir</button>
              </div>
              <p>${escapeHtml(item.ultimaMensagem?.texto || "Sem mensagens")}</p>
              <div class="meta">
                <span class="badge">Participantes: ${item.participantes?.map((user) => escapeHtml(user.nomeCompleto)).join(" / ") || "-"}</span>
              </div>
            </article>
          `
        )
        .join("")
    : `<div class="item">Sem conversas ainda.</div>`;

  elements.alugueisList.innerHTML = rentals.length
    ? rentals
        .map(
          (item) => `
            <article class="item">
              <div class="item-head">
                <div>
                  <h4>${escapeHtml(item.anuncio?.nomeInstrumento || "Aluguel")}</h4>
                  <small>${escapeHtml(item.status)} • ${formatDate(item.dataFimPrevista)}</small>
                </div>
                <button class="secondary" data-fill-aluguel="${escapeHtml(item._id)}">Usar</button>
              </div>
              <p>Locador: ${escapeHtml(item.locador?.nomeCompleto || "-")} • Locatário: ${escapeHtml(item.locatario?.nomeCompleto || "-")}</p>
              <div class="meta">
                <span class="badge">Restam ${item.diasRestantes ?? 0} dias</span>
                <span class="badge">ID: ${escapeHtml(item._id)}</span>
                <span class="badge ${item.status === "finalizado" ? "ok" : item.status === "atrasado" ? "bad" : "warn"}">${escapeHtml(item.status)}</span>
              </div>
            </article>
          `
        )
        .join("")
    : `<div class="item">Nenhum aluguel registrado.</div>`;

  elements.notificacoesList.innerHTML = notifications.length
    ? notifications
        .map(
          (item) => `
            <article class="item">
              <div class="item-head">
                <div>
                  <h4>${escapeHtml(item.tipo)}</h4>
                  <small>${formatDate(item.dataCriacao)}</small>
                </div>
                <button class="secondary" data-mark-notification="${escapeHtml(item._id)}">Lida</button>
              </div>
              <p>${escapeHtml(item.mensagem)}</p>
              <div class="meta">
                <span class="badge ${item.lida ? "ok" : "warn"}">${item.lida ? "lida" : "não lida"}</span>
                <span class="badge">${escapeHtml(item.rotaRelacionada || "sem rota")}</span>
              </div>
            </article>
          `
        )
        .join("")
    : `<div class="item">Sem notificações.</div>`;

  elements.avaliacoesList.innerHTML = reviews.length
    ? reviews
        .map(
          (item) => `
            <article class="item">
              <div class="item-head">
                <div>
                  <h4>${escapeHtml(item.avaliador?.nomeCompleto || "-")} → ${escapeHtml(item.avaliado?.nomeCompleto || "-")}</h4>
                  <small>${formatDate(item.data)}</small>
                </div>
                <button class="secondary" data-fill-review="${escapeHtml(item.aluguel?._id || item.aluguel || "")}">Usar</button>
              </div>
              <p>${escapeHtml(item.comentario || "Sem comentário")}</p>
              <div class="meta">
                <span class="badge ok">Nota ${item.nota}</span>
                <span class="badge">Aluguel ${escapeHtml(item.aluguel?._id || item.aluguel || "-")}</span>
              </div>
            </article>
          `
        )
        .join("")
    : `<div class="item">Sem avaliações ainda.</div>`;
};

const renderProfileLookup = (profile) => {
  if (!profile) {
    elements.profileResult.innerHTML = `<p>Busque um perfil para ver o histórico completo.</p>`;
    return;
  }

  elements.profileResult.innerHTML = `
    <div class="stack">
      <div>
        <h3>${escapeHtml(profile.usuario?.nomeCompleto || "Perfil")}</h3>
        <p>${escapeHtml(profile.usuario?.email || "-")}</p>
        <p>Média: ${profile.mediaAvaliacoes ?? 0}</p>
      </div>
      <div class="grid-two">
        <div class="item">
          <h4>Anúncios</h4>
          <p>${(profile.anunciosCriados || []).length}</p>
        </div>
        <div class="item">
          <h4>Locatário</h4>
          <p>${(profile.alugueisComoLocatario || []).length}</p>
        </div>
        <div class="item">
          <h4>Locador</h4>
          <p>${(profile.alugueisComoLocador || []).length}</p>
        </div>
        <div class="item">
          <h4>Avaliações recebidas</h4>
          <p>${(profile.avaliacoesRecebidas || []).length}</p>
        </div>
      </div>
    </div>
  `;
};

const refreshProfile = async () => {
  if (!state.user) {
    state.currentProfile = null;
    renderStats(null);
    renderProfileLookup(null);
    return;
  }

  const profile = await api(`/profile/${state.user._id}`);
  state.currentProfile = profile;
  renderStats(profile);
  renderProfileLookup(profile);
  renderLists();
};

const refreshDemo = async () => {
  state.demo = await api("/demo");
  renderDemoUsers();
  renderLists();
  if (state.user) {
    await refreshProfile();
  }
};

const renderDemo = () => {
  renderDemoUsers();
  renderLists();
  updateSessionUI();
};

const login = async (email, senha) => {
  const response = await api("/auth/login", {
    method: "POST",
    body: { email, senha },
  });
  setSession(response);
  await refreshProfile();
};

const register = async (payload) => {
  const response = await api("/auth/register", {
    method: "POST",
    body: payload,
  });
  setSession(response);
  await refreshProfile();
};

const refreshAll = async () => {
  elements.apiStatus.textContent = "online";
  elements.apiStatus.classList.add("ready");
  await refreshDemo();
  await refreshProfile();
};

const bindForms = () => {
  elements.tabButtons.forEach((button) => {
    button.addEventListener("click", () => setActiveTab(button.dataset.tab));
  });

  elements.tabJumps.forEach((button) => {
    button.addEventListener("click", () => setActiveTab(button.dataset.tabJump));
  });

  $("#loginForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    await login(form.get("email"), form.get("senha"));
    event.currentTarget.reset();
  });

  $("#registerForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    await register({
      nomeCompleto: form.get("nomeCompleto"),
      email: form.get("email"),
      senha: form.get("senha"),
      telefoneWhatsapp: form.get("telefoneWhatsapp"),
      cursoSemestre: form.get("cursoSemestre"),
    });
    event.currentTarget.reset();
  });

  $("#anuncioForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const payload = {
      nomeInstrumento: form.get("nomeInstrumento"),
      descricao: form.get("descricao"),
      tipo: form.get("tipo"),
      valor: Number(form.get("valor")),
      imagens: form.get("imagem") ? [form.get("imagem")] : [],
    };
    await api("/anuncios", { method: "POST", body: payload });
    event.currentTarget.reset();
    await refreshDemo();
  });

  $("#conversaForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    await api("/chat/iniciar", {
      method: "POST",
      body: {
        outroUsuarioId: form.get("outroUsuarioId"),
        anuncioId: form.get("anuncioId") || null,
      },
    });
    event.currentTarget.reset();
    await refreshDemo();
  });

  $("#mensagemForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    await api("/chat/enviar", {
      method: "POST",
      body: { conversaId: form.get("conversaId"), conteudo: form.get("conteudo") },
    });
    event.currentTarget.reset();
    await refreshDemo();
  });

  $("#aluguelForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    await api("/alugueis/solicitar", {
      method: "POST",
      body: {
        anuncioId: form.get("anuncioId"),
        dataFimPrevista: form.get("dataFimPrevista"),
        valorTotalPago: Number(form.get("valorTotalPago")),
      },
    });
    event.currentTarget.reset();
    await refreshDemo();
    await refreshProfile();
  });

  $("#avaliacaoForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    await api("/avaliacoes", {
      method: "POST",
      body: {
        aluguelId: form.get("aluguelId"),
        avaliadoId: form.get("avaliadoId"),
        nota: Number(form.get("nota")),
        comentario: form.get("comentario"),
      },
    });
    event.currentTarget.reset();
    await refreshDemo();
    await refreshProfile();
  });

  $("#profileLookupForm").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const userId = form.get("userId");
    if (!userId) return;
    state.currentProfile = await api(`/profile/${userId}`);
    renderProfileLookup(state.currentProfile);
  });

  $("#logoutBtn").addEventListener("click", async () => {
    clearSession();
    state.currentProfile = null;
    renderStats(null);
    renderProfileLookup(null);
    updateSessionUI();
  });

  $("#refreshDemoBtn").addEventListener("click", refreshAll);
  document.addEventListener("click", async (event) => {
    const demoLogin = event.target.closest("[data-demo-login]");
    const fillUser = event.target.closest("[data-fill-user]");
    const fillAnuncio = event.target.closest("[data-use-anuncio]");
    const fillConversation = event.target.closest("[data-fill-conversa]");
    const fillRental = event.target.closest("[data-fill-aluguel]");
    const fillReview = event.target.closest("[data-fill-review]");
    const markNotification = event.target.closest("[data-mark-notification]");
    const refresh = event.target.closest("[data-refresh]");

    if (demoLogin) {
      const email = demoLogin.dataset.demoLogin;
      $("#loginForm [name='email']").value = email;
      $("#loginForm [name='senha']").value = state.demo?.defaultPassword || "123456";
      await login(email, state.demo?.defaultPassword || "123456");
    }

    if (fillUser) {
      $("#conversaForm [name='outroUsuarioId']").value = fillUser.dataset.fillUser;
      $("#avaliacaoForm [name='avaliadoId']").value = fillUser.dataset.fillUser;
      $("#profileLookupForm [name='userId']").value = fillUser.dataset.fillUser;
    }

    if (fillAnuncio) {
      $("#aluguelForm [name='anuncioId']").value = fillAnuncio.dataset.useAnuncio;
      $("#conversaForm [name='anuncioId']").value = fillAnuncio.dataset.useAnuncio;
    }

    if (fillConversation) {
      $("#mensagemForm [name='conversaId']").value = fillConversation.dataset.fillConversa;
    }

    if (fillRental) {
      $("#avaliacaoForm [name='aluguelId']").value = fillRental.dataset.fillAluguel;
    }

    if (fillReview) {
      $("#avaliacaoForm [name='aluguelId']").value = fillReview.dataset.fillReview;
    }

    if (markNotification) {
      await api(`/notificacoes/${markNotification.dataset.markNotification}/marcar-lida`, { method: "PUT" });
      await refreshDemo();
    }

    if (refresh) {
      const section = refresh.dataset.refresh;
      if (section === "perfil") await refreshProfile();
      if (section === "anuncios") await refreshDemo();
      if (section === "chat") await refreshDemo();
      if (section === "alugueis") await refreshProfile();
      if (section === "notificacoes") await refreshDemo();
      if (section === "avaliacoes") await refreshProfile();
    }
  });

  $("#markAllNotificationsBtn").addEventListener("click", async () => {
    await api("/notificacoes/marcar-todas-lidas", { method: "PUT" });
    await refreshDemo();
  });
};

const bootstrap = async () => {
  setActiveTab("dashboard");

  try {
    const health = await api("/health");
    elements.apiStatus.textContent = health.service;
    elements.apiStatus.classList.add("ready");
  } catch (error) {
    elements.apiStatus.textContent = "offline";
    elements.apiStatus.classList.add("bad");
  }

  elements.portLabel.textContent = window.location.port || "auto";
  bindForms();
  await refreshAll();
};

bootstrap().catch((error) => {
  elements.apiStatus.textContent = error.message;
});
