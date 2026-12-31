import { useId } from 'react';
import { PE_DO_FUNDO } from './Cena';
import { Faixa } from './Faixa';

type Cor = 'papelao' | 'azul' | 'claro';
type Pacote = readonly [x: number, largura: number, altura: number, cor?: Cor];

const LARGURA_DO_MODULO = 320;
const ALTURA_DO_VAO = 46;
const TOPO_DO_MODULO = 10;
const PE_DA_ESTANTE = 148;

const PRATELEIRAS: Pacote[][] = [
  [
    [4, 30, 26], [35, 22, 18, 'azul'], [61, 34, 30], [98, 18, 22, 'claro'], [122, 30, 17],
    [168, 26, 28], [198, 34, 20, 'azul'], [236, 24, 30], [264, 22, 16, 'claro'], [290, 26, 24],
  ],
  [
    [0, 24, 28, 'claro'], [28, 34, 20], [69, 26, 30], [99, 26, 18, 'azul'], [130, 20, 28, 'claro'], [153, 24, 22], [180, 34, 26],
    [218, 20, 20, 'azul'], [242, 34, 30], [280, 28, 20, 'claro'],
  ],
  [
    [6, 34, 24], [44, 24, 30, 'azul'], [72, 28, 20], [104, 30, 26], [138, 24, 18, 'claro'], [166, 30, 30], [200, 28, 28], [232, 26, 18, 'claro'], [262, 38, 28],
  ],
];

export function Estante({ deslocamento = 0 }: { deslocamento?: number }) {
  const modulo = useId();
  return (
    <>
      <pattern
        id={modulo}
        x={deslocamento}
        y={TOPO_DO_MODULO}
        width={LARGURA_DO_MODULO}
        height={PRATELEIRAS.length * ALTURA_DO_VAO}
        patternUnits="userSpaceOnUse"
      >
        {PRATELEIRAS.map((pacotes, indice) => (
          <Prateleira key={indice} pacotes={pacotes} base={(indice + 1) * ALTURA_DO_VAO - TOPO_DO_MODULO} />
        ))}
      </pattern>
      <Faixa ate={PE_DO_FUNDO} cor="var(--sala)" />
      <Faixa ate={PE_DA_ESTANTE} cor={`url(#${modulo})`} />
      <Faixa ate={PE_DA_ESTANTE} cor="var(--sala)" opacidade={0.46} />
    </>
  );
}

function Prateleira({ pacotes, base }: { pacotes: Pacote[]; base: number }) {
  return (
    <>
      {pacotes.map(([x, largura, altura, cor = 'papelao']) => (
        <g key={x} transform={`translate(${x} ${base - altura})`}>
          <rect width={largura} height={altura} rx="1.5" fill={`var(--guardado-${cor})`} />
          <path
            d={`M${largura * 0.7} 0H${largura}V${altura}H${largura * 0.7}ZM${largura * 0.38} 0h${largura * 0.2}v${altura * 0.4}h${-largura * 0.2}Z`}
            fill={`var(--guardado-${cor}-sombra)`}
          />
        </g>
      ))}
      <rect y={base} width={LARGURA_DO_MODULO} height="5" fill="var(--prateleira)" />
      <rect y={base + 5} width={LARGURA_DO_MODULO} height="5" fill="var(--sombra)" opacity="0.5" />
    </>
  );
}
