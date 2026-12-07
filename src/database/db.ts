/**
 * Camada de acesso ao banco de dados local (SQLite).
 *
 * O banco "vime_feedback.db" fica salvo no próprio celular e possui 4 tabelas:
 *  - inquilinos   : cadastro do inquilino que usa o app
 *  - reclamacoes  : reclamações, sugestões e elogios enviados
 *  - fotos        : fotos anexadas a cada reclamação (1:N)
 *  - config       : pares chave/valor (unidade atual, inquilino logado)
 */
import * as SQLite from 'expo-sqlite';

let db: SQLite.SQLiteDatabase | null = null;

/** Retorna a conexão única (singleton) com o banco. */
export function getDb(): SQLite.SQLiteDatabase {
  if (!db) {
    db = SQLite.openDatabaseSync('vime_feedback.db');
  }
  return db;
}

/** Cria as tabelas na primeira execução (migração idempotente). */
export async function initDatabase(): Promise<void> {
  const conn = getDb();
  await conn.execAsync(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS inquilinos (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      nome       TEXT    NOT NULL,
      telefone   TEXT    NOT NULL,
      email      TEXT    NOT NULL,
      unidade    TEXT    NOT NULL,
      criado_em  TEXT    NOT NULL DEFAULT (datetime('now','localtime'))
    );

    CREATE TABLE IF NOT EXISTS reclamacoes (
      id            INTEGER PRIMARY KEY AUTOINCREMENT,
      inquilino_id  INTEGER NOT NULL REFERENCES inquilinos(id) ON DELETE CASCADE,
      unidade       TEXT    NOT NULL,
      categoria     TEXT    NOT NULL,
      titulo        TEXT    NOT NULL,
      descricao     TEXT    NOT NULL,
      status        TEXT    NOT NULL DEFAULT 'Aberta',
      criado_em     TEXT    NOT NULL DEFAULT (datetime('now','localtime')),
      atualizado_em TEXT    NOT NULL DEFAULT (datetime('now','localtime'))
    );

    CREATE TABLE IF NOT EXISTS fotos (
      id             INTEGER PRIMARY KEY AUTOINCREMENT,
      reclamacao_id  INTEGER NOT NULL REFERENCES reclamacoes(id) ON DELETE CASCADE,
      uri            TEXT    NOT NULL
    );

    CREATE TABLE IF NOT EXISTS config (
      chave TEXT PRIMARY KEY,
      valor TEXT
    );
  `);
}

/** Lê um valor de configuração. */
export async function getConfig(chave: string): Promise<string | null> {
  const row = await getDb().getFirstAsync<{ valor: string | null }>(
    'SELECT valor FROM config WHERE chave = ?',
    chave,
  );
  return row?.valor ?? null;
}

/** Grava (ou apaga, se valor for null) um valor de configuração. */
export async function setConfig(chave: string, valor: string | null): Promise<void> {
  if (valor === null) {
    await getDb().runAsync('DELETE FROM config WHERE chave = ?', chave);
  } else {
    await getDb().runAsync(
      'INSERT INTO config (chave, valor) VALUES (?, ?) ON CONFLICT(chave) DO UPDATE SET valor = excluded.valor',
      chave,
      valor,
    );
  }
}
