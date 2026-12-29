import { BrowserRouter } from 'react-router-dom';
import { ProvedorCondominio } from '@/providers/ProvedorCondominio';
import { ProvedorSessao } from '@/providers/ProvedorSessao';
import { ProvedorTema } from '@/providers/ProvedorTema';
import { RotasAplicacao } from '@/routes/RotasAplicacao';

export default function Aplicacao() {
  return (
    <BrowserRouter>
      <ProvedorTema>
        <ProvedorCondominio>
          <ProvedorSessao>
            <RotasAplicacao />
          </ProvedorSessao>
        </ProvedorCondominio>
      </ProvedorTema>
    </BrowserRouter>
  );
}
