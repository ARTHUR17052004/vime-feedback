/**
 * Formato do QR Code fixado em cada kitnet da VIME.
 *
 * O QR contém um link no formato:   vimefeedback://kitnet/<CODIGO>
 *   ex.: vimefeedback://kitnet/VIME-CENTRO-101
 *
 * - Lido pela câmera do celular, o link abre o app direto na unidade.
 * - Lido pelo leitor interno do app, o código é extraído do link.
 * - Também aceitamos o código puro (ex.: "VIME-CENTRO-101").
 */
import * as Linking from 'expo-linking';

export const ESQUEMA = 'vimefeedback';

/** Gera o conteúdo do QR Code para uma unidade. */
export function linkDaUnidade(codigo: string): string {
  return `${ESQUEMA}://kitnet/${encodeURIComponent(normalizarCodigo(codigo))}`;
}

/** Padroniza o código da unidade (maiúsculas, sem espaços). */
export function normalizarCodigo(codigo: string): string {
  return codigo.trim().toUpperCase().replace(/\s+/g, '-');
}

/** Código válido: letras, números e hífen, de 3 a 30 caracteres. */
export function codigoValido(codigo: string): boolean {
  return /^[A-Z0-9-]{3,30}$/.test(normalizarCodigo(codigo));
}

/**
 * Extrai o código da unidade a partir do texto lido no QR Code ou de um
 * link recebido pelo sistema. Devolve null se o conteúdo não for da VIME.
 */
export function extrairCodigoUnidade(texto: string | null | undefined): string | null {
  if (!texto) return null;
  const valor = texto.trim();

  if (valor.includes('://')) {
    const { hostname, path, queryParams } = Linking.parse(valor);
    // vimefeedback://kitnet/CODIGO  ou  exp://.../--/kitnet/CODIGO (Expo Go)
    const partes = [hostname, ...(path ?? '').split('/')].filter(Boolean) as string[];
    const i = partes.indexOf('kitnet');
    const codigo =
      i >= 0 && partes[i + 1] ? decodeURIComponent(partes[i + 1]) : (queryParams?.unidade as string);
    return codigo && codigoValido(codigo) ? normalizarCodigo(codigo) : null;
  }

  return codigoValido(valor) ? normalizarCodigo(valor) : null;
}
