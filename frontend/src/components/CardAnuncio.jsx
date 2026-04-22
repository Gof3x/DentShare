import { Link } from "react-router-dom";
import { Star } from "lucide-react";
import { formatCurrency } from "../utils/formatters";

export default function CardAnuncio({ anuncio }) {
  const tipo = String(anuncio?.tipo || "aluguel").toLowerCase();
  const badgeClass = tipo === "aluguel" ? "bg-[#2ECC71]" : "bg-[#4A90E2]";

  return (
    <article className="group overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      <div className="aspect-[4/3] bg-slate-100">
        {anuncio?.imagens?.[0] ? (
          <img src={anuncio.imagens[0]} alt={anuncio.nomeInstrumento} className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-slate-400">Sem imagem</div>
        )}
      </div>
      <div className="space-y-3 p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="line-clamp-2 text-base font-bold text-slate-800">{anuncio?.nomeInstrumento}</h3>
          <span className={`rounded-full px-2 py-1 text-xs font-bold uppercase text-white ${badgeClass}`}>{tipo}</span>
        </div>

        <p className="text-lg font-extrabold text-slate-900">{formatCurrency(anuncio?.valor || 0)}</p>

        <div className="flex items-center justify-between text-sm text-slate-600">
          <span>{anuncio?.criadoPor?.nomeCompleto || "Anunciante"}</span>
          <span className="inline-flex items-center gap-1 font-semibold">
            <Star size={14} className="fill-[#F39C12] text-[#F39C12]" /> {anuncio?.criadoPor?.mediaAvaliacoes ?? 0}
          </span>
        </div>

        <Link
          to={`/anuncio/${anuncio?._id}`}
          className="inline-flex w-full items-center justify-center rounded-lg bg-slate-900 px-3 py-2 text-sm font-semibold text-white transition hover:bg-slate-700"
        >
          Ver detalhes
        </Link>
      </div>
    </article>
  );
}
