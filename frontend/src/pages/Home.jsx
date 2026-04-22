import { useEffect, useMemo, useState } from "react";
import { Brush, Search, ShoppingBag, Stethoscope, Syringe, Timer } from "lucide-react";
import CardAnuncio from "../components/CardAnuncio";
import { api } from "../services/api";
import { useAuth } from "../hooks/useAuth";

const categories = [
  { icon: Timer, label: "Aluguel" },
  { icon: ShoppingBag, label: "Venda" },
  { icon: Stethoscope, label: "Instrumentos de exame" },
  { icon: Syringe, label: "Materiais de consumo" },
];

const depoimentos = [
  {
    nome: "Ana Ribeiro",
    curso: "8o semestre",
    texto: "Consegui alugar um kit inteiro para pre-clinica em poucas horas.",
    nota: 5,
  },
  {
    nome: "Matheus Lima",
    curso: "6o semestre",
    texto: "A interface e simples e a conversa com os colegas ficou muito rapida.",
    nota: 5,
  },
  {
    nome: "Luiza Gomes",
    curso: "10o semestre",
    texto: "Vendi instrumentos que nao usava mais e ainda ajudei outros alunos.",
    nota: 4,
  },
];

export default function Home() {
  const { user } = useAuth();
  const [search, setSearch] = useState("");
  const [anuncios, setAnuncios] = useState([]);

  useEffect(() => {
    api.listAnuncios().then(setAnuncios).catch(() => setAnuncios([]));
  }, []);

  const destaques = useMemo(() => anuncios.slice(0, 6), [anuncios]);
  const paraVoce = useMemo(() => {
    if (!user) return anuncios.slice(0, 3);
    return anuncios.filter((a) => a.criadoPor?._id !== user._id).slice(0, 3);
  }, [anuncios, user]);

  const filtrados = useMemo(() => {
    if (!search) return destaques;
    return destaques.filter((item) =>
      [item.nomeInstrumento, item.descricao, item.tipo].join(" ").toLowerCase().includes(search.toLowerCase())
    );
  }, [destaques, search]);

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8 px-4 py-6 lg:px-6">
      <section className="overflow-hidden rounded-2xl bg-gradient-to-r from-[#4A90E2] to-[#2ECC71] p-8 text-white shadow-lg">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-white/80">DentShare</p>
        <h1 className="mt-3 max-w-2xl text-3xl font-extrabold leading-tight md:text-4xl">
          Alugue ou venda instrumentos odontologicos entre estudantes
        </h1>
        <div className="mt-6 flex max-w-2xl items-center rounded-xl bg-white p-2 shadow-md">
          <Search className="mx-2 text-slate-400" size={18} />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Pesquise por instrumento, marca, atividade..."
            className="h-11 flex-1 rounded-lg border-0 px-2 text-slate-700 outline-none"
          />
        </div>
      </section>

      <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {categories.map((cat) => (
          <article key={cat.label} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <cat.icon className="mb-2 text-[#4A90E2]" size={20} />
            <p className="text-sm font-semibold text-slate-700">{cat.label}</p>
          </article>
        ))}
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-800">Destaques</h2>
          <p className="text-sm text-slate-500">Ultimos anuncios publicados</p>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtrados.map((item) => (
            <CardAnuncio key={item._id} anuncio={item} />
          ))}
        </div>
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-800">Para voce</h2>
          <p className="text-sm text-slate-500">Baseado no seu uso recente</p>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {paraVoce.map((item) => (
            <CardAnuncio key={item._id} anuncio={item} />
          ))}
        </div>
      </section>

      <section>
        <div className="mb-4 flex items-center gap-2">
          <Brush className="text-[#2ECC71]" size={18} />
          <h2 className="text-xl font-bold text-slate-800">Depoimentos</h2>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {depoimentos.map((d) => (
            <article key={d.nome} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <p className="text-sm leading-relaxed text-slate-600">"{d.texto}"</p>
              <div className="mt-3 border-t border-slate-100 pt-3">
                <p className="font-semibold text-slate-800">{d.nome}</p>
                <p className="text-xs text-slate-500">{d.curso}</p>
                <p className="mt-1 text-xs font-bold text-[#F39C12]">{"★".repeat(d.nota)}</p>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
