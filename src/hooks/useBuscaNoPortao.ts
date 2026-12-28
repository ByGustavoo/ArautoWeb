import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { caminhoDaConsulta } from '@/routes/caminhos';

export function useBuscaNoPortao(buscaAtual = '') {
  const navegar = useNavigate();
  const [busca, setBusca] = useState(buscaAtual);
  const campo = useRef<HTMLInputElement>(null);

  useEffect(() => setBusca(buscaAtual), [buscaAtual]);

  const enviar = (evento: FormEvent) => {
    evento.preventDefault();
    const termo = busca.trim();
    if (termo) navegar(caminhoDaConsulta(termo));
    else campo.current?.focus();
  };

  return { busca, setBusca, campo, enviar };
}
