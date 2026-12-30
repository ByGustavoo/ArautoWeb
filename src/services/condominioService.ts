import { REGISTROS_DA_SESSAO, guardarCadastro } from '@/mocks/registros';
import { AGORA_FICTICIO } from '@/mocks/relogio';
import { limparNomeDoCondominio, validarNomeDoCondominio } from '@/regras/condominio';
import { ehSindico } from '@/regras/usuarios';
import type { CondominioResponseDTO, MudarNomeDoCondominioRequestDTO } from '@/types/dto/condominio';
import type { UsuarioResponseDTO } from '@/types/dto/usuario';

const DEMORA_FICTICIA_MS = 150;

const esperar = () => new Promise((concluir) => setTimeout(concluir, DEMORA_FICTICIA_MS));

export async function buscarCondominio(): Promise<CondominioResponseDTO> {
  await esperar();
  return REGISTROS_DA_SESSAO.condominio;
}

export async function mudarNomeDoCondominio(
  { nome }: MudarNomeDoCondominioRequestDTO,
  autor: UsuarioResponseDTO,
): Promise<void> {
  await esperar();
  if (!ehSindico(autor)) throw new Error('Só o síndico pode mudar o nome do condomínio.');
  const erro = validarNomeDoCondominio(nome);
  if (erro) throw new Error(erro);

  const sessao = REGISTROS_DA_SESSAO;
  const antigo = sessao.condominio.nome;
  const novo = limparNomeDoCondominio(nome);
  if (novo === antigo) return;
  const mudanca = { por: autor.nome, em: AGORA_FICTICIO };
  sessao.condominio = { ...sessao.condominio, nome: novo, mudanca };
  sessao.nomesDoCondominio.push({ antigo, novo, ...mudanca });
  guardarCadastro();
}
