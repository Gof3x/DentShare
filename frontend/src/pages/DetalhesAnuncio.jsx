import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { MessageCircle, Star } from "lucide-react";
import { api } from "../services/api";
import { formatCurrency, formatDate } from "../utils/formatters";
import { useAuth } from "../hooks/useAuth";
import toast from "react-hot-toast";
import CardAnuncio from "../components/CardAnuncio";

export default function DetalhesAnuncio() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [anuncio, setAnuncio] = useState(null);
  const [all, setAll] = useState([]);
  const [dias, setDias] = useState(3);

  useEffect(() => {
    api.listAnuncios().then((data) => {
      setAll(data || []);
      setAnuncio((data || []).find((item) => item._id === id) || null);
    });
  }, [id]);

  const relacionados = useMemo(() => {
    if (!anuncio) return [];
    return all.filter((a) => a._id !== anuncio._id && (a.criadoPor?._id === anuncio.criadoPor?._id || a.tipo === anuncio.tipo)).slice(0, 3);
  }, [all, anuncio]);

  if (!anuncio) {
    return <div className="mx-auto max-w-7xl px-4 py-8 text-slate-500">Carregando anuncio...</div>;
  }

  const aluguel = String(anuncio.tipo).toLowerCase() === "aluguel";
  const valorTotal = aluguel ? Number(anuncio.valor || 0) * dias : Number(anuncio.valor || 0);

  return (
    <div className="mx-auto grid w-full max-w-7xl gap-6 px-4 py-6 lg:grid-cols-[1.2fr_0.8fr] lg:px-6">
      <section className="space-y-4">
        <article className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="aspect-[16/9] bg-slate-100">
            {anuncio.imagens?.[0] ? (
              <img src={anuncio.imagens[0]} alt={anuncio.nomeInstrumento} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full items-center justify-center text-slate-400">Sem imagem</div>
            )}
          </div>
          <div className="p-5">
            <div className="mb-2 flex items-center justify-between gap-3">
              <h1 className="text-2xl font-extrabold text-slate-800">{anuncio.nomeInstrumento}</h1>
              <span className={`rounded-full px-3 py-1 text-xs font-bold uppercase text-white ${aluguel ? "bg-[#2ECC71]" : "bg-[#4A90E2]"}`}>
                {anuncio.tipo}
              </span>
            </div>
            <p className="text-sm leading-relaxed text-slate-600">{anuncio.descricao}</p>

            <div className="mt-4 rounded-xl bg-[#F5F7FA] p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Valor</p>
              <p className="text-3xl font-extrabold text-slate-900">{formatCurrency(valorTotal)}</p>
              {aluguel && <p className="text-xs text-slate-500">{formatCurrency(anuncio.valor)} por dia</p>}
            </div>

            {aluguel ? (
              <div className="mt-4 space-y-3">
                <label className="block text-sm font-semibold text-slate-700">Quantidade de dias</label>
                <input
                  type="range"
                  min="1"
                  max="30"
                  value={dias}
                  onChange={(e) => setDias(Number(e.target.value))}
                  className="w-full accent-[#2ECC71]"
                />
                <p className="text-sm text-slate-600">{dias} dias selecionados</p>
                <button
                  type="button"
                  onClick={async () => {
                    if (!user) return toast.error("Faca login para solicitar aluguel");
                    const fim = new Date();
                    fim.setDate(fim.getDate() + dias);
                    await api.solicitarAluguel({ anuncioId: anuncio._id, dataFimPrevista: fim.toISOString(), valorTotalPago: valorTotal });
                    toast.success("Aluguel solicitado com sucesso");
                  }}
                  className="rounded-lg bg-[#2ECC71] px-4 py-2 text-sm font-bold text-white"
                >
                  Solicitar aluguel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => navigate(`/chat?user=${anuncio.criadoPor?._id}&anuncio=${anuncio._id}`)}
                className="mt-4 rounded-lg bg-[#4A90E2] px-4 py-2 text-sm font-bold text-white"
              >
                Comprar (iniciar conversa)
              </button>
            )}
          </div>
        </article>

        <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="text-lg font-bold text-slate-800">Avaliacoes recentes do anunciante</h3>
          <div className="mt-3 space-y-3">
            {[1, 2, 3, 4, 5].map((n) => (
              <div key={n} className="rounded-lg border border-slate-100 p-3">
                <p className="text-sm font-semibold text-slate-700">Estudante {n}</p>
                <p className="text-xs text-slate-500">{formatDate(new Date())}</p>
                <p className="mt-1 text-sm text-slate-600">Excelente cuidado com os instrumentos e comunicacao tranquila.</p>
              </div>
            ))}
          </div>
        </article>
      </section>

      <aside className="space-y-4">
        <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <h3 className="text-lg font-bold text-slate-800">Anunciante</h3>
          <div className="mt-3 flex items-start gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#ECF0F1] font-bold text-slate-700">
              {(anuncio.criadoPor?.nomeCompleto || "A")[0]}
            </div>
            <div>
              <p className="font-semibold text-slate-800">{anuncio.criadoPor?.nomeCompleto}</p>
              <p className="inline-flex items-center gap-1 text-sm text-slate-600">
                <Star size={14} className="fill-[#F39C12] text-[#F39C12]" /> {anuncio.criadoPor?.mediaAvaliacoes ?? 0}
              </p>
              <p className="text-xs text-slate-500">Total de anuncios: {(all || []).filter((a) => a.criadoPor?._id === anuncio.criadoPor?._id).length}</p>
            </div>
          </div>
          <Link
            to={`/chat?user=${anuncio.criadoPor?._id}&anuncio=${anuncio._id}`}
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-slate-900 px-3 py-2 text-sm font-semibold text-white"
          >
            <MessageCircle size={16} /> Conversar com anunciante
          </Link>
        </article>

        <article className="space-y-3">
          <h3 className="text-lg font-bold text-slate-800">Anuncios relacionados</h3>
          <div className="space-y-3">
            {relacionados.map((item) => (
              <CardAnuncio key={item._id} anuncio={item} />
            ))}
          </div>
        </article>
      </aside>
    </div>
  );
}
