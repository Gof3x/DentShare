import { useEffect, useMemo, useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Explorar from "./pages/Explorar";
import DetalhesAnuncio from "./pages/DetalhesAnuncio";
import Perfil from "./pages/Perfil";
import Chat from "./pages/Chat";
import Notificacoes from "./pages/Notificacoes";
import NovoAnuncio from "./pages/NovoAnuncio";
import MeusAnuncios from "./pages/MeusAnuncios";
import MeusAlugueis from "./pages/MeusAlugueis";
import { AuthProvider } from "./context/AuthContext";
import { NotificacaoProvider } from "./context/NotificacaoContext";
import { useAuth } from "./hooks/useAuth";
import { api } from "./services/api";

function QuickAuthBar() {
  const { user, login, register, logout } = useAuth();

  return (
    <div className="border-b border-slate-200 bg-white/80">
      <div className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-2 text-sm lg:px-6">
        {user ? (
          <p className="font-semibold text-slate-700">Sessao ativa: {user.nomeCompleto || user.email}</p>
        ) : (
          <p className="text-slate-500">Entre para solicitar alugueis, criar anuncios e usar o chat.</p>
        )}
        <div className="flex items-center gap-2">
          {!user ? (
            <>
              <button
                type="button"
                onClick={() => login("ana@dentshare.local", "123456")}
                className="rounded-lg bg-dentPrimary px-3 py-1.5 font-semibold text-white"
              >
                Entrar como Ana
              </button>
              <button
                type="button"
                onClick={async () => {
                  const stamp = Date.now();
                  await register({
                    nomeCompleto: `Novo Usuario ${stamp}`,
                    email: `novo${stamp}@dentshare.local`,
                    senha: "123456",
                    telefoneWhatsapp: "+55 11 99999-9999",
                    cursoSemestre: "Odontologia - 5o semestre",
                  });
                }}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-semibold text-slate-700"
              >
                Cadastro rapido
              </button>
            </>
          ) : (
            <button type="button" onClick={logout} className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 font-semibold text-slate-700">
              Sair
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function Shell() {
  const [demo, setDemo] = useState(null);

  useEffect(() => {
    api.getDemo().then(setDemo).catch(() => setDemo(null));
  }, []);

  const unreadChats = useMemo(() => {
    const list = demo?.conversas || [];
    return list.filter((c) => c?.ultimaMensagem && !c?.ultimaMensagem?.lida).length;
  }, [demo]);

  return (
    <div className="min-h-screen bg-dentBg text-dentText">
      <Navbar unreadChats={unreadChats} />
      <QuickAuthBar />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/explorar" element={<Explorar />} />
        <Route path="/anuncio/:id" element={<DetalhesAnuncio />} />
        <Route path="/perfil" element={<Perfil />} />
        <Route path="/chat" element={<Chat />} />
        <Route path="/notificacoes" element={<Notificacoes />} />
        <Route path="/novo-anuncio" element={<NovoAnuncio />} />
        <Route path="/meus-anuncios" element={<MeusAnuncios />} />
        <Route path="/meus-alugueis" element={<MeusAlugueis />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      <Toaster position="top-right" />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <NotificacaoProvider>
        <Shell />
      </NotificacaoProvider>
    </AuthProvider>
  );
}
