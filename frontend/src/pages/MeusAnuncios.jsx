import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { api } from "../services/api";
import { formatCurrency } from "../utils/formatters";
import { useAuth } from "../hooks/useAuth";
import toast from "react-hot-toast";

export default function MeusAnuncios() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [anuncios, setAnuncios] = useState([]);

  const carregar = () => api.listAnuncios().then(setAnuncios).catch(() => setAnuncios([]));

  useEffect(() => {
    carregar();
  }, []);

  const meus = useMemo(() => anuncios.filter((a) => (a.criadoPor?._id || a.criadoPor) === user?._id), [anuncios, user?._id]);

  return (
    <div className="mx-auto w-full max-w-7xl space-y-4 px-4 py-6 lg:px-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold text-slate-800">Meus Anuncios</h1>
        <Link to="/novo-anuncio" className="inline-flex items-center gap-2 rounded-lg bg-[#2ECC71] px-4 py-2 text-sm font-bold text-white">
          <Plus size={16} /> Criar novo anuncio
        </Link>
      </div>

      <div className="space-y-3">
        {meus.map((a) => (
          <article key={a._id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-lg font-bold text-slate-800">{a.nomeInstrumento}</p>
                <p className="text-sm text-slate-500">{a.tipo} • {formatCurrency(a.valor)}</p>
              </div>
              <div className="flex items-center gap-2">
                <span className={`rounded-full px-2 py-1 text-xs font-bold ${a.disponivel ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-700"}`}>
                  {a.disponivel ? "disponivel" : "alugado/vendido"}
                </span>
                <button type="button" onClick={() => navigate(`/novo-anuncio?id=${a._id}`)} className="rounded-lg border border-slate-200 p-2 text-slate-600">
                  <Pencil size={16} />
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await api.deleteAnuncio(a._id);
                    toast.success("Anuncio removido");
                    carregar();
                  }}
                  className="rounded-lg border border-red-200 p-2 text-red-600"
                >
                  <Trash2 size={16} />
                </button>
                <Link to={`/anuncio/${a._id}`} className="rounded-lg bg-slate-900 px-3 py-2 text-sm font-semibold text-white">Ver detalhes</Link>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
