import { Bell, CalendarClock, MessageSquare, ShieldCheck, Star } from "lucide-react";
import { Link } from "react-router-dom";
import { useNotificacoes } from "../hooks/useNotificacoes";
import { formatDateTime } from "../utils/formatters";

const iconByType = {
  prazo_vencendo: CalendarClock,
  mensagem_nova: MessageSquare,
  nova_avaliacao: Star,
  devolucao_registrada: ShieldCheck,
  aluguel_criado: Bell,
};

export default function Notificacoes() {
  const { items, naoLidas, marcarLida, marcarTodas } = useNotificacoes();

  return (
    <div className="mx-auto w-full max-w-4xl space-y-4 px-4 py-6 lg:px-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold text-slate-800">Central de notificacoes</h1>
        <button type="button" onClick={marcarTodas} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700">
          Marcar todas como lidas
        </button>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-600">Nao lidas: {naoLidas.length}</div>

      <div className="space-y-3">
        {items.map((n) => {
          const Icon = iconByType[n.tipo] || Bell;
          return (
            <article key={n._id} className={`rounded-xl border p-4 shadow-sm ${n.lida ? "border-slate-200 bg-white" : "border-[#4A90E2]/30 bg-blue-50"}`}>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <div className="rounded-lg bg-white p-2 text-[#4A90E2] shadow-sm">
                    <Icon size={18} />
                  </div>
                  <div>
                    <p className="font-semibold text-slate-800">{n.mensagem}</p>
                    <p className="text-xs text-slate-500">{formatDateTime(n.dataCriacao)}</p>
                    {n.rotaRelacionada && (
                      <Link className="mt-1 inline-block text-xs font-semibold text-[#4A90E2]" to={n.rotaRelacionada.startsWith("/") ? n.rotaRelacionada : "/notificacoes"}>
                        Ir para detalhe
                      </Link>
                    )}
                  </div>
                </div>
                {!n.lida && (
                  <button type="button" onClick={() => marcarLida(n._id)} className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-semibold text-slate-700">
                    Marcar lida
                  </button>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
