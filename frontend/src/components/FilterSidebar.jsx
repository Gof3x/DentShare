export default function FilterSidebar({ filters, onChange, onClear }) {
  return (
    <aside className="space-y-4 rounded-xl border border-slate-200 bg-white p-4">
      <h3 className="text-sm font-bold uppercase tracking-wide text-slate-500">Filtros</h3>

      <div>
        <p className="mb-2 text-sm font-semibold text-slate-700">Tipo</p>
        <div className="space-y-2 text-sm text-slate-700">
          <label className="flex items-center gap-2">
            <input type="radio" checked={filters.tipo === "todos"} onChange={() => onChange({ tipo: "todos" })} /> Todos
          </label>
          <label className="flex items-center gap-2">
            <input type="radio" checked={filters.tipo === "aluguel"} onChange={() => onChange({ tipo: "aluguel" })} /> Aluguel
          </label>
          <label className="flex items-center gap-2">
            <input type="radio" checked={filters.tipo === "venda"} onChange={() => onChange({ tipo: "venda" })} /> Venda
          </label>
        </div>
      </div>

      <div>
        <p className="mb-2 text-sm font-semibold text-slate-700">Faixa de preço até R$ {filters.precoMax}</p>
        <input
          type="range"
          min="20"
          max="3000"
          step="10"
          value={filters.precoMax}
          onChange={(e) => onChange({ precoMax: Number(e.target.value) })}
          className="w-full accent-[#4A90E2]"
        />
      </div>

      <div>
        <p className="mb-2 text-sm font-semibold text-slate-700">Avaliação mínima</p>
        <select
          value={filters.avaliacaoMin}
          onChange={(e) => onChange({ avaliacaoMin: Number(e.target.value) })}
          className="h-10 w-full rounded-lg border border-slate-200 px-2 text-sm"
        >
          <option value={0}>Todas</option>
          <option value={3}>3 estrelas</option>
          <option value={4}>4 estrelas</option>
          <option value={5}>5 estrelas</option>
        </select>
      </div>

      <div>
        <p className="mb-2 text-sm font-semibold text-slate-700">Ordenar por</p>
        <select
          value={filters.ordenacao}
          onChange={(e) => onChange({ ordenacao: e.target.value })}
          className="h-10 w-full rounded-lg border border-slate-200 px-2 text-sm"
        >
          <option value="recentes">Mais recentes</option>
          <option value="menor_preco">Menor preço</option>
          <option value="maior_avaliacao">Maior avaliação</option>
        </select>
      </div>

      <button type="button" onClick={onClear} className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700">
        Limpar filtros
      </button>
    </aside>
  );
}
