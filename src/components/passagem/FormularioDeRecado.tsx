import { useId } from 'react';
import type { FormEvent, RefObject } from 'react';
import { CircleAlert, Plus } from 'lucide-react';
import { AvisoDeFalha } from '@/components/consulta/AvisoDeFalha';
import { Botao } from '@/components/ui/Botao';
import { Ficha } from '@/components/ui/Ficha';
import { CATEGORIAS_DE_RECADO, ROTULO_DA_CATEGORIA } from '@/constants/recados';
import { useEnvio } from '@/hooks/useEnvio';
import { TAMANHO_MAXIMO_DO_RECADO, prepararRecado, validarRecado } from '@/regras/passagemDeTurno';
import type { ErrosDoRecado, RascunhoDeRecado } from '@/regras/passagemDeTurno';
import type { EscreverRecadoRequestDTO } from '@/types/dto/passagemDeTurno';
import { juntarClasses } from '@/utils/juntarClasses';
import styles from './Passagem.module.css';

interface FormularioDeRecadoProps {
  campo: RefObject<HTMLInputElement>;
  rascunho: RascunhoDeRecado;
  erros: ErrosDoRecado;
  aoMudar: (rascunho: RascunhoDeRecado) => void;
  aoValidar: (erros: ErrosDoRecado) => void;
  aoEnviar: (dados: EscreverRecadoRequestDTO) => Promise<void>;
}

export function FormularioDeRecado({ campo, rascunho, erros, aoMudar, aoValidar, aoEnviar }: FormularioDeRecadoProps) {
  const id = useId();
  const { enviando, falhou, enviar } = useEnvio();
  const { texto, categoria } = rascunho;
  const escrevendo = texto.trim() !== '';

  const alterar = (mudanca: Partial<RascunhoDeRecado>) => {
    if (enviando) return;
    const proximo = { ...rascunho, ...mudanca };
    aoMudar(proximo);
    const atuais = validarRecado(proximo);
    aoValidar({
      ...(erros.texto && atuais.texto ? { texto: atuais.texto } : {}),
      ...(erros.categoria && atuais.categoria && proximo.texto.trim() ? { categoria: atuais.categoria } : {}),
    });
  };

  const adicionar = (evento: FormEvent) => {
    evento.preventDefault();
    const dados = prepararRecado(rascunho);
    if (!dados) {
      const { texto: erroDoTexto, categoria: erroDaCategoria } = validarRecado(rascunho);
      aoValidar(erroDoTexto ? { texto: erroDoTexto } : { categoria: erroDaCategoria });
      if (erroDoTexto) campo.current?.focus();
      else document.getElementById(`${id}-assuntos`)?.querySelector('button')?.focus();
      return;
    }
    aoValidar({});
    void enviar(() => aoEnviar(dados));
  };

  return (
    <form className={styles.novo} onSubmit={adicionar} noValidate>
      {falhou ? (
        <div className={styles.linhaInteira}>
          <AvisoDeFalha falha={{ tipo: 'CONEXAO' }} />
        </div>
      ) : null}
      <label className={juntarClasses(styles.campo, erros.texto && styles.comErro)}>
        <Plus size={18} strokeWidth={2} aria-hidden="true" />
        <input
          ref={campo}
          aria-label="Recado novo"
          placeholder="Ex.: A lâmpada do bloco C queimou. Peça a troca à manutenção."
          autoComplete="off"
          maxLength={TAMANHO_MAXIMO_DO_RECADO}
          aria-invalid={erros.texto ? true : undefined}
          aria-describedby={erros.texto ? `${id}-erro` : undefined}
          value={texto}
          onChange={(evento) => alterar({ texto: evento.target.value })}
        />
      </label>
      {erros.texto ? <Erro id={`${id}-erro`}>{erros.texto}</Erro> : null}
      {escrevendo ? (
        <div
          className={styles.assuntos}
          id={`${id}-assuntos`}
          role="group"
          aria-label="Sobre o quê?"
          aria-describedby={erros.categoria ? `${id}-erro-do-assunto` : undefined}
        >
          <span className={styles.rotulo} aria-hidden="true">
            Sobre o quê?
          </span>
          {CATEGORIAS_DE_RECADO.map((opcao) => (
            <Ficha
              key={opcao}
              rotulo={ROTULO_DA_CATEGORIA[opcao]}
              marcada={categoria === opcao}
              aoClicar={() => alterar({ categoria: opcao })}
            />
          ))}
          {erros.categoria ? <Erro id={`${id}-erro-do-assunto`}>{erros.categoria}</Erro> : null}
        </div>
      ) : null}
      <Botao
        type="submit"
        tamanho="lg"
        variante={escrevendo ? 'primary' : 'secondary'}
        className={styles.adicionar}
        carregando={enviando}
      >
        Adicionar
      </Botao>
    </form>
  );
}

function Erro({ id, children }: { id: string; children: string }) {
  return (
    <p className={styles.erro} id={id} role="alert">
      <CircleAlert size={15} strokeWidth={2} aria-hidden="true" />
      {children}
    </p>
  );
}
