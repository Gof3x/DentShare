import { useEffect, useState } from "react";
import { api } from "../services/api";

export function useChat() {
  const [conversas, setConversas] = useState([]);
  const [conversaAtiva, setConversaAtiva] = useState(null);
  const [mensagens, setMensagens] = useState([]);

  const carregarConversas = async () => {
    try {
      const data = await api.minhasConversas();
      setConversas(data || []);
      if (!conversaAtiva && data?.length) {
        setConversaAtiva(data[0]);
      }
    } catch {
      setConversas([]);
    }
  };

  const carregarMensagens = async (conversaId) => {
    if (!conversaId) return;
    const data = await api.mensagensConversa(conversaId);
    setMensagens(data || []);
  };

  const enviarMensagem = async ({ conversaId, conteudo }) => {
    await api.enviarMensagem({ conversaId, conteudo });
    await carregarMensagens(conversaId);
    await carregarConversas();
  };

  useEffect(() => {
    carregarConversas();
  }, []);

  useEffect(() => {
    if (conversaAtiva?._id) {
      carregarMensagens(conversaAtiva._id);
    }
  }, [conversaAtiva?._id]);

  return {
    conversas,
    conversaAtiva,
    setConversaAtiva,
    mensagens,
    enviarMensagem,
    carregarConversas,
    carregarMensagens,
  };
}
