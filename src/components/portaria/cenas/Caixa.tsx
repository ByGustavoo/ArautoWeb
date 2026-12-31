interface CaixaProps {
  x: number;
  y: number;
  largura: number;
  altura: number;
  profundidade: number;
  etiqueta?: { x: number; y: number };
}

export function Caixa({ x, y, largura, altura, profundidade, etiqueta }: CaixaProps) {
  const inicioDaFita = largura * 0.41;
  const larguraDaFita = largura * 0.18;
  const dente = larguraDaFita / 4;
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M0 0L${profundidade} ${-profundidade}H${largura - profundidade}L${largura} 0Z`} fill="var(--papelao-claro)" />
      <path
        d={`M${inicioDaFita} 0L${largura * 0.43} ${-profundidade}H${largura * 0.57}L${largura * 0.59} 0Z`}
        fill="var(--fita-clara)"
      />
      <rect width={largura} height={altura} rx="2" fill="var(--papelao)" />
      <path d={`M${largura * 0.72} 0H${largura}V${altura}H${largura * 0.52}Z`} fill="var(--papelao-escuro)" opacity="0.55" />
      <rect width={largura} height="2.4" fill="var(--papelao-dobra)" opacity="0.45" />
      <path
        d={`M${inicioDaFita} 0h${larguraDaFita}v${altura * 0.36}l${-dente}-3-${dente} 3-${dente}-3-${dente} 3Z`}
        fill="var(--fita)"
      />
      {etiqueta && <Etiqueta {...etiqueta} />}
    </g>
  );
}

function Etiqueta({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect width="23" height="18.5" rx="1.5" fill="#fffaf0" />
      <path d="M3.5 5H19M3.5 9.3H13.5" stroke="var(--papelao-escuro)" strokeWidth="1.4" />
      <path d="M3.5 14.2h1M6.3 14.2h.6M8.7 14.2h2M13 14.2h1M16 14.2h2" stroke="var(--papelao-tinta)" strokeWidth="2.4" strokeLinecap="butt" />
    </g>
  );
}
