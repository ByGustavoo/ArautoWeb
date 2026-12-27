import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useSessao } from '@/providers/ProvedorSessao';
import type { PerfilUsuario } from '@/types/dto/usuario';
import { caminhos, telaInicial } from './caminhos';

interface RotaProtegidaProps {
  perfis?: readonly PerfilUsuario[];
  children: ReactNode;
}

export function RotaProtegida({ perfis, children }: RotaProtegidaProps) {
  const { usuario } = useSessao();

  if (!usuario) return <Navigate to={caminhos.login} replace />;
  if (perfis && !perfis.includes(usuario.perfil)) return <Navigate to={telaInicial(usuario.perfil)} replace />;
  return children;
}
