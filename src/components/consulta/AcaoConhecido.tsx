import { useState } from 'react';
import { LogIn, X } from 'lucide-react';
import { Botao } from '@/components/ui/Botao';
import { useRegistroNaPortaria } from '@/hooks/useRegistroNaPortaria';
import { NINGUEM_ESCOLHIDO, pessoaEscolhida } from '@/regras/escolhaDePessoa';
import { validarQuemLiberou } from '@/regras/validacaoEntrada';
import type { PessoaConsultadaResponseDTO, VisitaResponseDTO } from '@/types/dto/consulta';
import { AvisoDeFalha } from './AvisoDeFalha';
import { ConfirmarComMorador } from './ConfirmarComMorador';
import { EntradaNegada } from './EntradaNegada';
import { dadosDaPessoa } from './dadosDaPessoa';
import styles from './Cracha.module.css';

interface AcaoConhecidoProps {
  pessoa: PessoaConsultadaResponseDTO;
  aoRegistrar: (visita: VisitaResponseDTO) => void;
}

export function AcaoConhecido({ pessoa, aoRegistrar }: AcaoConhecidoProps) {
  const [escolha, setEscolha] = useState(NINGUEM_ESCOLHIDO);
  const [conferiu, setConferiu] = useState(false);
  const [negando, setNegando] = useState(false);
  const { enviando, falha, registrar, negar } = useRegistroNaPortaria(aoRegistrar);
  const { destino } = pessoa;
  if (!destino) return null;

  const dados = dadosDaPessoa(pessoa);
  if (negando) {
    return (
      <EntradaNegada
        enviando={enviando}
        aoNegar={(motivo) => negar({ ...dados, motivo })}
        aoVoltar={() => setNegando(false)}
      />
    );
  }

  const confirmar = () => {
    setConferiu(true);
    const liberadoPor = pessoaEscolhida(escolha);
    if (liberadoPor) registrar({ ...dados, unidade: destino.unidade, liberadoPor, idAutorizacao: null });
  };

  return (
    <div className={styles.acao}>
      <h2>Confirme com o morador</h2>
      <ConfirmarComMorador
        destino={destino}
        escolha={escolha}
        aoMudar={setEscolha}
        erro={conferiu ? validarQuemLiberou(escolha) : null}
      />
      <AvisoDeFalha falha={falha} />
      <div className={styles.botoes}>
        <Botao tamanho="lg" icone={LogIn} carregando={enviando} onClick={confirmar}>
          Registrar entrada
        </Botao>
        <Botao variante="secondary" tamanho="lg" icone={X} onClick={() => setNegando(true)}>
          Não pode entrar
        </Botao>
      </div>
    </div>
  );
}
