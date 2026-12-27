import { useNavigate } from 'react-router-dom';
import { Botao } from '@/components/ui/Botao';
import { useTituloDaAba } from '@/hooks/useTituloDaAba';
import { caminhos } from '@/routes/caminhos';
import styles from './PaginaProvisoria.module.css';

export function PaginaProvisoria({ titulo }: { titulo: string }) {
  useTituloDaAba(titulo);
  const navegar = useNavigate();

  return (
    <section className={styles.tela}>
      <h1>{titulo}</h1>
      <p className={styles.texto}>Esta tela ainda não foi construída.</p>
      <Botao variante="secondary" onClick={() => navegar(caminhos.portaria)}>
        Voltar para a Portaria
      </Botao>
    </section>
  );
}
