import type { UsuarioResponseDTO } from '@/types/dto/usuario';

interface UsuarioFicticio extends UsuarioResponseDTO {
  ativo: boolean;
}

export const SENHA_FICTICIA = 'guarita123';

export const USUARIOS_FICTICIOS: readonly UsuarioFicticio[] = [
  { id: 1, nome: 'Marcos Ribeiro', usuario: 'marcos.ribeiro', perfil: 'PORTEIRO', cargo: 'Porteiro', turno: '06h às 18h', ativo: true },
  { id: 2, nome: 'Joana Melo', usuario: 'joana.melo', perfil: 'PORTEIRO', cargo: 'Porteira', turno: '18h às 06h', ativo: true },
  { id: 3, nome: 'Antônio Farias', usuario: 'antonio.farias', perfil: 'PORTEIRO', cargo: 'Porteiro', turno: null, ativo: true },
  { id: 4, nome: 'Helena Prado', usuario: 'helena.prado', perfil: 'SINDICO', cargo: 'Síndica', turno: null, ativo: true },
  { id: 5, nome: 'Otto Lins', usuario: 'otto.lins', perfil: 'PORTEIRO', cargo: 'Porteiro', turno: null, ativo: false },
];
