import type { UsuarioDoSistemaResponseDTO } from '@/types/dto/usuario';
import { AGORA_FICTICIO } from './relogio';

export interface UsuarioGuardado extends UsuarioDoSistemaResponseDTO {
  senha: string;
  senhaProvisoria: boolean;
  nomesAnteriores: string[];
}

const SENHA_FICTICIA = 'guarita123';

export const IDS_FICTICIOS = {
  marcos: 'a1f04668-5a75-4b95-aa95-253ac3c35725',
  joana: '88120dc5-19bf-418e-9a3e-f0edbeacc821',
  antonio: 'a8aa6dbb-39ce-466e-a6d2-7bf9ca65d6d9',
  helena: '790ed095-a825-4ea0-a19c-127d6a1a7ff6',
  otto: '0ae1e454-b3af-40e2-8874-3c7f1c5cc61d',
} as const;

const SINDICA = 'Helena Prado';

const PESSOAS: UsuarioDoSistemaResponseDTO[] = [
  { id: IDS_FICTICIOS.marcos, nome: 'Marcos Ribeiro', usuario: 'marcos.ribeiro', perfil: 'PORTEIRO', cargo: 'Porteiro', turno: '06h às 18h', ativo: true, cadastro: { por: SINDICA, em: '2026-03-02T09:20' }, desativacao: null, ultimoAcesso: AGORA_FICTICIO },
  { id: IDS_FICTICIOS.joana, nome: 'Joana Melo', usuario: 'joana.melo', perfil: 'PORTEIRO', cargo: 'Porteira', turno: '18h às 06h', ativo: true, cadastro: { por: SINDICA, em: '2026-03-02T09:34' }, desativacao: null, ultimoAcesso: '2026-12-25T20:14' },
  { id: IDS_FICTICIOS.antonio, nome: 'Antônio Farias', usuario: 'antonio.farias', perfil: 'PORTEIRO', cargo: 'Porteiro', turno: null, ativo: true, cadastro: { por: SINDICA, em: '2026-03-16T14:05' }, desativacao: null, ultimoAcesso: '2026-12-26T05:52' },
  { id: IDS_FICTICIOS.helena, nome: SINDICA, usuario: 'helena.prado', perfil: 'SINDICO', cargo: 'Síndica', turno: null, ativo: true, cadastro: { por: null, em: '2026-03-02T08:50' }, desativacao: null, ultimoAcesso: AGORA_FICTICIO },
  { id: IDS_FICTICIOS.otto, nome: 'Otto Lins', usuario: 'otto.lins', perfil: 'PORTEIRO', cargo: 'Porteiro', turno: null, ativo: false, cadastro: { por: SINDICA, em: '2026-05-04T10:12' }, desativacao: { por: SINDICA, em: '2026-09-30T18:20' }, ultimoAcesso: '2026-09-30T17:58' },
];

export const USUARIOS_FICTICIOS: readonly UsuarioGuardado[] = PESSOAS.map((pessoa) => ({
  ...pessoa,
  senha: SENHA_FICTICIA,
  senhaProvisoria: false,
  nomesAnteriores: [],
}));
