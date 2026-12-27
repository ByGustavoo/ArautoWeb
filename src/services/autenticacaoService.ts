import { SENHA_FICTICIA, USUARIOS_FICTICIOS } from '@/mocks/usuarios';
import type { LoginRequestDTO, UsuarioResponseDTO } from '@/types/dto/usuario';

const DEMORA_FICTICIA_MS = 600;

export class ErroCredenciais extends Error {
  constructor() {
    super('Usuário ou senha incorretos.');
    this.name = 'ErroCredenciais';
  }
}

export async function autenticar({ usuario, senha }: LoginRequestDTO): Promise<UsuarioResponseDTO> {
  await new Promise((concluir) => setTimeout(concluir, DEMORA_FICTICIA_MS));

  const encontrado = USUARIOS_FICTICIOS.find((candidato) => candidato.usuario === usuario && candidato.ativo);
  if (!encontrado || senha !== SENHA_FICTICIA) throw new ErroCredenciais();

  const { ativo: _ativo, ...dados } = encontrado;
  return dados;
}
