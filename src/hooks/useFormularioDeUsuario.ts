import { useId, useState } from 'react';
import { CAMPOS_DO_USUARIO, validarUsuario } from '@/regras/usuarios';
import type { CampoDoUsuario, FormularioDeUsuario, UsuarioConhecido } from '@/regras/usuarios';

export function useFormularioDeUsuario(
  inicial: FormularioDeUsuario,
  usuarios: readonly UsuarioConhecido[],
  idAtual: string | null,
) {
  const prefixo = useId();
  const [formulario, setFormulario] = useState(inicial);
  const [tentou, setTentou] = useState<Partial<Record<CampoDoUsuario, boolean>>>({});
  const erros = validarUsuario(formulario, usuarios, idAtual);

  const idDe = (campo: CampoDoUsuario) => `${prefixo}-${campo}`;
  const erroDe = (campo: CampoDoUsuario) => (tentou[campo] ? erros[campo] : undefined);
  const mudar = (mudanca: Partial<FormularioDeUsuario>) => setFormulario((atual) => ({ ...atual, ...mudanca }));
  const tentar = (campo: CampoDoUsuario) => setTentou((atual) => ({ ...atual, [campo]: true }));

  const conferir = (): boolean => {
    setTentou({ nome: true, usuario: true, inicio: true, fim: true });
    const primeiro = CAMPOS_DO_USUARIO.find((campo) => erros[campo]);
    if (primeiro) document.getElementById(idDe(primeiro))?.focus();
    return !primeiro;
  };

  const redefinir = (novo: FormularioDeUsuario) => {
    setFormulario(novo);
    setTentou({});
  };

  return { formulario, idDe, erroDe, mudar, tentar, conferir, redefinir };
}

export type ControleDoFormulario = ReturnType<typeof useFormularioDeUsuario>;
