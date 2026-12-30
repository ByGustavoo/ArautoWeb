import { forwardRef } from 'react';
import { UserPlus } from 'lucide-react';
import { Iniciais } from '@/components/ui/Iniciais';
import { AGORA_FICTICIO } from '@/mocks/relogio';
import { descreverOrigem } from '@/regras/usuarios';
import type { UsuarioDoSistemaResponseDTO } from '@/types/dto/usuario';
import { juntarClasses } from '@/utils/juntarClasses';
import styles from './Usuarios.module.css';

export const TopoDaFicha = forwardRef<HTMLHeadingElement, { usuario: UsuarioDoSistemaResponseDTO | null }>(
  function TopoDaFicha({ usuario }, ref) {
    return (
      <header className={styles.topo}>
        {usuario ? <Iniciais nome={usuario.nome} grande /> : <Iniciais icone={UserPlus} grande />}
        <div>
          <h2 ref={ref} tabIndex={-1}>
            {usuario ? usuario.nome : 'Novo usuário'}
          </h2>
          <p>{usuario ? descreverOrigem(usuario, AGORA_FICTICIO) : 'Depois de criar, o nome aparece na tela de entrada'}</p>
        </div>
        {usuario ? (
          <span className={juntarClasses(styles.selo, usuario.ativo && styles.ativo)}>
            {usuario.ativo ? 'Ativo' : 'Desativado'}
          </span>
        ) : null}
      </header>
    );
  },
);
