import { CampoTexto } from '@/components/ui/CampoTexto';
import { Osso } from '@/components/ui/Esqueleto';
import { SeletorDeUnidade } from '@/components/ui/SeletorDeUnidade';
import type { TipoPessoa } from '@/types/dto/portaria';
import { Passo } from './Passo';
import { PERGUNTAS } from './TresPerguntas';
import styles from './Registro.module.css';

const EMPRESAS_CARREGANDO = [78, 82, 138, 98, 102, 88];

export function PerguntasCarregando({ tipo }: { tipo: TipoPessoa }) {
  const [quemE, paraOnde, quemLiberou] = PERGUNTAS;

  return (
    <>
      <Passo numero={1} titulo={quemE} dica={<Osso largura={254} />}>
        <CampoTexto rotulo="Nome completo" readOnly value="" />
        <CampoTexto rotulo="Placa" opcional placeholder="ABC1D23" readOnly value="" />
        {tipo === 'ENTREGADOR' ? (
          <div className={styles.empresas}>
            {EMPRESAS_CARREGANDO.map((largura) => (
              <Osso key={largura} largura={largura} altura={40} />
            ))}
          </div>
        ) : (
          <CampoTexto rotulo="RG ou CPF" opcional placeholder="Número do documento" readOnly value="" />
        )}
      </Passo>
      <Passo numero={2} titulo={paraOnde} dica={<Osso largura={186} />}>
        <SeletorDeUnidade
          idCampo="unidade-carregando"
          rotulo="Unidade de destino"
          unidades={[]}
          escolhida={null}
          aoEscolher={() => undefined}
        />
        <Osso largura="100%" altura={76} />
      </Passo>
      <Passo numero={3} titulo={quemLiberou} dica={<Osso largura={220} />}>
        <p className={styles.dica}>
          <Osso largura="92%" />
        </p>
        <div className={styles.botoes}>
          <Osso largura="100%" altura={52} />
          <Osso largura="100%" altura={52} />
        </div>
      </Passo>
    </>
  );
}
