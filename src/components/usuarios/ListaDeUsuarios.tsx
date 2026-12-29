import { Iniciais } from '@/components/ui/Iniciais';
import { AGORA_FICTICIO } from '@/mocks/relogio';
import { descreverAcesso } from '@/regras/usuarios';
import type { UsuarioDoSistemaResponseDTO } from '@/types/dto/usuario';
import styles from './Usuarios.module.css';

interface ListaDeUsuariosProps {
  usuarios: UsuarioDoSistemaResponseDTO[];
  idEscolhido: string | null;
  aoEscolher: (id: string) => void;
}

export function ListaDeUsuarios({ usuarios, idEscolhido, aoEscolher }: ListaDeUsuariosProps) {
  return (
    <ul className={styles.lista}>
      {usuarios.map(({ id, nome, cargo, ativo, ultimoAcesso }) => (
        <li key={id}>
          <button
            type="button"
            className={styles.pessoa}
            aria-current={id === idEscolhido || undefined}
            onClick={() => aoEscolher(id)}
          >
            <Iniciais nome={nome} />
            <span className={styles.quem}>
              <strong>{nome}</strong>
              <span>
                {cargo}, {descreverAcesso(ultimoAcesso, AGORA_FICTICIO)}
              </span>
            </span>
            {ativo ? null : <span className={styles.selo}>Desativado</span>}
          </button>
        </li>
      ))}
    </ul>
  );
}
