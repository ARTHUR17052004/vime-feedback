/** Rotas do app e seus parâmetros (tipagem do React Navigation). */
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

export type RootStackParamList = {
  BoasVindas: undefined;
  Scanner: undefined;
  GerarQr: undefined;
  CadastroInquilino: { editar?: boolean } | undefined;
  Inicio: undefined;
  Reclamacoes: undefined;
  ReclamacaoForm: { id?: number } | undefined;
  DetalheReclamacao: { id: number };
  Perfil: undefined;
};

export type TelaProps<T extends keyof RootStackParamList> = NativeStackScreenProps<
  RootStackParamList,
  T
>;
