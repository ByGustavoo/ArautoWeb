import { useEffect, useRef } from 'react';
import { Ban, CircleCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Aviso } from '@/components/ui/Aviso';
import { Botao } from '@/components/ui/Botao';
import { caminhos } from '@/routes/caminhos';
import type { VisitaResponseDTO } from '@/types/dto/consulta';
import { formatarHora } from '@/utils/datas';
import { formatarUnidade } from '@/utils/formatarUnidade';
import { juntarClasses } from '@/utils/juntarClasses';
import styles from './Cracha.module.css';

interface RegistroConcluidoProps {
  registro: VisitaResponseDTO;
  aoRegistrarOutra?: () => void;
}

export function RegistroConcluido({ registro, aoRegistrarOutra }: RegistroConcluidoProps) {
  const navegar = useNavigate();
  const aviso = useRef<HTMLDivElement>(null);
  const { nome, dataHora, unidade, morador, negada } = registro;
  const hora = formatarHora(dataHora);
  const emPasso = Boolean(aoRegistrarOutra);

  useEffect(() => {
    aviso.current?.focus({ preventScroll: true });
    aviso.current?.scrollIntoView({ block: 'nearest' });
  }, []);

  return (
    <div className={juntarClasses(styles.acao, emPasso && styles.acaoInterna)}>
      {emPasso ? null : <h2>Registro feito</h2>}
      {negada ? (
        <Aviso ref={aviso} tom="negativo" icone={Ban} titulo="Registrado que não entrou" role="status">
          <p>
            A tentativa de <b>{nome}</b> ficou no histórico, às {hora}.
          </p>
        </Aviso>
      ) : (
        <Aviso ref={aviso} tom="positivo" icone={CircleCheck} titulo="Entrada registrada" role="status">
          <p>
            <b>{nome}</b> entrou às {hora}
            {unidade ? `, para a ${formatarUnidade(unidade)}` : ''}. Quem deixou entrar: {morador}.
          </p>
        </Aviso>
      )}
      <div className={styles.botoes}>
        <Botao tamanho="lg" larguraTotal={emPasso} onClick={() => navegar(caminhos.portaria)}>
          Voltar para a Portaria
        </Botao>
        {aoRegistrarOutra ? (
          <Botao variante="secondary" tamanho="lg" larguraTotal onClick={aoRegistrarOutra}>
            Registrar outra entrada
          </Botao>
        ) : null}
      </div>
    </div>
  );
}
