/**
 * Funções de validação e formatação usadas nos formulários.
 */

export function emailValido(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

/** Telefone brasileiro com DDD: 10 ou 11 dígitos. */
export function telefoneValido(tel: string): boolean {
  const d = tel.replace(/\D/g, '');
  return d.length === 10 || d.length === 11;
}

/** Aplica a máscara (00) 00000-0000 enquanto o usuário digita. */
export function mascaraTelefone(valor: string): string {
  const d = valor.replace(/\D/g, '').slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : '';
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

/** Converte "2026-12-07 14:30:00" em "07/12/2026 14:30". */
export function formatarDataHora(sqlite: string): string {
  const [data, hora = ''] = sqlite.split(' ');
  const [a, m, d] = data.split('-');
  return `${d}/${m}/${a} ${hora.slice(0, 5)}`.trim();
}
