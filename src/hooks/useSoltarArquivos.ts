import { useEffect, useRef, useState } from 'react';

function trazArquivos(evento: DragEvent): boolean {
  return Boolean(evento.dataTransfer?.types.includes('Files'));
}

export function useSoltarArquivos(aoSoltar: (arquivos: File[]) => void): boolean {
  const [arrastando, setArrastando] = useState(false);
  const acao = useRef(aoSoltar);

  useEffect(() => {
    acao.current = aoSoltar;
  });

  useEffect(() => {
    const passar = (evento: DragEvent) => {
      if (!trazArquivos(evento)) return;
      evento.preventDefault();
      setArrastando(true);
    };
    const sair = (evento: DragEvent) => {
      if (evento.relatedTarget === null) setArrastando(false);
    };
    const soltar = (evento: DragEvent) => {
      if (!trazArquivos(evento)) return;
      evento.preventDefault();
      setArrastando(false);
      acao.current([...(evento.dataTransfer?.files ?? [])]);
    };
    window.addEventListener('dragover', passar);
    window.addEventListener('dragleave', sair);
    window.addEventListener('drop', soltar);
    return () => {
      window.removeEventListener('dragover', passar);
      window.removeEventListener('dragleave', sair);
      window.removeEventListener('drop', soltar);
    };
  }, []);

  return arrastando;
}
