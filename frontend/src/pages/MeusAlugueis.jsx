import { useEffect, useMemo, useState } from "react";
import { api } from "../services/api";
import { formatCurrency, formatDate } from "../utils/formatters";
import { useAuth } from "../hooks/useAuth";
import ModalAvaliacao from "../components/ModalAvaliacao";
import toast from "react-hot-toast";

export default function MeusAlugueis() {
  const { user } = useAuth();
  const [meus, setMeus] = useState([]);
  const [locador, setLocador] = useState([]);
  const [modal, setModal] = useState({ open: false, aluguelId: null, avaliadoId: null });

  const carregar = async () => {
    const [a, b] = await Promise.all([api.meusAlugueis(), api.meusAlugueisComoLocador()]);
    setMeus(a || []);
    setLocador(b || []);
  };

  useEffect(() => {
    carregar();
  }, []);

  const historico = useMemo(() => [...meus, ...locador].sort((x, y) => new Date(y.createdAt || y.dataInicio) - new Date(x.createdAt || x.dataInicio)), [meus, locador]);

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8 px-4 py-6 lg:px-6">
      <section>
        <h1 className="mb-3 text-2xl font-extrabold text-slate-800">Meus alugueis (locatario)</h1>
        <div className="space-y-3">
          {meus.map((item) => {
            const progresso = Math.max(0, Math.min(100, ((7 - (item.diasRestantes || 0)) / 7) * 100));
            return (
              <article key={item._id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-bold text-slate-800">{item.anuncio?.nomeInstrumento}</p>
                    <p className="text-sm text-slate-500">Locador: {item.locador?.nomeCompleto} • {formatDate(item.dataInicio)} - {formatDate(item.dataFimPrevista)}</p>
                  </div>
                  <span className={`rounded-full px-2 py-1 text-xs font-bold ${item.status === "ativo" ? "bg-blue-100 text-blue-700" : item.status === "atrasado" ? "bg-amber-100 text-amber-700" : "bg-emerald-100 text-emerald-700"}`}>
                    {item.status}
                  </span>
                </div>
                <div className="mt-3 h-2 rounded-full bg-slate-100">
                  <div className="h-full rounded-full bg-[#4A90E2]" style={{ width: `${progresso}%` }} />
                </div>
                <div className="mt-3 flex gap-2">
                  {item.status === "ativo" && (
                    <button
                      type="button"
                      onClick={async () => {
                        await api.devolverAluguel(item._id);
                        toast.success("Devolucao registrada");
                        carregar();
                      }}
                      className="rounded-lg bg-[#2ECC71] px-3 py-2 text-sm font-semibold text-white"
                    >
                      Devolver
                    </button>
                  )}
                  {item.status === "finalizado" && (
                    <button
                      type="button"
                      onClick={() => setModal({ open: true, aluguelId: item._id, avaliadoId: item.locador?._id })}
                      className="rounded-lg bg-slate-900 px-3 py-2 text-sm font-semibold text-white"
                    >
                      Avaliar
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-xl font-extrabold text-slate-800">Alugueis dos meus instrumentos (locador)</h2>
        <div className="space-y-3">
          {locador.map((item) => (
            <article key={item._id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-bold text-slate-800">{item.anuncio?.nomeInstrumento}</p>
                  <p className="text-sm text-slate-500">Locatario: {item.locatario?.nomeCompleto} • {formatDate(item.dataInicio)} - {formatDate(item.dataFimPrevista)}</p>
                </div>
                <div className="flex gap-2">
                  <span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-bold text-slate-700">{item.status}</span>
                  {item.status === "ativo" && (
                    <button
                      type="button"
                      onClick={async () => {
                        await api.devolverAluguel(item._id);
                        toast.success("Devolucao confirmada");
                        carregar();
                      }}
                      className="rounded-lg bg-[#4A90E2] px-3 py-2 text-sm font-semibold text-white"
                    >
                      Confirmar devolucao
                    </button>
                  )}
                  {item.status === "finalizado" && (
                    <button
                      type="button"
                      onClick={() => setModal({ open: true, aluguelId: item._id, avaliadoId: item.locatario?._id })}
                      className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700"
                    >
                      Avaliar locatario
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section>
        <h2 className="mb-3 text-xl font-extrabold text-slate-800">Historico completo</h2>
        <div className="space-y-2">
          {historico.map((h) => (
            <div key={h._id} className="rounded-lg border border-slate-200 bg-white p-3 text-sm text-slate-700">
              {formatDate(h.createdAt || h.dataInicio)} • {h.anuncio?.nomeInstrumento} • {formatCurrency(h.valorTotalPago)} • {h.status}
            </div>
          ))}
        </div>
      </section>

      <ModalAvaliacao
        open={modal.open}
        aluguelId={modal.aluguelId}
        avaliadoId={modal.avaliadoId}
        onClose={() => setModal({ open: false, aluguelId: null, avaliadoId: null })}
        onSubmit={async (payload) => {
          await api.criarAvaliacao(payload);
          toast.success("Avaliacao enviada");
          setModal({ open: false, aluguelId: null, avaliadoId: null });
        }}
      />
    </div>
  );
}
