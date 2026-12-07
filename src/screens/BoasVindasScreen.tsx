/**
 * Tela inicial exibida quando o app ainda não sabe em qual kitnet o
 * inquilino está. Ele pode escanear o QR Code ou digitar o código.
 */
import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Botao, Campo, Tela } from '../components/ui';
import { useSessao } from '../context/SessaoContext';
import { codigoValido, normalizarCodigo } from '../utils/qrcode';
import { cores, espaco } from '../theme';
import type { TelaProps } from '../navigation/types';

export default function BoasVindasScreen({ navigation }: TelaProps<'BoasVindas'>) {
  const { definirUnidade } = useSessao();
  const [codigo, setCodigo] = useState('');
  const [erro, setErro] = useState('');

  async function confirmarCodigo() {
    if (!codigoValido(codigo)) {
      setErro('Código inválido. Use o código impresso abaixo do QR Code (ex.: VIME-101).');
      return;
    }
    await definirUnidade(normalizarCodigo(codigo));
  }

  return (
    <View style={{ flex: 1, backgroundColor: cores.fundo }}>
      <SafeAreaView edges={['top']} style={s.topo}>
        <Text style={s.marca}>VIME</Text>
        <Text style={s.titulo}>Feedback do Inquilino</Text>
        <Text style={s.subtitulo}>
          Reclamações, sugestões e elogios sobre a sua kitnet, direto para a administração.
        </Text>
      </SafeAreaView>

      <Tela>
        <Text style={s.passo}>1. Escaneie o QR Code fixado na sua kitnet</Text>
        <Botao titulo="📷  Escanear QR Code" onPress={() => navigation.navigate('Scanner')} />

        <Text style={[s.passo, { marginTop: espaco.lg }]}>ou digite o código da unidade</Text>
        <Campo
          rotulo="Código da unidade"
          placeholder="Ex.: VIME-101"
          autoCapitalize="characters"
          value={codigo}
          onChangeText={(t) => {
            setCodigo(t);
            setErro('');
          }}
          erro={erro}
        />
        <Botao titulo="Continuar" variante="secundario" onPress={confirmarCodigo} />

        <Text style={s.admin} onPress={() => navigation.navigate('GerarQr')}>
          Administração VIME: gerar QR Code de uma unidade
        </Text>
      </Tela>
    </View>
  );
}

const s = StyleSheet.create({
  topo: {
    backgroundColor: cores.primaria,
    paddingHorizontal: espaco.lg,
    paddingBottom: espaco.xl,
    paddingTop: espaco.lg,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  marca: { color: cores.destaque, fontSize: 16, fontWeight: '800', letterSpacing: 4, marginTop: espaco.md },
  titulo: { color: '#fff', fontSize: 28, fontWeight: '800', marginTop: espaco.xs },
  subtitulo: { color: '#D6ECE9', fontSize: 15, marginTop: espaco.sm, lineHeight: 21 },
  passo: { fontSize: 15, fontWeight: '700', color: cores.texto, marginBottom: espaco.sm },
  admin: {
    marginTop: espaco.xl,
    textAlign: 'center',
    color: cores.primaria,
    textDecorationLine: 'underline',
    fontSize: 14,
  },
});
