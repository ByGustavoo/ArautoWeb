import { UserPlus } from 'lucide-react';
import { AvisoDeFalha } from '@/components/consulta/AvisoDeFalha';
import { Botao } from '@/components/ui/Botao';
import { useEnvio } from '@/hooks/useEnvio';
import { useFormularioDeUsuario } from '@/hooks/useFormularioDeUsuario';
import { USUARIO_VAZIO, prepararUsuario } from '@/regras/usuarios';
import type { GuardarUsuarioRequestDTO, UsuarioDoSistemaResponseDTO } from '@/types/dto/usuario';
import { CamposDoUsuario } from './CamposDoUsuario';
import { TopoDaFicha } from './TopoDaFicha';
import styles from './Usuarios.module.css';

interface NovoUsuarioProps {
  usuarios: UsuarioDoSistemaResponseDTO[];
  aoCriar: (dados: GuardarUsuarioRequestDTO) => Promise<void>;
  aoCancelar: () => void;
}

export function NovoUsuario({ usuarios, aoCriar, aoCancelar }: NovoUsuarioProps) {
  const controle = useFormularioDeUsuario(USUARIO_VAZIO, usuarios, null);
  const { enviando, falhou, enviar } = useEnvio();
  const { formulario } = controle;

  return (
    <form
      className={styles.ficha}
      noValidate
      onSubmit={(evento) => {
        evento.preventDefault();
        if (!enviando && controle.conferir()) enviar(() => aoCriar(prepararUsuario(formulario)));
      }}
    >
      <TopoDaFicha usuario={null} />
      <CamposDoUsuario controle={controle} focarNoNome />
      <AvisoDeFalha falha={falhou ? { tipo: 'CONEXAO' } : null} />
      <div className={styles.rodape}>
        <Botao type="submit" tamanho="lg" icone={UserPlus} carregando={enviando}>
          Criar usuário
        </Botao>
        <Botao variante="ghost" tamanho="lg" disabled={enviando} onClick={aoCancelar}>
          Cancelar
        </Botao>
      </div>
    </form>
  );
}
