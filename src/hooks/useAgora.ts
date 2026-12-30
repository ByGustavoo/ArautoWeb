import { useEffect, useState } from 'react';
import { escreverDataHoraLocal } from '@/utils/datas';

const MS_POR_MINUTO = 60_000;

const agoraMesmo = () => escreverDataHoraLocal(new Date());

export function useAgora(): string {
  const [agora, setAgora] = useState(agoraMesmo);

  useEffect(() => {
    let espera = 0;
    const acertar = () => {
      window.clearTimeout(espera);
      setAgora(agoraMesmo());
      espera = window.setTimeout(acertar, MS_POR_MINUTO - (Date.now() % MS_POR_MINUTO));
    };
    acertar();
    document.addEventListener('visibilitychange', acertar);
    return () => {
      window.clearTimeout(espera);
      document.removeEventListener('visibilitychange', acertar);
    };
  }, []);

  return agora;
}
