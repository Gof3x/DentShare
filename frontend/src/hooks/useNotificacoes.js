import { useContext } from "react";
import { NotificacaoContext } from "../context/NotificacaoContext";

export function useNotificacoes() {
  return useContext(NotificacaoContext);
}
