import type { UsuarioDoSistemaResponseDTO } from '@/types/dto/usuario';
import { AGORA_FICTICIO } from './relogio';

export interface UsuarioGuardado extends UsuarioDoSistemaResponseDTO {
  senha: string;
  senhaProvisoria: boolean;
  nomesAnteriores: string[];
}

export const SENHA_FICTICIA = 'guarita123';

const SINDICA = 'Helena Prado';

const PESSOAS: UsuarioDoSistemaResponseDTO[] = [
  { id: 1, nome: 'Marcos Ribeiro', usuario: 'marcos.ribeiro', perfil: 'PORTEIRO', cargo: 'Porteiro', turno: '06h às 18h', ativo: true, cadastro: { por: SINDICA, em: '2026-03-02T09:20' }, desativacao: null, ultimoAcesso: AGORA_FICTICIO },
  { id: 2, nome: 'Joana Melo', usuario: 'joana.melo', perfil: 'PORTEIRO', cargo: 'Porteira', turno: '18h às 06h', ativo: true, cadastro: { por: SINDICA, em: '2026-03-02T09:34' }, desativacao: null, ultimoAcesso: '2026-12-25T20:14' },
  { id: 3, nome: 'Antônio Farias', usuario: 'antonio.farias', perfil: 'PORTEIRO', cargo: 'Porteiro', turno: null, ativo: true, cadastro: { por: SINDICA, em: '2026-03-16T14:05' }, desativacao: null, ultimoAcesso: '2026-12-26T05:52' },
  { id: 4, nome: SINDICA, usuario: 'helena.prado', perfil: 'SINDICO', cargo: 'Síndica', turno: null, ativo: true, cadastro: { por: null, em: '2026-03-02T08:50' }, desativacao: null, ultimoAcesso: AGORA_FICTICIO },
  { id: 5, nome: 'Otto Lins', usuario: 'otto.lins', perfil: 'PORTEIRO', cargo: 'Porteiro', turno: null, ativo: false, cadastro: { por: SINDICA, em: '2026-05-04T10:12' }, desativacao: { por: SINDICA, em: '2026-09-30T18:20' }, ultimoAcesso: '2026-09-30T17:58' },
];

export const USUARIOS_FICTICIOS: readonly UsuarioGuardado[] = PESSOAS.map((pessoa) => ({
  ...pessoa,
  senha: SENHA_FICTICIA,
  senhaProvisoria: false,
  nomesAnteriores: [],
}));
