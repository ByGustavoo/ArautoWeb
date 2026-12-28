import { useId, useState } from 'react';
import { Info } from 'lucide-react';
import { Alternador } from '@/components/ui/Alternador';
import { CampoTexto } from '@/components/ui/CampoTexto';
import { useEnvio } from '@/hooks/useEnvio';
import { prepararMorador, validarMorador } from '@/regras/moradia';
import type { ErrosDoMorador, FormularioDeMorador as Formulario } from '@/regras/moradia';
import { TAMANHO_MAXIMO_DO_NOME } from '@/regras/validacaoEntrada';
import type { MoradorResponseDTO } from '@/types/dto/consulta';
import type { GuardarMoradorRequestDTO } from '@/types/dto/unidades';
import { formatarTelefone, telefoneValido } from '@/utils/telefone';
import { MolduraDoFormulario } from './MolduraDoFormulario';
import styles from './Unidades.module.css';

const TIPOS = [
  { valor: 'MORADOR' as const, rotulo: 'Morador' },
  { valor: 'TITULAR' as const, rotulo: 'Titular' },
];

interface FormularioDeMoradorProps {
  moradores: MoradorResponseDTO[];
  morador: MoradorResponseDTO | null;
  aoSalvar: (dados: GuardarMoradorRequestDTO) => Promise<void>;
  aoFechar: () => void;
}

export function FormularioDeMorador({ moradores, morador, aoSalvar, aoFechar }: FormularioDeMoradorProps) {
  const prefixo = useId();
  const envio = useEnvio();
  const nomeAtual = morador?.nome ?? null;
  const [formulario, setFormulario] = useState<Formulario>({
    nome: morador?.nome ?? '',
    telefone: morador?.telefone ?? '',
    titular: morador?.titular ?? moradores.length === 0,
  });
  const [tentou, setTentou] = useState<Partial<Record<keyof ErrosDoMorador, boolean>>>({});

  const { nome, telefone, titular } = formulario;
  const titularAtual = moradores.find((outro) => outro.titular && outro.nome !== nomeAtual);
  const erros = validarMorador(formulario, moradores, nomeAtual);
  const erroDe = (campo: keyof ErrosDoMorador) => (tentou[campo] ? erros[campo] : undefined);
  const mudar = (mudanca: Partial<Formulario>) => setFormulario((atual) => ({ ...atual, ...mudanca }));
  const tentar = (campo: keyof ErrosDoMorador) => setTentou((atual) => ({ ...atual, [campo]: true }));

  const confirmar = () => {
    setTentou({ nome: true, telefone: true });
    const primeiro = (['nome', 'telefone'] as const).find((campo) => erros[campo]);
    if (primeiro) document.getElementById(`${prefixo}-${primeiro}`)?.focus();
    else envio.enviar(() => aoSalvar(prepararMorador(formulario, nomeAtual)));
  };

  const titulo = morador ? 'Editar morador' : titularAtual ? 'Adicionar morador' : 'Cadastrar titular';

  return (
    <MolduraDoFormulario
      titulo={titulo}
      salvar={morador ? 'Salvar mudanças' : titularAtual ? 'Adicionar' : 'Cadastrar'}
      envio={envio}
      aoConfirmar={confirmar}
      aoFechar={aoFechar}
    >
      <CampoTexto
        id={`${prefixo}-nome`}
        rotulo="Nome completo"
        maxLength={TAMANHO_MAXIMO_DO_NOME}
        autoComplete="off"
        spellCheck={false}
        erro={erroDe('nome')}
        value={nome}
        onChange={(evento) => mudar({ nome: evento.target.value })}
        onBlur={() => nome.trim() && tentar('nome')}
      />
      <CampoTexto
        id={`${prefixo}-telefone`}
        rotulo="Telefone"
        opcional
        type="tel"
        maxLength={20}
        autoComplete="off"
        erro={erroDe('telefone')}
        value={telefone}
        onChange={(evento) => mudar({ telefone: evento.target.value })}
        onBlur={() => {
          if (telefoneValido(telefone)) mudar({ telefone: formatarTelefone(telefone) });
          if (telefone.trim()) tentar('telefone');
        }}
      />
      {titularAtual ? (
        <div className={styles.bloco}>
          <span className={styles.rotulos}>Tipo</span>
          <Alternador
            rotulo="Tipo"
            opcoes={TIPOS}
            valor={titular ? 'TITULAR' : 'MORADOR'}
            aoMudar={(tipo) => mudar({ titular: tipo === 'TITULAR' })}
          />
        </div>
      ) : null}
      <div className={styles.recado} role="status">
        {titularAtual && titular ? (
          <>
            <Info size={18} strokeWidth={2} aria-hidden="true" />
            <span>
              Só pode haver um titular. <b>{titularAtual.nome}</b> deixa de ser titular.
            </span>
          </>
        ) : morador?.titular && moradores.length > 1 ? (
          <>
            <Info size={18} strokeWidth={2} aria-hidden="true" />
            <span>
              {morador.nome} é titular. Para trocar, use “Tornar titular” na linha de outra pessoa.
            </span>
          </>
        ) : null}
      </div>
    </MolduraDoFormulario>
  );
}
