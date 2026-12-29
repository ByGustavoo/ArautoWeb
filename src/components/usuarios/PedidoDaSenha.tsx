import { KeyRound } from 'lucide-react';
import { Botao } from '@/components/ui/Botao';
import { AGORA_FICTICIO } from '@/mocks/relogio';
import { primeiroNome } from '@/regras/passagemDeTurno';
import type { PedidoDeSenhaResponseDTO } from '@/types/dto/usuario';
import { escreverMomento } from '@/utils/datas';
import { juntarClasses } from '@/utils/juntarClasses';
import styles from './Usuarios.module.css';

interface PedidoDaSenhaProps {
  pedido: PedidoDeSenhaResponseDTO;
  travado: boolean;
  gerando: boolean;
  dispensando: boolean;
  aoGerar: () => void;
  aoDispensar: () => void;
}

export function PedidoDaSenha({ pedido, travado, gerando, dispensando, aoGerar, aoDispensar }: PedidoDaSenhaProps) {
  const nome = primeiroNome(pedido.nome);

  return (
    <div className={juntarClasses(styles.faixa, styles.pedido)} role="group" aria-label={`Pedido de senha de ${nome}`}>
      <KeyRound size={22} strokeWidth={2} aria-hidden="true" />
      <div className={styles.textoDaFaixa}>
        <strong>{nome} pediu uma nova senha</strong>
        <p>
          <span className={styles.momento}>{escreverMomento(pedido.em, AGORA_FICTICIO)}</span>, pela tela de entrada.
          Confirme com {nome} antes de gerar.
        </p>
      </div>
      <div className={styles.botoes}>
        <Botao
          variante="ghost"
          className={styles.cancelar}
          disabled={travado || gerando}
          carregando={dispensando}
          onClick={aoDispensar}
        >
          Dispensar
        </Botao>
        <Botao icone={KeyRound} disabled={travado || dispensando} carregando={gerando} onClick={aoGerar}>
          Gerar nova senha
        </Botao>
      </div>
    </div>
  );
}
