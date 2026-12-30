import { forwardRef } from 'react';
import type { ButtonHTMLAttributes, MouseEvent, ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { juntarClasses } from '@/utils/juntarClasses';
import { IndicadorGiratorio } from './Carregamento';
import styles from './Botao.module.css';

type VarianteBotao = 'primary' | 'secondary' | 'ghost' | 'danger' | 'positive';
type TamanhoBotao = 'sm' | 'md' | 'lg' | 'xl';

const TAMANHO_DO_ICONE: Record<TamanhoBotao, number> = { sm: 16, md: 16, lg: 17, xl: 22 };

interface BotaoProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variante?: VarianteBotao;
  tamanho?: TamanhoBotao;
  icone?: LucideIcon;
  iconeNoFim?: boolean;
  carregando?: boolean;
  larguraTotal?: boolean;
  children?: ReactNode;
}

export const Botao = forwardRef<HTMLButtonElement, BotaoProps>(function Botao(
  {
    variante = 'primary',
    tamanho = 'md',
    icone: Icone,
    iconeNoFim = false,
    carregando = false,
    larguraTotal = false,
    className,
    children,
    type = 'button',
    onClick,
    ...rest
  },
  ref,
) {
  const tamanhoIcone = TAMANHO_DO_ICONE[tamanho];
  const desenhoDoIcone =
    Icone && !carregando ? <Icone size={tamanhoIcone} strokeWidth={2} aria-hidden="true" /> : null;

  const aoClicar = (evento: MouseEvent<HTMLButtonElement>) => {
    if (carregando) {
      evento.preventDefault();
      return;
    }
    onClick?.(evento);
  };

  return (
    <button
      ref={ref}
      type={type}
      className={juntarClasses(
        styles.button,
        styles[variante],
        styles[tamanho],
        larguraTotal && styles.fullWidth,
        !children && styles.iconOnly,
        className,
      )}
      aria-disabled={carregando || undefined}
      onClick={aoClicar}
      {...rest}
    >
      {carregando ? <IndicadorGiratorio tamanho={tamanhoIcone} /> : null}
      {iconeNoFim ? null : desenhoDoIcone}
      {children}
      {iconeNoFim ? desenhoDoIcone : null}
    </button>
  );
});
