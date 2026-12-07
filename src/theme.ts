/**
 * Paleta e espaçamentos do app. Cores com bom contraste e botões
 * grandes, pensando em inquilinos de todas as idades.
 */
export const cores = {
  primaria: '#0F5C55',
  primariaClara: '#E3F1EF',
  destaque: '#F2A33A',
  fundo: '#F6F7F8',
  cartao: '#FFFFFF',
  texto: '#1B2125',
  textoSuave: '#5E6A71',
  borda: '#D9DEE1',
  perigo: '#C0392B',
  perigoClaro: '#FBEAE8',
  status: {
    Aberta: { fundo: '#FDEFD9', texto: '#8A5300' },
    'Em andamento': { fundo: '#E2ECFB', texto: '#1C4E9C' },
    Resolvida: { fundo: '#E1F4E6', texto: '#1E6B35' },
  },
} as const;

export const espaco = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 } as const;
export const raio = 12;
