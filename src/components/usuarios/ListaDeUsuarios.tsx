import { KeyRound } from 'lucide-react';
import { Iniciais } from '@/components/ui/Iniciais';
import { AGORA_FICTICIO } from '@/mocks/relogio';
import { descreverAcesso } from '@/regras/usuarios';
import type { PedidoDeSenhaResponseDTO, UsuarioDoSistemaResponseDTO } from '@/types/dto/usuario';
import { juntarClasses } from '@/utils/juntarClasses';
import styles from './Usuarios.module.css';

interface ListaDeUsuariosProps {
  usuarios: UsuarioDoSistemaResponseDTO[];
  pedidosDeSenha: PedidoDeSenhaResponseDTO[];
  idEscolhido: string | null;
  aoEscolher: (id: string) => void;
}

export function ListaDeUsuarios({ usuarios, pedidosDeSenha, idEscolhido, aoEscolher }: ListaDeUsuariosProps) {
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
            {pedidosDeSenha.some(({ idUsuario }) => idUsuario === id) ? (
              <span className={juntarClasses(styles.selo, styles.pedindo)}>
                <KeyRound size={13} strokeWidth={2} aria-hidden="true" />
                Pediu senha
              </span>
            ) : null}
            {ativo ? null : <span className={styles.selo}>Desativado</span>}
          </button>
        </li>
      ))}
    </ul>
  );
}
