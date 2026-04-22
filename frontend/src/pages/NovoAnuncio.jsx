import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { api } from "../services/api";
import toast from "react-hot-toast";
import { useAuth } from "../hooks/useAuth";

const maxImages = 5;

export default function NovoAnuncio() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const id = params.get("id");

  const [form, setForm] = useState({
    nomeInstrumento: "",
    tipo: "aluguel",
    descricao: "",
    valor: "",
    imagens: [],
  });

  useEffect(() => {
    if (!id) return;
    api.listAnuncios().then((items) => {
      const found = (items || []).find((x) => x._id === id);
      if (found) {
        setForm({
          nomeInstrumento: found.nomeInstrumento || "",
          tipo: found.tipo || "aluguel",
          descricao: found.descricao || "",
          valor: String(found.valor || ""),
          imagens: found.imagens || [],
        });
      }
    });
  }, [id]);

  const restantes = useMemo(() => Math.max(0, 500 - form.descricao.length), [form.descricao.length]);

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-6 lg:px-6">
      <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-extrabold text-slate-800">{id ? "Editar anuncio" : "Criar novo anuncio"}</h1>

        <form
          className="mt-5 space-y-4"
          onSubmit={async (e) => {
            e.preventDefault();
            const payload = {
              nomeInstrumento: form.nomeInstrumento,
              tipo: form.tipo,
              descricao: form.descricao,
              valor: Number(form.valor),
              imagens: form.imagens,
            };

            if (id) {
              await api.updateAnuncio(id, payload);
              toast.success("Anuncio atualizado");
            } else {
              await api.createAnuncio(payload);
              toast.success("Anuncio publicado");
            }
            navigate("/meus-anuncios");
          }}
        >
          <label className="block text-sm font-semibold text-slate-700">
            Nome do instrumento*
            <input value={form.nomeInstrumento} onChange={(e) => setForm((p) => ({ ...p, nomeInstrumento: e.target.value }))} required className="mt-1 h-11 w-full rounded-lg border border-slate-200 px-3" />
          </label>

          <div>
            <p className="mb-2 text-sm font-semibold text-slate-700">Tipo</p>
            <div className="inline-flex overflow-hidden rounded-lg border border-slate-200">
              {[
                ["aluguel", "Aluguel"],
                ["venda", "Venda"],
              ].map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setForm((p) => ({ ...p, tipo: value }))}
                  className={`px-4 py-2 text-sm font-semibold ${form.tipo === value ? "bg-[#4A90E2] text-white" : "bg-white text-slate-700"}`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <label className="block text-sm font-semibold text-slate-700">
            Descricao* ({restantes} caracteres)
            <textarea
              value={form.descricao}
              onChange={(e) => setForm((p) => ({ ...p, descricao: e.target.value.slice(0, 500) }))}
              required
              className="mt-1 h-28 w-full rounded-lg border border-slate-200 p-3"
            />
          </label>

          <label className="block text-sm font-semibold text-slate-700">
            Valor*
            <input type="number" min="1" step="0.01" value={form.valor} onChange={(e) => setForm((p) => ({ ...p, valor: e.target.value }))} required className="mt-1 h-11 w-full rounded-lg border border-slate-200 px-3" />
          </label>

          <div>
            <p className="mb-2 text-sm font-semibold text-slate-700">Imagens (maximo 5 URLs)</p>
            <div className="space-y-2">
              {form.imagens.map((img, idx) => (
                <div key={`${img}-${idx}`} className="flex items-center gap-2">
                  <input
                    value={img}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, imagens: p.imagens.map((x, i) => (i === idx ? e.target.value : x)) }))
                    }
                    className="h-10 flex-1 rounded-lg border border-slate-200 px-3 text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setForm((p) => ({ ...p, imagens: p.imagens.filter((_, i) => i !== idx) }))}
                    className="rounded-lg border border-slate-200 px-2 py-2 text-xs"
                  >
                    Remover
                  </button>
                </div>
              ))}
            </div>
            {form.imagens.length < maxImages && (
              <button
                type="button"
                onClick={() => setForm((p) => ({ ...p, imagens: [...p.imagens, ""] }))}
                className="mt-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700"
              >
                Adicionar imagem
              </button>
            )}
          </div>

          <div className="flex justify-end">
            <button type="submit" className="rounded-lg bg-[#2ECC71] px-5 py-2.5 text-sm font-bold text-white">
              Publicar
            </button>
          </div>
        </form>
      </article>
    </div>
  );
}
