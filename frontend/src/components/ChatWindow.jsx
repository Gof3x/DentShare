import { useEffect, useMemo, useRef, useState } from "react";
import { SendHorizonal } from "lucide-react";
import { formatDateTime, initials } from "../utils/formatters";

export default function ChatWindow({ conversaAtiva, mensagens = [], onEnviar, meuId }) {
  const [texto, setTexto] = useState("");
  const [digitando, setDigitando] = useState(false);
  const endRef = useRef(null);

  const outroUsuario = useMemo(() => {
    const usuarios = conversaAtiva?.participantes || [];
    return usuarios.find((u) => u?._id !== meuId) || usuarios[0];
  }, [conversaAtiva, meuId]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [mensagens]);

  if (!conversaAtiva) {
    return <div className="flex h-[65vh] items-center justify-center text-slate-400">Selecione uma conversa</div>;
  }

  return (
    <div className="flex h-[65vh] flex-col overflow-hidden rounded-xl border border-slate-200 bg-white">
      <header className="flex items-center gap-3 border-b border-slate-100 px-4 py-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#ECF0F1] text-xs font-bold text-slate-700">
          {initials(outroUsuario?.nomeCompleto || "U")}
        </div>
        <div>
          <p className="font-semibold text-slate-800">{outroUsuario?.nomeCompleto || "Usuário"}</p>
          <p className="text-xs text-slate-500">Sobre: {conversaAtiva?.anuncio?.nomeInstrumento || "Instrumento"}</p>
        </div>
      </header>

      <div className="flex-1 space-y-3 overflow-y-auto bg-[#F5F7FA] p-4">
        {mensagens.map((msg) => {
          const minha = (msg?.remetente?._id || msg?.remetente) === meuId;
          return (
            <div key={msg._id} className={`flex ${minha ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[78%] rounded-2xl px-3 py-2 text-sm ${minha ? "bg-[#2ECC71] text-white" : "bg-white text-slate-700"}`}>
                <p>{msg?.conteudo}</p>
                <p className={`mt-1 text-[11px] ${minha ? "text-emerald-100" : "text-slate-400"}`}>{formatDateTime(msg?.dataEnvio || msg?.createdAt)}</p>
              </div>
            </div>
          );
        })}
        {digitando && <p className="text-xs text-slate-500">digitando...</p>}
        <div ref={endRef} />
      </div>

      <footer className="border-t border-slate-100 px-3 py-3">
        <form
          className="flex items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            if (!texto.trim()) return;
            onEnviar(texto.trim());
            setTexto("");
            setDigitando(false);
          }}
        >
          <input
            value={texto}
            onChange={(e) => {
              setTexto(e.target.value);
              setDigitando(Boolean(e.target.value));
            }}
            placeholder="Digite sua mensagem..."
            className="h-11 flex-1 rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-[#4A90E2]"
          />
          <button className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#4A90E2] text-white">
            <SendHorizonal size={18} />
          </button>
        </form>
      </footer>
    </div>
  );
}
