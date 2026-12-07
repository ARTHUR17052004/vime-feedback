/**
 * Contexto de sessão: guarda a unidade (kitnet) lida no QR Code e o
 * inquilino cadastrado neste aparelho. Os valores são persistidos na
 * tabela "config" para sobreviverem ao fechamento do app.
 */
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { getConfig, initDatabase, setConfig } from '../database/db';
import { buscarInquilino, Inquilino } from '../database/inquilinoRepository';

interface Sessao {
  pronto: boolean;
  unidade: string | null;
  inquilino: Inquilino | null;
  definirUnidade: (codigo: string | null) => Promise<void>;
  definirInquilino: (id: number | null) => Promise<void>;
  recarregarInquilino: () => Promise<void>;
}

const Ctx = createContext<Sessao | null>(null);

export function SessaoProvider({ children }: { children: React.ReactNode }) {
  const [pronto, setPronto] = useState(false);
  const [unidade, setUnidade] = useState<string | null>(null);
  const [inquilino, setInquilino] = useState<Inquilino | null>(null);

  // Inicializa o banco e restaura a sessão salva.
  useEffect(() => {
    (async () => {
      await initDatabase();
      const u = await getConfig('unidade_atual');
      const idInq = await getConfig('inquilino_id');
      setUnidade(u);
      if (idInq) setInquilino(await buscarInquilino(Number(idInq)));
      setPronto(true);
    })();
  }, []);

  const definirUnidade = useCallback(async (codigo: string | null) => {
    await setConfig('unidade_atual', codigo);
    setUnidade(codigo);
  }, []);

  const definirInquilino = useCallback(async (id: number | null) => {
    await setConfig('inquilino_id', id === null ? null : String(id));
    setInquilino(id === null ? null : await buscarInquilino(id));
  }, []);

  const recarregarInquilino = useCallback(async () => {
    if (inquilino) setInquilino(await buscarInquilino(inquilino.id));
  }, [inquilino]);

  return (
    <Ctx.Provider
      value={{ pronto, unidade, inquilino, definirUnidade, definirInquilino, recarregarInquilino }}
    >
      {children}
    </Ctx.Provider>
  );
}

export function useSessao(): Sessao {
  const c = useContext(Ctx);
  if (!c) throw new Error('useSessao deve ser usado dentro de <SessaoProvider>');
  return c;
}
