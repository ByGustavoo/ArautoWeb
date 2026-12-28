import { Building2, Package, PackageCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Aviso } from '@/components/ui/Aviso';
import { Botao } from '@/components/ui/Botao';
import { descreverEncomenda } from '@/regras/encomendas';
import { descreverVeiculo } from '@/regras/moradia';
import { caminhoDaUnidade, caminhoDasEncomendas } from '@/routes/caminhos';
import type { PessoaConsultadaResponseDTO } from '@/types/dto/consulta';
import { formatarDiaMes } from '@/utils/datas';
import { formatarUnidade } from '@/utils/formatarUnidade';
import styles from './Cracha.module.css';

const juntar = (partes: string[]) => new Intl.ListFormat('pt-BR').format(partes);

export function AcaoMorador({ pessoa: { nome, destino, encomendas } }: { pessoa: PessoaConsultadaResponseDTO }) {
  const navegar = useNavigate();
  if (!destino) return null;

  const { unidade, veiculos, vagas, moradores } = destino;
  const outros = moradores.filter((morador) => morador.nome !== nome).map((morador) => morador.nome);
  const total = encomendas.length;
  const linhas = [
    { rotulo: veiculos.length > 1 ? 'Veículos' : 'Veículo', valor: juntar(veiculos.map(descreverVeiculo)) || 'Nenhum cadastrado' },
    { rotulo: vagas.length > 1 ? 'Vagas' : 'Vaga', valor: juntar(vagas) },
    { rotulo: outros.length === 1 ? 'Também mora' : 'Também moram', valor: juntar(outros) },
  ].filter(({ valor }) => valor);

  return (
    <div className={styles.acao}>
      <h2>Na portaria</h2>
      {total > 0 ? (
        <Aviso
          tom="destaque"
          icone={Package}
          titulo={`Tem ${total} ${total === 1 ? 'encomenda' : 'encomendas'} para retirar`}
        >
          {encomendas.map((encomenda) => (
            <p key={encomenda.id}>
              <b>{descreverEncomenda(encomenda)}</b>, que {encomenda.volumes === 1 ? 'chegou' : 'chegaram'} em{' '}
              {formatarDiaMes(encomenda.chegada)}.
            </p>
          ))}
        </Aviso>
      ) : (
        <Aviso tom="neutro" icone={Package} titulo="Nenhuma encomenda para retirar" />
      )}
      <dl className={styles.dados}>
        {linhas.map(({ rotulo, valor }) => (
          <div key={rotulo}>
            <dt>{rotulo}</dt>
            <dd>{valor}</dd>
          </div>
        ))}
      </dl>
      <div className={styles.botoes}>
        {total > 0 ? (
          <Botao tamanho="lg" icone={PackageCheck} onClick={() => navegar(caminhoDasEncomendas('entrega', encomendas[0]?.id))}>
            Entregar encomenda
          </Botao>
        ) : null}
        <Botao variante="secondary" tamanho="lg" icone={Building2} onClick={() => navegar(caminhoDaUnidade(unidade))}>
          Abrir a unidade {formatarUnidade(unidade)}
        </Botao>
      </div>
    </div>
  );
}
