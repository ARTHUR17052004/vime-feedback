/**
 * Leitor de QR Code interno (expo-camera). Ao ler um QR válido da VIME,
 * define a unidade atual da sessão.
 */
import React, { useRef, useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Botao, Tela } from '../components/ui';
import { useSessao } from '../context/SessaoContext';
import { extrairCodigoUnidade } from '../utils/qrcode';
import { cores, espaco } from '../theme';
import type { TelaProps } from '../navigation/types';

export default function ScannerScreen({ navigation }: TelaProps<'Scanner'>) {
  const [permissao, pedirPermissao] = useCameraPermissions();
  const { unidade, definirUnidade } = useSessao();
  const [lido, setLido] = useState(false);
  const travado = useRef(false); // evita leituras duplicadas

  if (!permissao) return <View style={{ flex: 1 }} />;

  if (!permissao.granted) {
    return (
      <Tela>
        <Text style={s.texto}>
          Precisamos da câmera para ler o QR Code fixado na sua kitnet.
        </Text>
        <Botao titulo="Permitir câmera" onPress={pedirPermissao} />
      </Tela>
    );
  }

  async function aoLer({ data }: { data: string }) {
    if (travado.current) return;
    travado.current = true;
    const codigo = extrairCodigoUnidade(data);
    if (!codigo) {
      Alert.alert('QR Code não reconhecido', 'Este QR Code não pertence a uma unidade VIME.', [
        { text: 'Tentar de novo', onPress: () => (travado.current = false) },
      ]);
      return;
    }
    setLido(true);
    const tinhaUnidade = !!unidade;
    await definirUnidade(codigo);
    // Se já havia unidade, a pilha de telas continua a mesma: volta.
    // Se não havia, o App troca automaticamente para o fluxo de cadastro.
    if (tinhaUnidade && navigation.canGoBack()) {
      Alert.alert('Unidade identificada', `Você está na unidade ${codigo}.`);
      navigation.goBack();
    }
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#000' }}>
      <CameraView
        style={StyleSheet.absoluteFill}
        facing="back"
        barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
        onBarcodeScanned={lido ? undefined : aoLer}
      />
      <View style={s.mira} pointerEvents="none" />
      <Text style={s.dica}>Aponte para o QR Code da sua kitnet VIME</Text>
    </View>
  );
}

const s = StyleSheet.create({
  texto: { fontSize: 16, color: cores.texto, marginBottom: espaco.md, lineHeight: 22 },
  mira: {
    position: 'absolute',
    alignSelf: 'center',
    top: '25%',
    width: 240,
    height: 240,
    borderWidth: 3,
    borderColor: cores.destaque,
    borderRadius: 20,
  },
  dica: {
    position: 'absolute',
    bottom: 60,
    alignSelf: 'center',
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
    backgroundColor: 'rgba(0,0,0,0.55)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 999,
  },
});
