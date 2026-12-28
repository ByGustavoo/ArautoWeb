import { useState } from 'react';

export function useEnvio() {
  const [enviando, setEnviando] = useState(false);
  const [falhou, setFalhou] = useState(false);

  const enviar = async (acao: () => Promise<void>) => {
    if (enviando) return;
    setEnviando(true);
    setFalhou(false);
    try {
      await acao();
    } catch {
      setFalhou(true);
    } finally {
      setEnviando(false);
    }
  };

  return { enviando, falhou, enviar };
}
