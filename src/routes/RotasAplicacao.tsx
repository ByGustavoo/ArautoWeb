import { Navigate, Route, Routes } from 'react-router-dom';
import { LayoutAplicacao } from '@/layouts/LayoutAplicacao';
import { PaginaAutorizacoes } from '@/pages/autorizacoes/PaginaAutorizacoes';
import { PaginaConsulta } from '@/pages/consulta/PaginaConsulta';
import { PaginaDashboard } from '@/pages/dashboard/PaginaDashboard';
import { PaginaEncomendas } from '@/pages/encomendas/PaginaEncomendas';
import { PaginaEntradas } from '@/pages/entradas/PaginaEntradas';
import { PaginaLogin } from '@/pages/login/PaginaLogin';
import { PaginaPassagemDeTurno } from '@/pages/passagem/PaginaPassagemDeTurno';
import { PaginaPortaria } from '@/pages/portaria/PaginaPortaria';
import { PaginaProvisoria } from '@/pages/provisoria/PaginaProvisoria';
import { PaginaRegistrarEntrada } from '@/pages/registro/PaginaRegistrarEntrada';
import { PaginaDaUnidade } from '@/pages/unidades/PaginaDaUnidade';
import { PaginaUnidades } from '@/pages/unidades/PaginaUnidades';
import { useSessao } from '@/providers/ProvedorSessao';
import { caminhos, telaInicial } from './caminhos';
import { RotaProtegida } from './RotaProtegida';

const PROVISORIAS_DO_SINDICO = [
  { caminho: caminhos.importar, titulo: 'Importar planilha' },
  { caminho: caminhos.relatorios, titulo: 'Relatórios' },
  { caminho: caminhos.registroDeAcoes, titulo: 'Registro de ações' },
  { caminho: caminhos.usuarios, titulo: 'Usuários do sistema' },
];

export function RotasAplicacao() {
  const { usuario } = useSessao();
  const inicio = usuario ? telaInicial(usuario.perfil) : caminhos.login;

  return (
    <Routes>
      <Route path={caminhos.login} element={usuario ? <Navigate to={inicio} replace /> : <PaginaLogin />} />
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
        <Route
          path={caminhos.dashboard}
          element={
            <RotaProtegida perfis={['SINDICO']}>
              <PaginaDashboard />
            </RotaProtegida>
          }
        />
        {PROVISORIAS_DO_SINDICO.map(({ caminho, titulo }) => (
          <Route
            key={caminho}
            path={caminho}
            element={
              <RotaProtegida perfis={['SINDICO']}>
                <PaginaProvisoria titulo={titulo} />
              </RotaProtegida>
            }
          />
        ))}
      </Route>
      <Route path="*" element={<Navigate to={inicio} replace />} />
    </Routes>
  );
}
