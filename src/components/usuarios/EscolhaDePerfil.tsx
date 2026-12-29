import { useId } from 'react';
import { Check } from 'lucide-react';
import type { PerfilUsuario } from '@/types/dto/usuario';
import styles from './Usuarios.module.css';

const PERFIS: { valor: PerfilUsuario; nome: string; explicacao: string }[] = [
  {
    valor: 'PORTEIRO',
    nome: 'Porteiro',
    explicacao: 'Consulta, registra entradas e encomendas e autoriza visitantes.',
  },
  {
    valor: 'SINDICO',
    nome: 'Síndico',
    explicacao: 'Faz tudo do porteiro e também bloqueia, cadastra e vê relatórios.',
  },
];

interface EscolhaDePerfilProps {
  valor: PerfilUsuario;
  travado: boolean;
  aoMudar: (perfil: PerfilUsuario) => void;
}

export function EscolhaDePerfil({ valor, travado, aoMudar }: EscolhaDePerfilProps) {
  const grupo = useId();

  return (
    <div className={styles.grupo} role="radiogroup" aria-labelledby={`${grupo}-rotulo`}>
      <p className={styles.rotulo} id={`${grupo}-rotulo`}>
        Perfil
      </p>
      <div className={styles.perfis}>
        {PERFIS.map(({ valor: perfil, nome, explicacao }) => (
          <label key={perfil} className={styles.perfil}>
            <input
              type="radio"
              name={grupo}
              checked={valor === perfil}
              disabled={travado && valor !== perfil}
              aria-describedby={`${grupo}-${perfil}`}
              aria-label={nome}
              onChange={() => aoMudar(perfil)}
            />
            <span className={styles.circulo}>
              {valor === perfil ? <Check size={13} strokeWidth={2.5} aria-hidden="true" /> : null}
            </span>
            <span>
              <strong>{nome}</strong>
              <span id={`${grupo}-${perfil}`}>{explicacao}</span>
            </span>
          </label>
        ))}
      </div>
    </div>
  );
}
