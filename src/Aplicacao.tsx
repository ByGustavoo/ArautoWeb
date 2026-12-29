import { BrowserRouter } from 'react-router-dom';
import { LimiteDeErro } from '@/components/erro/LimiteDeErro';
import { TelaDeFalha } from '@/components/erro/TelaDeFalha';
import { ProvedorCondominio } from '@/providers/ProvedorCondominio';
import { ProvedorSessao } from '@/providers/ProvedorSessao';
import { ProvedorTema } from '@/providers/ProvedorTema';
import { RotasAplicacao } from '@/routes/RotasAplicacao';

export default function Aplicacao() {
  return (
    <LimiteDeErro alternativa={() => <TelaDeFalha />}>
      <BrowserRouter>
        <ProvedorTema>
          <ProvedorCondominio>
            <ProvedorSessao>
              <RotasAplicacao />
            </ProvedorSessao>
          </ProvedorCondominio>
        </ProvedorTema>
      </BrowserRouter>
    </LimiteDeErro>
  );
}
