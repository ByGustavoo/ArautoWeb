import { Navigate, Route, Routes } from 'react-router-dom';
import { LayoutAplicacao } from '@/layouts/LayoutAplicacao';
import { PaginaAutorizacoes } from '@/pages/autorizacoes/PaginaAutorizacoes';
import { PaginaCondominio } from '@/pages/condominio/PaginaCondominio';
import { PaginaConsulta } from '@/pages/consulta/PaginaConsulta';
import { PaginaDashboard } from '@/pages/dashboard/PaginaDashboard';
import { PaginaEncomendas } from '@/pages/encomendas/PaginaEncomendas';
import { PaginaEntradas } from '@/pages/entradas/PaginaEntradas';
import { PaginaNaoEncontrada } from '@/pages/erro/PaginaNaoEncontrada';
import { PaginaImportar } from '@/pages/importar/PaginaImportar';
import { PaginaLogin } from '@/pages/login/PaginaLogin';
import { PaginaPassagemDeTurno } from '@/pages/passagem/PaginaPassagemDeTurno';
import { PaginaPortaria } from '@/pages/portaria/PaginaPortaria';
import { PaginaRegistrarEntrada } from '@/pages/registro/PaginaRegistrarEntrada';
import { PaginaRegistroDeAcoes } from '@/pages/registroDeAcoes/PaginaRegistroDeAcoes';
import { PaginaRelatorios } from '@/pages/relatorios/PaginaRelatorios';
import { PaginaDaUnidade } from '@/pages/unidades/PaginaDaUnidade';
import { PaginaUnidades } from '@/pages/unidades/PaginaUnidades';
import { PaginaUsuarios } from '@/pages/usuarios/PaginaUsuarios';
import { useSessao } from '@/providers/ProvedorSessao';
import { caminhos, telaInicial } from './caminhos';
import { RotaProtegida } from './RotaProtegida';

const TELAS_DO_SINDICO = [
  { caminho: caminhos.dashboard, tela: <PaginaDashboard /> },
  { caminho: caminhos.relatorios, tela: <PaginaRelatorios /> },
  { caminho: caminhos.importar, tela: <PaginaImportar /> },
  { caminho: caminhos.registroDeAcoes, tela: <PaginaRegistroDeAcoes /> },
  { caminho: caminhos.usuarios, tela: <PaginaUsuarios /> },
  { caminho: caminhos.condominio, tela: <PaginaCondominio /> },
];

export function RotasAplicacao() {
  const { usuario, sessaoExpirada } = useSessao();
  const inicio = usuario ? telaInicial(usuario.perfil) : caminhos.login;
  const retorno = usuario && usuario.id === sessaoExpirada?.usuario.id ? sessaoExpirada.caminho : inicio;

  return (
    <Routes>
      <Route path={caminhos.login} element={usuario ? <Navigate to={retorno} replace /> : <PaginaLogin />}>
        <Route path={caminhos.pedirSenha} element={null} />
      </Route>
      <Route element={<LayoutAplicacao />}>
        <Route path={caminhos.portaria} element={<PaginaPortaria />} />
        <Route path={caminhos.consulta} element={<PaginaConsulta />} />
        <Route path={caminhos.registrarEntrada} element={<PaginaRegistrarEntrada />} />
        <Route path={caminhos.entradas} element={<PaginaEntradas />} />
        <Route path={caminhos.encomendas} element={<PaginaEncomendas />} />
        <Route path={caminhos.autorizacoes} element={<PaginaAutorizacoes />} />
        <Route path={caminhos.passagemDeTurno} element={<PaginaPassagemDeTurno />} />
        <Route path={caminhos.unidades} element={<PaginaUnidades />} />
        <Route path={caminhos.unidade} element={<PaginaDaUnidade />} />
        {TELAS_DO_SINDICO.map(({ caminho, tela }) => (
          <Route key={caminho} path={caminho} element={<RotaProtegida perfis={['SINDICO']}>{tela}</RotaProtegida>} />
        ))}
      </Route>
      <Route path="/" element={<Navigate to={inicio} replace />} />
      <Route path="*" element={<PaginaNaoEncontrada />} />
    </Routes>
  );
}
