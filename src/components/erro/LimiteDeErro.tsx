import { Component } from 'react';
import type { ReactNode } from 'react';

interface LimiteDeErroProps {
  alternativa: ReactNode;
  children: ReactNode;
}

export class LimiteDeErro extends Component<LimiteDeErroProps, { falhou: boolean }> {
  state = { falhou: false };

  static getDerivedStateFromError() {
    return { falhou: true };
  }

  render() {
    return this.state.falhou ? this.props.alternativa : this.props.children;
  }
}
