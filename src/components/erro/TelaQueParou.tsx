import { useEffect, useRef } from 'react';
import { CircleX, DoorOpen, LayoutDashboard, Plus, RotateCw } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Botao } from '@/components/ui/Botao';
import { navegacaoDoPerfil, nomeDaTela } from '@/constants/navegacao';
import { useTituloDaAba } from '@/hooks/useTituloDaAba';
import { caminhos, telaInicial } from '@/routes/caminhos';
import type { PerfilUsuario } from '@/types/dto/usuario';
import type { FalhaDaTela } from './LimiteDeErro';
import { QuadroDeChaves } from './QuadroDeChaves';
import styles from './TelaQueParou.module.css';

interface TelaQueParouProps extends FalhaDaTela {
  perfil: PerfilUsuario;
}

const REGISTRAR_ENTRADA = { rotulo: 'Registrar entrada', icone: Plus, destino: caminhos.registrarEntrada };
const INICIO = {
  PORTEIRO: { rotulo: 'Ir para a Portaria', icone: DoorOpen, destino: caminhos.portaria },
  SINDICO: { rotulo: 'Ir para o Dashboard', icone: LayoutDashboard, destino: caminhos.dashboard },
};
const O_QUE_FAZER = {
  PORTEIRO: 'avise o síndico',
  SINDICO: 'recarregue a página',
};

export function TelaQueParou({ perfil, tentativas, tentarDeNovo }: TelaQueParouProps) {
  const { pathname } = useLocation();
  const navegar = useNavigate();
  const botao = useRef<HTMLButtonElement>(null);
  const tela = nomeDaTela(pathname);
  const saida = pathname === telaInicial(perfil) ? REGISTRAR_ENTRADA : INICIO[perfil];
  useTituloDaAba(`${tela}: fora do ar`);

  useEffect(() => {
    if (tentativas > 0) botao.current?.focus();
  }, [tentativas]);

  return (
    <div className={styles.area}>
      <section className={styles.cartao}>
        <div className={styles.texto} role="alert">
          <span className={styles.selo}>
            <CircleX size={16} strokeWidth={2} aria-hidden="true" />
            Só esta tela
          </span>
          <h1>A tela {tela} parou de funcionar</h1>
          <p>
            {tentativas > 0 ? 'Tentamos de novo e ela não voltou. ' : null}
            As outras estão no quadro: clique em uma chave para abrir. Se esta não voltar, {O_QUE_FAZER[perfil]}.
          </p>
          <div className={styles.acoes}>
            <Botao ref={botao} icone={RotateCw} onClick={tentarDeNovo}>
              Tentar de novo
            </Botao>
            <Botao variante="secondary" icone={saida.icone} onClick={() => navegar(saida.destino)}>
              {saida.rotulo}
            </Botao>
          </div>
        </div>
        <div className={styles.parede}>
          <QuadroDeChaves telas={navegacaoDoPerfil(perfil).flatMap(({ itens }) => itens)} parada={tela} />
        </div>
      </section>
    </div>
  );
}
