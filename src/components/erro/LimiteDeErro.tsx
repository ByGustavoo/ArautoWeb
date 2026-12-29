import { Component } from 'react';
import type { ReactNode } from 'react';

export interface FalhaDaTela {
  tentativas: number;
  tentarDeNovo: () => void;
}

interface LimiteDeErroProps {
  alternativa: (falha: FalhaDaTela) => ReactNode;
  visita?: string;
  children: ReactNode;
}

interface EstadoDoLimite {
  falhou: boolean;
  tentativas: number;
  visita?: string;
}

export class LimiteDeErro extends Component<LimiteDeErroProps, EstadoDoLimite> {
  state: EstadoDoLimite = { falhou: false, tentativas: 0, visita: this.props.visita };

  static getDerivedStateFromError() {
    return { falhou: true };
  }

  static getDerivedStateFromProps({ visita }: Pick<LimiteDeErroProps, 'visita'>, estado: EstadoDoLimite) {
    return visita === estado.visita ? null : { falhou: false, tentativas: 0, visita };
  }

  tentarDeNovo = () => this.setState(({ tentativas }) => ({ falhou: false, tentativas: tentativas + 1 }));

  render() {
    const { alternativa, children } = this.props;
    const { falhou, tentativas } = this.state;
    return falhou ? alternativa({ tentativas, tentarDeNovo: this.tentarDeNovo }) : children;
  }
}
