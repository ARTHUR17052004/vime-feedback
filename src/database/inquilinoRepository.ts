/**
 * Repositório de Inquilinos — operações CRUD na tabela "inquilinos".
 */
import { getDb } from './db';
import { apagarArquivosDeFotos } from '../utils/fotos';

export interface Inquilino {
  id: number;
  nome: string;
  telefone: string;
  email: string;
  unidade: string;
  criado_em: string;
}

export type NovoInquilino = Omit<Inquilino, 'id' | 'criado_em'>;

/** CREATE — insere um inquilino e devolve o id gerado. */
export async function criarInquilino(dados: NovoInquilino): Promise<number> {
  const r = await getDb().runAsync(
    'INSERT INTO inquilinos (nome, telefone, email, unidade) VALUES (?, ?, ?, ?)',
    dados.nome.trim(),
    dados.telefone.trim(),
    dados.email.trim().toLowerCase(),
    dados.unidade.trim().toUpperCase(),
  );
  return r.lastInsertRowId;
}

/** READ — busca um inquilino pelo id. */
export async function buscarInquilino(id: number): Promise<Inquilino | null> {
  return getDb().getFirstAsync<Inquilino>('SELECT * FROM inquilinos WHERE id = ?', id);
}

/** READ — lista todos os inquilinos cadastrados neste aparelho. */
export async function listarInquilinos(): Promise<Inquilino[]> {
  return getDb().getAllAsync<Inquilino>('SELECT * FROM inquilinos ORDER BY nome');
}

/** UPDATE — atualiza os dados de um inquilino. */
export async function atualizarInquilino(id: number, dados: NovoInquilino): Promise<void> {
  await getDb().runAsync(
    'UPDATE inquilinos SET nome = ?, telefone = ?, email = ?, unidade = ? WHERE id = ?',
    dados.nome.trim(),
    dados.telefone.trim(),
    dados.email.trim().toLowerCase(),
    dados.unidade.trim().toUpperCase(),
    id,
  );
}

/**
 * DELETE — exclui o inquilino. As reclamações e fotos são removidas
 * em cascata (ON DELETE CASCADE) e os arquivos de imagem são apagados.
 */
export async function excluirInquilino(id: number): Promise<void> {
  const fotos = await getDb().getAllAsync<{ uri: string }>(
    `SELECT f.uri FROM fotos f
       JOIN reclamacoes r ON r.id = f.reclamacao_id
      WHERE r.inquilino_id = ?`,
    id,
  );
  await getDb().runAsync('DELETE FROM inquilinos WHERE id = ?', id);
  apagarArquivosDeFotos(fotos.map((f) => f.uri));
}
