import { useState } from 'react';
import { UserPlus } from 'lucide-react';
import { AvisoDeFalha } from '@/components/consulta/AvisoDeFalha';
import { Botao } from '@/components/ui/Botao';
import { useEnvio } from '@/hooks/useEnvio';
import { useFormularioDeUsuario } from '@/hooks/useFormularioDeUsuario';
import { USUARIO_VAZIO, prepararUsuario, sugerirUsuario } from '@/regras/usuarios';
import type { FormularioDeUsuario } from '@/regras/usuarios';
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
  const [digitouUsuario, setDigitouUsuario] = useState(false);
  const { formulario } = controle;

  const mudar = (mudanca: Partial<FormularioDeUsuario>) => {
    if (mudanca.usuario !== undefined) setDigitouUsuario(mudanca.usuario !== '');
    const sugerido =
      mudanca.nome !== undefined && !digitouUsuario ? { usuario: sugerirUsuario(mudanca.nome) } : undefined;
    controle.mudar({ ...mudanca, ...sugerido });
  };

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
      <CamposDoUsuario
        controle={{ ...controle, mudar }}
        focarNoNome
        dicaDoUsuario={formulario.usuario && !digitouUsuario ? 'Criado a partir do nome' : undefined}
      />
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
