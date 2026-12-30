import { useEffect, useRef } from 'react';
import { RotateCcw } from 'lucide-react';
import { AvisoDeFalha } from '@/components/consulta/AvisoDeFalha';
import { Botao } from '@/components/ui/Botao';
import { useEnvio } from '@/hooks/useEnvio';
import { primeiroNome } from '@/regras/passagemDeTurno';
import { cargoDo } from '@/regras/usuarios';
import type { UsuarioDoSistemaResponseDTO } from '@/types/dto/usuario';
import { TopoDaFicha } from './TopoDaFicha';
import styles from './Usuarios.module.css';

interface UsuarioDesativadoProps {
  usuario: UsuarioDoSistemaResponseDTO;
  focarAoAbrir: boolean;
  aoReativar: () => Promise<void>;
}

export function UsuarioDesativado({ usuario, focarAoAbrir, aoReativar }: UsuarioDesativadoProps) {
  const { enviando, falhou, enviar } = useEnvio();
  const titulo = useRef<HTMLHeadingElement>(null);
  const nome = primeiroNome(usuario.nome);

  useEffect(() => {
    if (focarAoAbrir) titulo.current?.focus({ preventScroll: true });
  }, [focarAoAbrir]);

  return (
    <div className={styles.ficha}>
      <TopoDaFicha ref={titulo} usuario={usuario} />
      <dl className={styles.dupla}>
        <div className={styles.fixo}>
          <dt>Nome completo</dt>
          <dd>{usuario.nome}</dd>
        </div>
        <div className={styles.fixo}>
          <dt>Usuário</dt>
          <dd>{usuario.usuario}</dd>
        </div>
      </dl>
      <div className={styles.caixa}>
        <div>
          <strong>{nome} não entra no sistema</strong>
          <p>
            Para voltar, reative e entregue uma senha nova. O perfil continua {cargoDo(usuario.perfil)}, e o que {nome} fez continua
            em Quem fez o quê.
          </p>
        </div>
      </div>
      <AvisoDeFalha falha={falhou ? { tipo: 'CONEXAO' } : null} />
      <div className={styles.rodape}>
        <Botao tamanho="lg" icone={RotateCcw} carregando={enviando} onClick={() => enviar(aoReativar)}>
          Reativar usuário
        </Botao>
      </div>
    </div>
  );
}
