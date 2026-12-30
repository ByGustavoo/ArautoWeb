import { ArrowLeft, ArrowRight, DoorOpen, LayoutDashboard, LogIn } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { CancelaFechada } from '@/components/erro/CancelaFechada';
import { MolduraDeErro } from '@/components/erro/MolduraDeErro';
import { Botao } from '@/components/ui/Botao';
import { NOME_APLICACAO } from '@/constants/aplicacao';
import { telasDoPerfil } from '@/constants/navegacao';
import { useTituloDaAba } from '@/hooks/useTituloDaAba';
import { useSessao } from '@/providers/ProvedorSessao';
import { descreverEndereco, sugerirTela } from '@/regras/sugestaoDeTela';
import { caminhos, telaInicial } from '@/routes/caminhos';
import styles from './PaginaNaoEncontrada.module.css';

const ATALHOS = [
  { rotulo: 'Portaria', destino: caminhos.portaria },
  { rotulo: 'Entradas', destino: caminhos.entradas },
  { rotulo: 'Encomendas', destino: caminhos.encomendas },
  { rotulo: 'Unidades e moradores', destino: caminhos.unidades },
];
const LIMITE_DE_ATALHOS = 3;

export function PaginaNaoEncontrada() {
  useTituloDaAba('Página não encontrada');
  const { usuario } = useSessao();
  const { pathname, key } = useLocation();
  const navegar = useNavigate();

  const inicio = usuario ? telaInicial(usuario.perfil) : caminhos.login;
  const sugestao = usuario ? sugerirTela(pathname, telasDoPerfil(usuario.perfil)) : null;
  const irParaInicio = {
    [caminhos.login]: { rotulo: 'Escolher quem está entrando', icone: LogIn },
    [caminhos.portaria]: { rotulo: 'Ir para a Portaria', icone: DoorOpen },
    [caminhos.dashboard]: { rotulo: 'Ir para o Dashboard', icone: LayoutDashboard },
  }[inicio];
  const atalhos = usuario
    ? ATALHOS.filter(({ destino }) => destino !== inicio && destino !== sugestao?.destino).slice(0, LIMITE_DE_ATALHOS)
    : [];

  return (
    <MolduraDeErro
      cena={<CancelaFechada />}
      aoClicarNaMarca={() => navegar(inicio)}
      sobretitulo="Erro 404"
      titulo="Página não encontrada"
      descricao={
        <>
          Nenhuma tela do {NOME_APLICACAO} responde pelo endereço <code>{descreverEndereco(pathname)}</code>.{' '}
          {sugestao ? (
            <>
              A mais parecida é <strong>{sugestao.rotulo}</strong>.
            </>
          ) : (
            'Ele pode ter sido digitado com um erro.'
          )}
        </>
      }
      acoes={
        <>
          {sugestao ? (
            <Botao icone={ArrowRight} iconeNoFim onClick={() => navegar(sugestao.destino)}>
              Abrir {sugestao.rotulo}
            </Botao>
          ) : null}
          {irParaInicio && sugestao?.destino !== inicio ? (
            <Botao
              variante={sugestao ? 'secondary' : 'primary'}
              icone={irParaInicio.icone}
              onClick={() => navegar(inicio)}
            >
              {irParaInicio.rotulo}
            </Botao>
          ) : null}
          {usuario && key !== 'default' ? (
            <Botao variante="ghost" icone={ArrowLeft} onClick={() => navegar(-1)}>
              Voltar
            </Botao>
          ) : null}
        </>
      }
      rodape={
        atalhos.length > 0 ? (
          <nav className={styles.atalhos} aria-label="Atalhos">
            <span className={styles.rotulo}>Talvez você procure</span>
            {atalhos.map(({ rotulo, destino }) => (
              <Link key={destino} className={styles.atalho} to={destino}>
                {rotulo}
              </Link>
            ))}
          </nav>
        ) : null
      }
    />
  );
}
