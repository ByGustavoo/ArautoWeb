import { useId, useState } from 'react';
import { Ban, CircleAlert, TriangleAlert } from 'lucide-react';
import { AvisoDeFalha } from '@/components/consulta/AvisoDeFalha';
import { Aviso } from '@/components/ui/Aviso';
import { Botao } from '@/components/ui/Botao';
import campo from '@/components/ui/Campo.module.css';
import { CampoTexto } from '@/components/ui/CampoTexto';
import { Ficha } from '@/components/ui/Ficha';
import { useEnvio } from '@/hooks/useEnvio';
import {
  BLOQUEIO_VAZIO,
  MOTIVOS_DE_BLOQUEIO,
  OUTRO_MOTIVO,
  autorizacoesAtingidas,
  avisarAutorizacoes,
  montarBloqueio,
  validarBloqueio,
} from '@/regras/regrasDeAcesso';
import type { ErrosDoBloqueio, FormularioDeBloqueio } from '@/regras/regrasDeAcesso';
import { TAMANHO_MAXIMO_DO_MOTIVO, TAMANHO_MAXIMO_DO_NOME } from '@/regras/validacaoEntrada';
import type { BloqueioResponseDTO } from '@/types/dto/consulta';
import type { AutorizacaoResponseDTO } from '@/types/dto/portaria';
import type { BloquearRequestDTO } from '@/types/dto/regrasDeAcesso';
import styles from './Autorizacoes.module.css';

const ORDEM_DOS_CAMPOS = ['nome', 'placa', 'motivo', 'detalhe'] as const;

interface PainelBloquearProps {
  autorizacoes: AutorizacaoResponseDTO[];
  bloqueios: BloqueioResponseDTO[];
  hoje: string;
  aoEnviar: (dados: BloquearRequestDTO, autorizacoesRetiradas: number) => Promise<void>;
}

export function PainelBloquear({ autorizacoes, bloqueios, hoje, aoEnviar }: PainelBloquearProps) {
  const prefixo = useId();
  const [formulario, setFormulario] = useState(BLOQUEIO_VAZIO);
  const [tentou, setTentou] = useState<Partial<Record<keyof FormularioDeBloqueio, boolean>>>({});
  const { enviando, falhou, enviar } = useEnvio();

  const { nome, placa, motivo, detalhe } = formulario;
  const erros = validarBloqueio(formulario, bloqueios);
  const erroDe = (nomeDoCampo: keyof ErrosDoBloqueio) => (tentou[nomeDoCampo] ? erros[nomeDoCampo] : undefined);
  const mudar = (mudanca: Partial<FormularioDeBloqueio>) => setFormulario((atual) => ({ ...atual, ...mudanca }));

  const atingidas = autorizacoesAtingidas(autorizacoes, nome, placa);
  const aviso = avisarAutorizacoes(atingidas, hoje);

  const confirmar = () => {
    setTentou({ nome: true, placa: true, motivo: true, detalhe: true });
    const primeiro = ORDEM_DOS_CAMPOS.find((nomeDoCampo) => erros[nomeDoCampo]);
    if (primeiro) {
      const alvo = document.getElementById(`${prefixo}-${primeiro}`);
      (primeiro === 'motivo' ? alvo?.querySelector('button') : alvo)?.focus();
      return;
    }
    enviar(() => aoEnviar(montarBloqueio(formulario), atingidas.length));
  };

  return (
    <>
      <div>
        <div className={styles.par}>
          <CampoTexto
            id={`${prefixo}-nome`}
            rotulo="Nome"
            maxLength={TAMANHO_MAXIMO_DO_NOME}
            autoComplete="off"
            spellCheck={false}
            erro={erroDe('nome')}
            value={nome}
            onChange={(evento) => mudar({ nome: evento.target.value })}
          />
          <CampoTexto
            id={`${prefixo}-placa`}
            rotulo="Placa"
            placeholder="ABC1D23"
            maxLength={8}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            erro={erroDe('placa')}
            value={placa}
            onChange={(evento) => mudar({ placa: evento.target.value.toUpperCase() })}
            onBlur={() => setTentou((atual) => ({ ...atual, placa: true }))}
          />
        </div>
        <p className={styles.dica}>Preencha o nome, a placa ou os dois.</p>
      </div>
      <div
        id={`${prefixo}-motivo`}
        className={campo.campo}
        role="group"
        aria-labelledby={`${prefixo}-motivo-rotulo`}
        aria-describedby={erroDe('motivo') ? `${prefixo}-motivo-erro` : undefined}
      >
        <div className={campo.topo}>
          <span className={campo.rotulo} id={`${prefixo}-motivo-rotulo`}>
            Motivo
          </span>
          {erroDe('motivo') ? (
            <p className={campo.erro} id={`${prefixo}-motivo-erro`}>
              <CircleAlert size={15} strokeWidth={2} aria-hidden="true" />
              {erroDe('motivo')}
            </p>
          ) : null}
        </div>
        <div className={styles.fichas}>
          {MOTIVOS_DE_BLOQUEIO.map((opcao) => (
            <Ficha key={opcao} rotulo={opcao} marcada={motivo === opcao} aoClicar={() => mudar({ motivo: opcao })} />
          ))}
        </div>
      </div>
      <CampoTexto
        id={`${prefixo}-detalhe`}
        rotulo="O que aconteceu"
        opcional={motivo !== OUTRO_MOTIVO}
        maxLength={TAMANHO_MAXIMO_DO_MOTIVO}
        autoComplete="off"
        erro={erroDe('detalhe')}
        value={detalhe}
        onChange={(evento) => mudar({ detalhe: evento.target.value })}
      />
      {aviso ? (
        <Aviso tom="alerta" compacto icone={TriangleAlert} titulo={aviso.titulo} role="status">
          {aviso.texto}
        </Aviso>
      ) : null}
      <AvisoDeFalha falha={falhou ? { tipo: 'CONEXAO' } : null} />
      <Botao
        className={styles.confirmar}
        variante="danger"
        tamanho="lg"
        larguraTotal
        icone={Ban}
        carregando={enviando}
        onClick={confirmar}
      >
        Bloquear
      </Botao>
    </>
  );
}
