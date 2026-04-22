import { Bell, LogOut, MessageCircle, Settings, Star, Stethoscope, User, UserCircle2 } from "lucide-react";
import { Link, NavLink } from "react-router-dom";
import { useMemo, useState } from "react";
import clsx from "clsx";
import { initials } from "../utils/formatters";
import { useAuth } from "../hooks/useAuth";
import { useNotificacoes } from "../hooks/useNotificacoes";

const links = [
  { to: "/", label: "Início" },
  { to: "/explorar", label: "Explorar" },
  { to: "/meus-anuncios", label: "Meus Anúncios" },
  { to: "/meus-alugueis", label: "Meus Aluguéis" },
  { to: "/chat", label: "Chat" },
  { to: "/notificacoes", label: "Notificações" },
];

export default function Navbar({ unreadChats = 0 }) {
  const { user, logout } = useAuth();
  const { totalNaoLidas } = useNotificacoes();
  const [openUser, setOpenUser] = useState(false);

  const avatarLabel = useMemo(() => {
    if (!user) return "DS";
    return initials(user.nomeCompleto || user.email || "DS");
  }, [user]);

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 backdrop-blur">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-4 py-3 lg:px-6">
        <Link to="/" className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#4A90E2] text-white shadow-md">
            <Stethoscope size={20} />
          </div>
          <div>
            <p className="text-lg font-extrabold tracking-tight text-slate-800">DentShare</p>
            <p className="-mt-1 text-xs text-slate-500">Marketplace odontológico</p>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex">
          {links.map((item) => {
            const badge = item.to === "/chat" ? unreadChats : item.to === "/notificacoes" ? totalNaoLidas : 0;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  clsx(
                    "relative rounded-lg px-3 py-2 text-sm font-semibold transition",
                    isActive ? "bg-[#4A90E2] text-white" : "text-slate-600 hover:bg-slate-100"
                  )
                }
              >
                {item.label}
                {badge > 0 && (
                  <span className="absolute -right-2 -top-2 inline-flex min-h-5 min-w-5 items-center justify-center rounded-full bg-[#2ECC71] px-1 text-[10px] font-bold text-white">
                    {badge > 9 ? "9+" : badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <Link to="/chat" className="relative rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden">
            <MessageCircle size={20} />
            {unreadChats > 0 && <span className="absolute -right-1 -top-1 h-4 w-4 rounded-full bg-[#2ECC71]" />}
          </Link>
          <Link to="/notificacoes" className="relative rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden">
            <Bell size={20} />
            {totalNaoLidas > 0 && <span className="absolute -right-1 -top-1 h-4 w-4 rounded-full bg-[#F39C12]" />}
          </Link>

          <div className="relative">
            <button
              type="button"
              onClick={() => setOpenUser((v) => !v)}
              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-2 py-1.5 hover:border-[#4A90E2]"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#ECF0F1] text-xs font-bold text-slate-700">
                {avatarLabel}
              </div>
              <span className="hidden text-sm font-semibold text-slate-700 md:inline">{user?.nomeCompleto || "Convidado"}</span>
            </button>

            {openUser && (
              <div className="absolute right-0 mt-2 w-60 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
                <Link className="menu-item" to="/perfil?sobre=1" onClick={() => setOpenUser(false)}>
                  <UserCircle2 size={16} /> Meu Perfil
                </Link>
                <Link className="menu-item" to="/perfil?tab=avaliacoes" onClick={() => setOpenUser(false)}>
                  <Star size={16} /> Avaliações Recebidas
                </Link>
                <Link className="menu-item" to="/perfil?tab=historico" onClick={() => setOpenUser(false)}>
                  <User size={16} /> Histórico Completo
                </Link>
                <Link className="menu-item" to="/perfil?tab=configuracoes" onClick={() => setOpenUser(false)}>
                  <Settings size={16} /> Configurações
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    setOpenUser(false);
                  }}
                  className="menu-item w-full text-left text-red-600"
                >
                  <LogOut size={16} /> Sair
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
