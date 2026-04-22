import { useState } from "react";
import { Star } from "lucide-react";

const questions = [
  { key: "cuidouBemInstrumento", label: "Cuidou bem do instrumento?" },
  { key: "entregouNoPrazo", label: "Entregou no prazo?" },
  { key: "comunicacaoTranquila", label: "Comunicação foi tranquila?" },
];

export default function ModalAvaliacao({ open, onClose, onSubmit, aluguelId, avaliadoId }) {
  const [nota, setNota] = useState(5);
  const [comentario, setComentario] = useState("");
  const [criterios, setCriterios] = useState({
    cuidouBemInstrumento: true,
    entregouNoPrazo: true,
    comunicacaoTranquila: true,
  });

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-900/40 p-4">
      <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl">
        <h3 className="text-xl font-bold text-slate-800">Enviar avaliação</h3>
        <p className="mt-1 text-sm text-slate-500">Ajude outros estudantes com sua experiência.</p>

        <div className="mt-4 flex items-center gap-2">
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} type="button" onClick={() => setNota(n)}>
              <Star size={26} className={n <= nota ? "fill-[#F39C12] text-[#F39C12]" : "text-slate-300"} />
            </button>
          ))}
        </div>

        <textarea
          className="mt-4 h-28 w-full rounded-xl border border-slate-200 p-3 text-sm outline-none focus:border-[#4A90E2]"
          placeholder="Escreva um comentário"
          value={comentario}
          onChange={(e) => setComentario(e.target.value)}
        />

        <div className="mt-4 space-y-3">
          {questions.map((q) => (
            <div key={q.key} className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2">
              <p className="text-sm font-medium text-slate-700">{q.label}</p>
              <button
                type="button"
                onClick={() => setCriterios((prev) => ({ ...prev, [q.key]: !prev[q.key] }))}
                className={`rounded-full px-3 py-1 text-xs font-bold ${criterios[q.key] ? "bg-[#2ECC71] text-white" : "bg-slate-200 text-slate-700"}`}
              >
                {criterios[q.key] ? "Sim" : "Não"}
              </button>
            </div>
          ))}
        </div>

        <div className="mt-5 flex justify-end gap-2">
          <button type="button" onClick={onClose} className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700">
            Cancelar
          </button>
          <button
            type="button"
            onClick={() => onSubmit({ aluguelId, avaliadoId, nota, comentario, criterios })}
            className="rounded-lg bg-[#4A90E2] px-4 py-2 text-sm font-semibold text-white"
          >
            Enviar avaliação
          </button>
        </div>
      </div>
    </div>
  );
}
