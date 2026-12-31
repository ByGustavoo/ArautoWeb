import { useEffect, useMemo, useRef, useState } from 'react';
import { PainelDaPlanilha } from '@/components/importacao/PainelDaPlanilha';
import { PreviaDaPlanilha, PreviaVazia } from '@/components/importacao/PreviaDaPlanilha';
import type { LinhaCorrigida } from '@/components/importacao/PreviaDaPlanilha';
import { useEnvio } from '@/hooks/useEnvio';
import { useEsqueletoAoAbrir } from '@/hooks/useEsqueletoAoAbrir';
import { useSoltarArquivos } from '@/hooks/useSoltarArquivos';
import { useTituloDaAba } from '@/hooks/useTituloDaAba';
import { useSessao } from '@/providers/ProvedorSessao';
import {
  EXTENSOES_ACEITAS,
  compararPlanilha,
  conferirArquivos,
  corrigirLinha,
  descreverCorrecao,
  resumirPlanilha,
} from '@/regras/importacao';
import type { Correcao, ProblemaDoArquivo } from '@/regras/importacao';
import { importarPlanilha, lerPlanilha } from '@/services/importacaoService';
import type {
  LinhaDaPlanilhaDTO,
  PlanilhaImportadaResponseDTO,
  PlanilhaLidaResponseDTO,
} from '@/types/dto/importacao';
import styles from './PaginaImportar.module.css';

const FALHA_NA_LEITURA: ProblemaDoArquivo = {
  titulo: 'Não foi possível enviar a planilha',
  texto: 'Tente de novo em alguns instantes.',
};

export function PaginaImportar() {
  useTituloDaAba('Importar planilha');
  useEsqueletoAoAbrir();
  const { usuario } = useSessao();
  const leitura = useEnvio();
  const gravacao = useEnvio();
  const seletor = useRef<HTMLInputElement>(null);
  const avisoDoArquivo = useRef<HTMLDivElement>(null);
  const avisoDeSalva = useRef<HTMLDivElement>(null);

  const [planilha, setPlanilha] = useState<PlanilhaLidaResponseDTO | null>(null);
  const [linhas, setLinhas] = useState<LinhaDaPlanilhaDTO[]>([]);
  const [corrigida, setCorrigida] = useState<(LinhaCorrigida & { antes: LinhaDaPlanilhaDTO[] }) | null>(null);
  const [salva, setSalva] = useState<PlanilhaImportadaResponseDTO | null>(null);
  const [recusado, setRecusado] = useState<ProblemaDoArquivo | null>(null);

  const comparadas = useMemo(
    () => (planilha ? compararPlanilha(linhas, planilha.unidades, planilha.bloqueios).linhas : []),
    [linhas, planilha],
  );
  const problema = recusado ?? (leitura.falhou ? FALHA_NA_LEITURA : null);

  useEffect(() => {
    if (problema) avisoDoArquivo.current?.focus();
  }, [problema]);

  useEffect(() => {
    if (salva) avisoDeSalva.current?.focus();
  }, [salva]);

  const receber = (arquivos: File[]) => {
    if (!usuario || leitura.enviando || gravacao.enviando) return;
    const motivo = conferirArquivos(arquivos);
    setRecusado(motivo);
    const [arquivo] = arquivos;
    if (motivo || !arquivo) return;
    leitura.enviar(async () => {
      const lida = await lerPlanilha({ arquivo: arquivo.name }, usuario);
      setPlanilha(lida);
      setLinhas(lida.linhas);
      setCorrigida(null);
      setSalva(null);
    });
  };
  const arrastando = useSoltarArquivos(receber);

  const corrigir = (numero: number, correcao: Correcao) => {
    if (!planilha) return;
    const novas = corrigirLinha(linhas, numero, correcao);
    const comparada = compararPlanilha(novas, planilha.unidades, planilha.bloqueios).linhas.find(
      ({ linha }) => linha.linha === numero,
    );
    if (!comparada) return;
    setCorrigida({ numero, texto: descreverCorrecao(comparada, correcao), antes: linhas });
    setLinhas(novas);
  };

  const desfazer = () => {
    if (!corrigida) return;
    setLinhas(corrigida.antes);
    setCorrigida(null);
  };

  const salvar = () => {
    if (!planilha || !usuario) return;
    gravacao.enviar(async () => {
      const importada = await importarPlanilha({ arquivo: planilha.arquivo, linhas }, usuario);
      setRecusado(null);
      setCorrigida(null);
      setSalva(importada);
    });
  };

  return (
    <div className={styles.tela}>
      <header>
        <h1>Importar planilha</h1>
        <p>Cadastre ou atualize unidades, moradores e veículos de uma vez</p>
      </header>
      <input
        ref={seletor}
        type="file"
        hidden
        accept={EXTENSOES_ACEITAS.join(',')}
        onChange={(evento) => {
          const arquivos = [...(evento.target.files ?? [])];
          evento.target.value = '';
          if (arquivos.length > 0) receber(arquivos);
        }}
      />
      <div className={styles.colunas}>
        <PainelDaPlanilha
          planilha={planilha}
          resumo={resumirPlanilha(comparadas)}
          salva={salva}
          problema={problema}
          arrastando={arrastando}
          lendo={leitura.enviando}
          salvando={gravacao.enviando}
          falhouAoSalvar={gravacao.falhou}
          avisoDoArquivo={avisoDoArquivo}
          avisoDeSalva={avisoDeSalva}
          aoPedirArquivo={() => seletor.current?.click()}
          aoSalvar={salvar}
        />
        {planilha ? (
          <PreviaDaPlanilha
            planilha={planilha}
            linhas={linhas}
            comparadas={comparadas}
            salva={salva !== null}
            corrigida={corrigida}
            aoCorrigir={corrigir}
            aoDesfazer={desfazer}
          />
        ) : (
          <PreviaVazia />
        )}
      </div>
    </div>
  );
}
