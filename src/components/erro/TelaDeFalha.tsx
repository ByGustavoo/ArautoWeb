import { RotateCw } from 'lucide-react';
import { Botao } from '@/components/ui/Botao';
import { NOME_APLICACAO } from '@/constants/aplicacao';
import { useTituloDaAba } from '@/hooks/useTituloDaAba';
import { CancelaQuebrada } from './CancelaQuebrada';
import { MolduraDeErro } from './MolduraDeErro';

export function TelaDeFalha() {
  useTituloDaAba('Parou de funcionar');

  return (
    <MolduraDeErro
      falha
      cena={<CancelaQuebrada />}
      sobretitulo="Erro inesperado"
      titulo={`O ${NOME_APLICACAO} parou de funcionar`}
      descricao="Recarregue a página para continuar. Se acontecer de novo, anote as entradas no papel e avise o síndico."
      acoes={
        <Botao icone={RotateCw} onClick={() => window.location.reload()}>
          Recarregar a página
        </Botao>
      }
    />
  );
}
