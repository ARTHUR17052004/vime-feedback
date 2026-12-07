/**
 * Repositório de Reclamações — operações CRUD nas tabelas
 * "reclamacoes" e "fotos".
 */
import { getDb } from './db';
import { apagarArquivosDeFotos } from '../utils/fotos';

export const CATEGORIAS = [
  'Manutenção',
  'Elétrica',
  'Hidráulica',
  'Limpeza',
  'Barulho / Vizinhança',
  'Segurança',
  'Internet',
  'Sugestão',
  'Elogio',
  'Outro',
] as const;

export const STATUS = ['Aberta', 'Em andamento', 'Resolvida'] as const;

export type Categoria = (typeof CATEGORIAS)[number];
export type Status = (typeof STATUS)[number];

export interface Reclamacao {
  id: number;
  inquilino_id: number;
  unidade: string;
  categoria: Categoria;
  titulo: string;
  descricao: string;
  status: Status;
  criado_em: string;
  atualizado_em: string;
  total_fotos?: number;
}

export interface Foto {
  id: number;
  reclamacao_id: number;
  uri: string;
}

export interface DadosReclamacao {
  categoria: Categoria;
  titulo: string;
  descricao: string;
  fotos: string[]; // URIs das imagens já salvas no aparelho
}

/** CREATE — registra uma nova reclamação com suas fotos (transação). */
export async function criarReclamacao(
  inquilinoId: number,
  unidade: string,
  dados: DadosReclamacao,
): Promise<number> {
  const db = getDb();
  let novoId = 0;
  await db.withTransactionAsync(async () => {
    const r = await db.runAsync(
      `INSERT INTO reclamacoes (inquilino_id, unidade, categoria, titulo, descricao)
       VALUES (?, ?, ?, ?, ?)`,
      inquilinoId,
      unidade,
      dados.categoria,
      dados.titulo.trim(),
      dados.descricao.trim(),
    );
    novoId = r.lastInsertRowId;
    for (const uri of dados.fotos) {
      await db.runAsync('INSERT INTO fotos (reclamacao_id, uri) VALUES (?, ?)', novoId, uri);
    }
  });
  return novoId;
}

/** READ — lista as reclamações do inquilino (opcionalmente filtradas por status). */
export async function listarReclamacoes(
  inquilinoId: number,
  status?: Status,
): Promise<Reclamacao[]> {
  const filtro = status ? 'AND r.status = ?' : '';
  const params: (number | string)[] = status ? [inquilinoId, status] : [inquilinoId];
  return getDb().getAllAsync<Reclamacao>(
    `SELECT r.*, (SELECT COUNT(*) FROM fotos f WHERE f.reclamacao_id = r.id) AS total_fotos
       FROM reclamacoes r
      WHERE r.inquilino_id = ? ${filtro}
      ORDER BY r.criado_em DESC, r.id DESC`,
    ...params,
  );
}

/** READ — busca uma reclamação pelo id. */
export async function buscarReclamacao(id: number): Promise<Reclamacao | null> {
  return getDb().getFirstAsync<Reclamacao>('SELECT * FROM reclamacoes WHERE id = ?', id);
}

/** READ — fotos de uma reclamação. */
export async function listarFotos(reclamacaoId: number): Promise<Foto[]> {
  return getDb().getAllAsync<Foto>(
    'SELECT * FROM fotos WHERE reclamacao_id = ? ORDER BY id',
    reclamacaoId,
  );
}

/** READ — contagem de reclamações por status (para o painel inicial). */
export async function resumoPorStatus(inquilinoId: number): Promise<Record<Status, number>> {
  const rows = await getDb().getAllAsync<{ status: Status; total: number }>(
    'SELECT status, COUNT(*) AS total FROM reclamacoes WHERE inquilino_id = ? GROUP BY status',
    inquilinoId,
  );
  const resumo: Record<Status, number> = { Aberta: 0, 'Em andamento': 0, Resolvida: 0 };
  rows.forEach((r) => (resumo[r.status] = r.total));
  return resumo;
}

/** UPDATE — altera texto, categoria e fotos de uma reclamação. */
export async function atualizarReclamacao(id: number, dados: DadosReclamacao): Promise<void> {
  const db = getDb();
  const antigas = await listarFotos(id);
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      `UPDATE reclamacoes
          SET categoria = ?, titulo = ?, descricao = ?, atualizado_em = datetime('now','localtime')
        WHERE id = ?`,
      dados.categoria,
      dados.titulo.trim(),
      dados.descricao.trim(),
      id,
    );
    await db.runAsync('DELETE FROM fotos WHERE reclamacao_id = ?', id);
    for (const uri of dados.fotos) {
      await db.runAsync('INSERT INTO fotos (reclamacao_id, uri) VALUES (?, ?)', id, uri);
    }
  });
  // apaga do armazenamento as imagens que foram removidas na edição
  apagarArquivosDeFotos(antigas.map((f) => f.uri).filter((u) => !dados.fotos.includes(u)));
}

/** UPDATE — altera somente o status (uso da administração VIME). */
export async function atualizarStatus(id: number, status: Status): Promise<void> {
  await getDb().runAsync(
    "UPDATE reclamacoes SET status = ?, atualizado_em = datetime('now','localtime') WHERE id = ?",
    status,
    id,
  );
}

/** DELETE — exclui a reclamação, suas fotos no banco e os arquivos de imagem. */
export async function excluirReclamacao(id: number): Promise<void> {
  const fotos = await listarFotos(id);
  await getDb().runAsync('DELETE FROM reclamacoes WHERE id = ?', id);
  apagarArquivosDeFotos(fotos.map((f) => f.uri));
}
