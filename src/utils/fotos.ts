/**
 * Utilitários de fotos: captura pela câmera, seleção na galeria e
 * cópia das imagens para a pasta privada do app (para que continuem
 * existindo mesmo que o usuário apague a foto da galeria).
 */
import * as ImagePicker from 'expo-image-picker';
import { Directory, File, Paths } from 'expo-file-system';
import { Alert } from 'react-native';

const MAX_FOTOS = 5;

function pastaFotos(): Directory {
  const dir = new Directory(Paths.document, 'fotos');
  if (!dir.exists) dir.create();
  return dir;
}

/** Copia a imagem temporária para a pasta do app e devolve a nova URI. */
function salvarCopia(uriOrigem: string): string {
  try {
    const origem = new File(uriOrigem);
    const extensao = uriOrigem.split('.').pop()?.split('?')[0] || 'jpg';
    const destino = new File(pastaFotos(), `foto_${Date.now()}_${Math.round(Math.random() * 1e6)}.${extensao}`);
    origem.copy(destino);
    return destino.uri;
  } catch {
    // Se a cópia falhar (ex.: na Web), mantém a URI original.
    return uriOrigem;
  }
}

/** Abre a câmera e devolve a URI da foto tirada (ou null). */
export async function tirarFoto(): Promise<string | null> {
  const perm = await ImagePicker.requestCameraPermissionsAsync();
  if (!perm.granted) {
    Alert.alert('Permissão negada', 'Autorize o uso da câmera para anexar fotos.');
    return null;
  }
  const r = await ImagePicker.launchCameraAsync({ quality: 0.6 });
  if (r.canceled || !r.assets?.length) return null;
  return salvarCopia(r.assets[0].uri);
}

/** Abre a galeria e devolve as URIs escolhidas (respeitando o limite restante). */
export async function escolherDaGaleria(jaAnexadas: number): Promise<string[]> {
  const restante = MAX_FOTOS - jaAnexadas;
  if (restante <= 0) {
    Alert.alert('Limite atingido', `Cada reclamação pode ter no máximo ${MAX_FOTOS} fotos.`);
    return [];
  }
  const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!perm.granted) {
    Alert.alert('Permissão negada', 'Autorize o acesso às fotos para anexar imagens.');
    return [];
  }
  const r = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsMultipleSelection: true,
    selectionLimit: restante,
    quality: 0.6,
  });
  if (r.canceled || !r.assets?.length) return [];
  return r.assets.slice(0, restante).map((a) => salvarCopia(a.uri));
}

/** Apaga arquivos de imagem do armazenamento do app (ignora erros). */
export function apagarArquivosDeFotos(uris: string[]): void {
  for (const uri of uris) {
    try {
      const f = new File(uri);
      if (f.exists) f.delete();
    } catch {
      /* arquivo já removido ou fora da pasta do app */
    }
  }
}

export { MAX_FOTOS };
