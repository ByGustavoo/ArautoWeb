import { useId, useState } from 'react';
import { PlacaDesenhada } from '@/components/comum/Placa';
import { CampoTexto } from '@/components/ui/CampoTexto';
import { EscolhaPorFichas } from '@/components/ui/EscolhaPorFichas';
import { useEnvio } from '@/hooks/useEnvio';
import { CORES, TAMANHO_MAXIMO_DO_MODELO, preencherVeiculo, prepararVeiculo, validarVeiculo } from '@/regras/moradia';
import type { FormularioDeVeiculo as Formulario } from '@/regras/moradia';
import type { BloqueioResponseDTO, UnidadeResponseDTO, VeiculoResponseDTO } from '@/types/dto/consulta';
import type { GuardarVeiculoRequestDTO } from '@/types/dto/unidades';
import type { Unidade } from '@/types/unidade';
import { juntarClasses } from '@/utils/juntarClasses';
import { formatarPlaca, normalizarPlaca, placaValida } from '@/utils/placas';
import { MolduraDoFormulario } from './MolduraDoFormulario';
import styles from './Unidades.module.css';

const VEICULO_VAZIO: Formulario = { placa: '', modelo: '', cor: '' };
const PLACA_DE_EXEMPLO = 'ABC1D23';
const ORDEM_DOS_CAMPOS = ['placa', 'modelo', 'cor'] as const;

interface FormularioDeVeiculoProps {
  unidade: Unidade;
  unidades: UnidadeResponseDTO[];
  bloqueios: BloqueioResponseDTO[];
  veiculo: VeiculoResponseDTO | null;
  aoSalvar: (dados: GuardarVeiculoRequestDTO) => Promise<void>;
  aoFechar: () => void;
}

export function FormularioDeVeiculo({
  unidade,
  unidades,
  bloqueios,
  veiculo,
  aoSalvar,
  aoFechar,
}: FormularioDeVeiculoProps) {
  const prefixo = useId();
  const envio = useEnvio();
  const placaAtual = veiculo?.placa ?? null;
  const [formulario, setFormulario] = useState<Formulario>(veiculo ? preencherVeiculo(veiculo) : VEICULO_VAZIO);
  const [tentou, setTentou] = useState<Partial<Record<keyof Formulario, boolean>>>({});

  const { placa, modelo, cor } = formulario;
  const erros = validarVeiculo(formulario, placaAtual, unidade, unidades, bloqueios);
  const erroDe = (campo: keyof Formulario) => (tentou[campo] ? erros[campo] : undefined);
  const mudar = (mudanca: Partial<Formulario>) => setFormulario((atual) => ({ ...atual, ...mudanca }));
  const tentar = (campo: keyof Formulario) => setTentou((atual) => ({ ...atual, [campo]: true }));

  const confirmar = () => {
    setTentou({ placa: true, modelo: true, cor: true });
    const primeiro = ORDEM_DOS_CAMPOS.find((campo) => erros[campo]);
    if (!primeiro) {
      envio.enviar(() => aoSalvar(prepararVeiculo(formulario, placaAtual)));
      return;
    }
    const campo = document.getElementById(`${prefixo}-${primeiro}`);
    (campo?.querySelector<HTMLElement>('input, button') ?? campo)?.focus();
  };

  return (
    <MolduraDoFormulario
      titulo={veiculo ? 'Editar veículo' : 'Adicionar veículo'}
      salvar={veiculo ? 'Salvar mudanças' : 'Adicionar'}
      envio={envio}
      aoConfirmar={confirmar}
      aoFechar={aoFechar}
    >
      <div className={juntarClasses(styles.previa, !normalizarPlaca(placa) && styles.semPlaca)} aria-hidden="true">
        <PlacaDesenhada>{normalizarPlaca(placa) || PLACA_DE_EXEMPLO}</PlacaDesenhada>
      </div>
      <CampoTexto
        id={`${prefixo}-placa`}
        rotulo="Placa"
        maxLength={8}
        autoComplete="off"
        autoCapitalize="characters"
        spellCheck={false}
        erro={erroDe('placa')}
        value={placa}
        onChange={(evento) => mudar({ placa: evento.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, '') })}
        onBlur={() => {
          if (placaValida(placa)) mudar({ placa: formatarPlaca(placa) });
          if (placa) tentar('placa');
        }}
      />
      <CampoTexto
        id={`${prefixo}-modelo`}
        rotulo="Modelo"
        maxLength={TAMANHO_MAXIMO_DO_MODELO}
        autoComplete="off"
        spellCheck={false}
        erro={erroDe('modelo')}
        value={modelo}
        onChange={(evento) => mudar({ modelo: evento.target.value })}
      />
      <EscolhaPorFichas
        id={`${prefixo}-cor`}
        rotulo="Cor"
        rotuloDaOutra="Qual cor"
        opcoes={CORES}
        opcional={false}
        erro={erroDe('cor')}
        valor={cor}
        aoMudar={(nova) => mudar({ cor: nova })}
      />
    </MolduraDoFormulario>
  );
}
