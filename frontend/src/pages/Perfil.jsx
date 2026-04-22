import { useEffect, useMemo, useState } from "react";
import { CalendarDays, MessageCircleMore, PencilLine, Phone } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { api } from "../services/api";
import { formatDate } from "../utils/formatters";

const tabs = [
  ["sobre", "Sobre"],
  ["anuncios", "Meus Anuncios"],
  ["meus-alugueis", "Meus Alugueis"],
  ["locador", "Alugueis dos meus instrumentos"],
  ["historico", "Historico Completo"],
  ["avaliacoes", "Avaliacoes Recebidas"],
];

export default function Perfil() {
  const { user, refreshProfile, setUser } = useAuth();
  const [params, setParams] = useSearchParams();
  const tab = params.get("tab") || "sobre";
  const [profile, setProfile] = useState(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ nomeCompleto: "", telefoneWhatsapp: "", cursoSemestre: "", fotoPerfilUrl: "" });

  useEffect(() => {
    if (!user?._id) return;
    api.getProfile(user._id).then((data) => {
      setProfile(data);
      setForm({
        nomeCompleto: data?.usuario?.nomeCompleto || "",
        telefoneWhatsapp: data?.usuario?.telefoneWhatsapp || "",
        cursoSemestre: data?.usuario?.cursoSemestre || "",
        fotoPerfilUrl: data?.usuario?.fotoPerfilUrl || "",
      });
    });
  }, [user?._id]);

  const timeline = useMemo(() => {
    if (!profile) return [];
    return [...(profile.alugueisComoLocatario || []), ...(profile.alugueisComoLocador || [])].sort(
      (a, b) => new Date(b.createdAt || b.dataInicio) - new Date(a.createdAt || a.dataInicio)
    );
  }, [profile]);

  const updateProfile = async () => {
    await api.updateProfile(user._id, form);
    setUser((prev) => ({ ...prev, ...form }));
    await refreshProfile();
    setEditing(false);
  };

  return (
    <div className="mx-auto w-full max-w-7xl space-y-5 px-4 py-6 lg:px-6">
      <div className="flex flex-wrap gap-2">
        {tabs.map(([value, label]) => (
          <button
            key={value}
            type="button"
            onClick={() => setParams({ tab: value })}
            className={`rounded-lg px-3 py-2 text-sm font-semibold ${tab === value ? "bg-[#4A90E2] text-white" : "bg-white text-slate-700 border border-slate-200"}`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "sobre" && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-2xl font-extrabold text-slate-800">Perfil do usuario</h1>
            <button type="button" onClick={() => setEditing((v) => !v)} className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700">
              <PencilLine size={16} /> Editar perfil
            </button>
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-[180px_1fr]">
            <div className="space-y-3">
              <div className="h-40 w-40 overflow-hidden rounded-xl bg-slate-100">
                {form.fotoPerfilUrl ? <img src={form.fotoPerfilUrl} alt="perfil" className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center text-slate-400">Sem foto</div>}
              </div>
              {editing && (
                <input value={form.fotoPerfilUrl} onChange={(e) => setForm((p) => ({ ...p, fotoPerfilUrl: e.target.value }))} placeholder="URL da foto" className="h-10 w-full rounded-lg border border-slate-200 px-3 text-sm" />
              )}
            </div>

            <div className="grid gap-3">
              <label className="text-sm font-semibold text-slate-700">
                Nome completo
                <input disabled={!editing} value={form.nomeCompleto} onChange={(e) => setForm((p) => ({ ...p, nomeCompleto: e.target.value }))} className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3" />
              </label>
              <label className="text-sm font-semibold text-slate-700">
                Curso/Semestre
                <input disabled={!editing} value={form.cursoSemestre} onChange={(e) => setForm((p) => ({ ...p, cursoSemestre: e.target.value }))} className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3" />
              </label>
              <label className="text-sm font-semibold text-slate-700">
                Telefone
                <input disabled={!editing} value={form.telefoneWhatsapp} onChange={(e) => setForm((p) => ({ ...p, telefoneWhatsapp: e.target.value }))} className="mt-1 h-10 w-full rounded-lg border border-slate-200 px-3" />
              </label>

              <div className="grid gap-2 rounded-xl bg-[#F5F7FA] p-4 text-sm text-slate-600 md:grid-cols-3">
                <p className="inline-flex items-center gap-2"><Phone size={14} /> WhatsApp: {profile?.usuario?.telefoneWhatsapp || "-"}</p>
                <p className="inline-flex items-center gap-2"><CalendarDays size={14} /> Cadastro: {formatDate(profile?.usuario?.dataCadastro)}</p>
                <p className="inline-flex items-center gap-2"><MessageCircleMore size={14} /> Media: {profile?.usuario?.mediaAvaliacoes ?? 0} ★</p>
              </div>

              {editing && (
                <div>
                  <button type="button" onClick={updateProfile} className="rounded-lg bg-[#2ECC71] px-4 py-2 text-sm font-bold text-white">Salvar</button>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {tab === "anuncios" && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold text-slate-800">Meus anuncios</h2>
          <div className="mt-3 space-y-2">
            {(profile?.anunciosCriados || []).map((a) => (
              <div key={a._id} className="rounded-lg border border-slate-200 p-3 text-sm text-slate-700">{a.nomeInstrumento} • {a.tipo} • R$ {a.valor}</div>
            ))}
          </div>
        </section>
      )}

      {tab === "meus-alugueis" && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold text-slate-800">Meus alugueis</h2>
          <div className="mt-3 space-y-2">
            {(profile?.alugueisComoLocatario || []).map((a) => (
              <div key={a._id} className="rounded-lg border border-slate-200 p-3 text-sm text-slate-700">{a.anuncio?.nomeInstrumento} • {a.status} • {formatDate(a.dataFimPrevista)}</div>
            ))}
          </div>
        </section>
      )}

      {tab === "locador" && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold text-slate-800">Alugueis dos meus instrumentos</h2>
          <div className="mt-3 space-y-2">
            {(profile?.alugueisComoLocador || []).map((a) => (
              <div key={a._id} className="rounded-lg border border-slate-200 p-3 text-sm text-slate-700">{a.anuncio?.nomeInstrumento} • {a.locatario?.nomeCompleto} • {a.status}</div>
            ))}
          </div>
        </section>
      )}

      {tab === "historico" && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold text-slate-800">Historico completo</h2>
          <div className="mt-3 space-y-2">
            {timeline.map((t) => (
              <div key={t._id} className="rounded-lg border border-slate-200 p-3 text-sm text-slate-700">{formatDate(t.createdAt || t.dataInicio)} • {t.anuncio?.nomeInstrumento} • {t.status}</div>
            ))}
          </div>
        </section>
      )}

      {tab === "avaliacoes" && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-xl font-bold text-slate-800">Avaliacoes recebidas</h2>
          <div className="mt-3 space-y-3">
            {(profile?.avaliacoesRecebidas || []).map((r) => (
              <article key={r._id} className="rounded-lg border border-slate-200 p-3">
                <p className="text-sm font-semibold text-slate-800">{r.avaliador?.nomeCompleto}</p>
                <p className="text-xs text-slate-500">Nota: {r.nota} ★ • {formatDate(r.data)}</p>
                <p className="mt-1 text-sm text-slate-600">{r.comentario || "Sem comentario"}</p>
                <p className="mt-1 text-xs text-slate-500">
                  Criterios: cuidou bem ({r.criterios?.cuidouBemInstrumento ? "sim" : "nao"}), entregou no prazo ({r.criterios?.entregouNoPrazo ? "sim" : "nao"}), comunicacao ({r.criterios?.comunicacaoTranquila ? "sim" : "nao"})
                </p>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
