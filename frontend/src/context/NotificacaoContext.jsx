import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api } from "../services/api";
import { AuthContext } from "./AuthContext";

export const NotificacaoContext = createContext(null);

export function NotificacaoProvider({ children }) {
  const { isAuthenticated } = useContext(AuthContext);
  const [items, setItems] = useState([]);
  const [naoLidas, setNaoLidas] = useState([]);

  const carregar = useCallback(async () => {
    if (!isAuthenticated) {
      setItems([]);
      setNaoLidas([]);
      return;
    }
    const data = await api.listNotificacoes();
    setItems(data.ultimas || []);
    setNaoLidas(data.naoLidas || []);
  }, [isAuthenticated]);

  const marcarLida = useCallback(async (id) => {
    await api.marcarNotificacaoLida(id);
    await carregar();
  }, [carregar]);

  const marcarTodas = useCallback(async () => {
    await api.marcarTodasNotificacoes();
    await carregar();
  }, [carregar]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const value = useMemo(
    () => ({ items, naoLidas, totalNaoLidas: naoLidas.length, carregar, marcarLida, marcarTodas }),
    [items, naoLidas, carregar, marcarLida, marcarTodas]
  );

  return <NotificacaoContext.Provider value={value}>{children}</NotificacaoContext.Provider>;
}
