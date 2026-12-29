interface SimboloMarcaProps {
  tamanho: number;
  emFundoEscuro?: boolean;
  className?: string;
}

export function SimboloMarca({ tamanho, emFundoEscuro = false, className }: SimboloMarcaProps) {
  const paleta = emFundoEscuro ? 'brand' : 'mark';

  return (
    <svg
      className={className}
      width={tamanho}
      height={tamanho}
      viewBox="0.97 -2.68 27.46 27.46"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M9.3 2l3.5-1.7h1.9c0 7.8-.4 14.3-1.4 19.8l-3.5 1.7h-1L10.2 2z" fill={`var(--${paleta}-ray-shade)`} />
      <path d="M11.2 2H9.3C9.3 9.5 6.8 16.5 1.5 21.8h8.3c1-5.5 1.4-12 1.4-19.8z" fill={`var(--${paleta}-ray)`} />
      <path d="M14.7 2l3.5-1.7h1.9c0 7.5 2.5 14.5 7.8 19.8l-3.5 1.7h-6L15.6 2z" fill={`var(--${paleta}-facet-shade)`} />
      <path d="M14.7 2h1.9c0 7.5 2.5 14.5 7.8 19.8h-8.3c-1-5.5-1.4-12-1.4-19.8z" fill={`var(--${paleta}-facet)`} />
    </svg>
  );
}
