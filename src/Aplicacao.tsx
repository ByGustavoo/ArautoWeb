import { BrowserRouter } from 'react-router-dom';
import { ProvedorSessao } from '@/providers/ProvedorSessao';
import { ProvedorTema } from '@/providers/ProvedorTema';
import { RotasAplicacao } from '@/routes/RotasAplicacao';

export default function Aplicacao() {
  return (
    <BrowserRouter>
      <ProvedorTema>
        <ProvedorSessao>
          <RotasAplicacao />
        </ProvedorSessao>
      </ProvedorTema>
    </BrowserRouter>
  );
}
