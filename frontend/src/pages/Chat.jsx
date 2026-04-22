import { useEffect } from "react";
import { useSearchParams } from "react-router-dom";
import ChatWindow from "../components/ChatWindow";
import { useAuth } from "../hooks/useAuth";
import { useChat } from "../hooks/useChat";
import { api } from "../services/api";
import { formatDateTime, initials } from "../utils/formatters";

export default function Chat() {
  const { user } = useAuth();
  const { conversas, conversaAtiva, setConversaAtiva, mensagens, enviarMensagem, carregarConversas } = useChat();
  const [params] = useSearchParams();

  useEffect(() => {
    const outroUsuarioId = params.get("user");
    const anuncioId = params.get("anuncio");

    if (!outroUsuarioId || !user?._id) return;

    api
      .iniciarConversa({ outroUsuarioId, anuncioId: anuncioId || null })
      .then((data) => {
        if (data?.conversa) {
          setConversaAtiva(data.conversa);
          carregarConversas();
        }
      })
      .catch(() => {});
  }, [params, user?._id]);

  return (
    <div className="mx-auto grid w-full max-w-7xl gap-4 px-4 py-6 lg:grid-cols-[330px_1fr] lg:px-6">
      <aside className="h-[65vh] overflow-y-auto rounded-xl border border-slate-200 bg-white">
        <div className="border-b border-slate-100 p-3">
          <h2 className="text-lg font-bold text-slate-800">Conversas</h2>
        </div>
        <div className="space-y-1 p-2">
          {conversas.map((conv) => {
            const ativo = conversaAtiva?._id === conv._id;
            const outro = (conv.participantes || []).find((p) => p?._id !== user?._id) || conv.participantes?.[0];
            return (
              <button
                key={conv._id}
                type="button"
                onClick={() => setConversaAtiva(conv)}
                className={`w-full rounded-lg p-3 text-left transition ${ativo ? "bg-[#4A90E2] text-white" : "hover:bg-slate-50"}`}
              >
                <div className="flex items-start gap-3">
                  <div className={`mt-1 flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold ${ativo ? "bg-white/20" : "bg-[#ECF0F1] text-slate-700"}`}>
                    {initials(outro?.nomeCompleto || "U")}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{outro?.nomeCompleto || "Usuario"}</p>
                    <p className={`truncate text-xs ${ativo ? "text-blue-100" : "text-slate-500"}`}>{conv.ultimaMensagem?.conteudo || conv.ultimaMensagem?.texto || "Sem mensagens"}</p>
                    <p className={`mt-1 text-[11px] ${ativo ? "text-blue-100" : "text-slate-400"}`}>{formatDateTime(conv.ultimaMensagem?.data || conv.updatedAt)}</p>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </aside>

      <ChatWindow
        conversaAtiva={conversaAtiva}
        mensagens={mensagens}
        meuId={user?._id}
        onEnviar={(conteudo) => enviarMensagem({ conversaId: conversaAtiva._id, conteudo })}
      />
    </div>
  );
}
