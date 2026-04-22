import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import CardAnuncio from "../components/CardAnuncio";
import FilterSidebar from "../components/FilterSidebar";
import { api } from "../services/api";

const initialFilters = {
  tipo: "todos",
  precoMax: 3000,
  avaliacaoMin: 0,
  ordenacao: "recentes",
};

export default function Explorar() {
  const [all, setAll] = useState([]);
  const [query, setQuery] = useState("");
  const [debounced, setDebounced] = useState("");
  const [filters, setFilters] = useState(initialFilters);

  useEffect(() => {
    api.listAnuncios().then(setAll).catch(() => setAll([]));
  }, []);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(query), 350);
    return () => clearTimeout(t);
  }, [query]);

  const items = useMemo(() => {
    let list = [...all];

    if (debounced) {
      list = list.filter((a) => [a.nomeInstrumento, a.descricao, a.tipo].join(" ").toLowerCase().includes(debounced.toLowerCase()));
    }

    if (filters.tipo !== "todos") {
      list = list.filter((a) => String(a.tipo).toLowerCase() === filters.tipo);
    }

    list = list.filter((a) => Number(a.valor || 0) <= filters.precoMax);
    list = list.filter((a) => Number(a.criadoPor?.mediaAvaliacoes || 0) >= filters.avaliacaoMin);

    if (filters.ordenacao === "menor_preco") {
      list.sort((a, b) => Number(a.valor || 0) - Number(b.valor || 0));
    } else if (filters.ordenacao === "maior_avaliacao") {
      list.sort((a, b) => Number(b.criadoPor?.mediaAvaliacoes || 0) - Number(a.criadoPor?.mediaAvaliacoes || 0));
    } else {
      list.sort((a, b) => new Date(b.dataCriacao || b.createdAt) - new Date(a.dataCriacao || a.createdAt));
    }

    return list;
  }, [all, debounced, filters]);

  return (
    <div className="mx-auto grid w-full max-w-7xl gap-6 px-4 py-6 lg:grid-cols-[280px_1fr] lg:px-6">
      <div className="lg:sticky lg:top-24 lg:h-fit">
        <FilterSidebar
          filters={filters}
          onChange={(next) => setFilters((prev) => ({ ...prev, ...next }))}
          onClear={() => setFilters(initialFilters)}
        />
      </div>

      <section className="space-y-5">
        <div className="rounded-xl border border-slate-200 bg-white p-3 shadow-sm">
          <div className="flex items-center gap-2 rounded-lg border border-slate-200 px-3">
            <Search size={16} className="text-slate-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="h-11 w-full border-0 text-sm outline-none"
              placeholder="Buscar em tempo real"
            />
          </div>
        </div>

        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-extrabold text-slate-800">Explorar anuncios</h1>
          <p className="text-sm text-slate-500">{items.length} resultados</p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {items.map((anuncio) => (
            <CardAnuncio key={anuncio._id} anuncio={anuncio} />
          ))}
        </div>
      </section>
    </div>
  );
}
