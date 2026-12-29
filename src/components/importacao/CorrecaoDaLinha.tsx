import { useEffect, useId, useRef, useState } from 'react';
import type { FormEvent, KeyboardEvent } from 'react';
import { Botao } from '@/components/ui/Botao';
import { CampoTexto } from '@/components/ui/CampoTexto';
import { EscolhaDePessoa } from '@/components/ui/EscolhaDePessoa';
import { SeletorDeUnidade } from '@/components/ui/SeletorDeUnidade';
import { NINGUEM_ESCOLHIDO } from '@/regras/escolhaDePessoa';
import { listarTitulares, validarCorrecao } from '@/regras/importacao';
import type { Correcao, LinhaComparada } from '@/regras/importacao';
import type { UnidadeResponseDTO } from '@/types/dto/consulta';
import type { LinhaDaPlanilhaDTO, PlanilhaLidaResponseDTO } from '@/types/dto/importacao';
import { juntarClasses } from '@/utils/juntarClasses';
import styles from './Importacao.module.css';

interface CorrecaoDaLinhaProps {
  comparada: LinhaComparada;
  linhas: LinhaDaPlanilhaDTO[];
  planilha: PlanilhaLidaResponseDTO;
  aoAplicar: (correcao: Correcao) => void;
  aoCancelar: () => void;
}

export function CorrecaoDaLinha({ comparada, linhas, planilha, aoAplicar, aoCancelar }: CorrecaoDaLinhaProps) {
  const { linha, erro } = comparada;
  const idCampo = useId();
  const formulario = useRef<HTMLFormElement>(null);
  const [placa, setPlaca] = useState('');
  const [unidade, setUnidade] = useState<UnidadeResponseDTO | null>(null);
  const [escolha, setEscolha] = useState(NINGUEM_ESCOLHIDO);
  const [tentou, setTentou] = useState(false);

  useEffect(() => {
    formulario.current?.querySelector('input')?.focus();
  }, []);

  const correcao: Correcao | null =
    erro?.tipo === 'PLACA'
      ? { tipo: 'PLACA', placa }
      : erro?.tipo === 'UNIDADE'
        ? unidade && { tipo: 'UNIDADE', unidade: unidade.unidade }
        : escolha.escolhido
          ? { tipo: 'TITULARES', titular: escolha.escolhido }
          : null;
  const vazio = erro?.tipo === 'UNIDADE' ? 'Escolha a unidade.' : 'Escolha quem é o titular.';
  const problema = correcao
    ? validarCorrecao(linhas, linha.linha, correcao, planilha.unidades, planilha.bloqueios)
    : vazio;
  const mostrado = tentou ? (problema ?? undefined) : undefined;

  const enviar = (evento: FormEvent) => {
    evento.preventDefault();
    setTentou(true);
    if (correcao && !problema) aoAplicar(correcao);
    else formulario.current?.querySelector('input')?.focus();
  };
  const aoTeclar = (evento: KeyboardEvent) => {
    if (evento.key === 'Escape') aoCancelar();
  };

  const botoes = (
    <div className={styles.botoes}>
      <Botao type="submit">Aplicar</Botao>
      <Botao variante="ghost" onClick={aoCancelar}>
        Cancelar
      </Botao>
    </div>
  );

  if (erro?.tipo === 'TITULARES') {
    return (
      <form ref={formulario} className={styles.correcao} noValidate onSubmit={enviar} onKeyDown={aoTeclar}>
        <strong>Quem é o titular?</strong>
        <EscolhaDePessoa
          rotulo="Quem é o titular?"
          pessoas={listarTitulares(linhas, linha.unidade).map((titular) => ({
            nome: titular.nome,
            detalhe: `Linha ${titular.linha}`,
          }))}
          escolha={escolha}
          aoMudar={setEscolha}
          erro={mostrado ?? null}
        />
        <small>Quem não for titular entra como morador.</small>
        {botoes}
      </form>
    );
  }

  return (
    <form
      ref={formulario}
      className={juntarClasses(styles.correcao, styles.emLinha)}
      noValidate
      onSubmit={enviar}
      onKeyDown={aoTeclar}
    >
      {erro?.tipo === 'UNIDADE' ? (
        <SeletorDeUnidade
          idCampo={idCampo}
          rotulo="Unidade"
          unidades={planilha.unidades}
          escolhida={unidade}
          aoEscolher={setUnidade}
          erro={mostrado}
        />
      ) : (
        <CampoTexto
          id={idCampo}
          rotulo="Placa"
          placeholder={linha.veiculo?.placa}
          maxLength={8}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          erro={mostrado}
          value={placa}
          onChange={(evento) => setPlaca(evento.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, ''))}
        />
      )}
      {botoes}
    </form>
  );
}
