/**
 * Tela de apoio à administração VIME: gera o QR Code de uma unidade
 * para ser impresso e fixado na kitnet.
 */
import React, { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import { Campo, Cartao, Tela } from '../components/ui';
import { codigoValido, linkDaUnidade, normalizarCodigo } from '../utils/qrcode';
import { cores, espaco } from '../theme';

export default function GerarQrScreen() {
  const [codigo, setCodigo] = useState('VIME-101');
  const valido = codigoValido(codigo);

  return (
    <Tela>
      <Campo
        rotulo="Código da unidade"
        autoCapitalize="characters"
        value={codigo}
        onChangeText={setCodigo}
        erro={valido ? undefined : 'Use de 3 a 30 letras, números ou hífen.'}
      />

      {valido && (
        <Cartao estilo={{ alignItems: 'center' }}>
          <Text style={s.cabecalho}>VIME • Feedback do Inquilino</Text>
          <View style={s.qr}>
            <QRCode value={linkDaUnidade(codigo)} size={220} color={cores.texto} />
          </View>
          <Text style={s.codigo}>{normalizarCodigo(codigo)}</Text>
          <Text style={s.instrucao}>
            Escaneie com a câmera do celular para enviar reclamações, sugestões ou elogios.
          </Text>
          <Text style={s.link}>{linkDaUnidade(codigo)}</Text>
        </Cartao>
      )}

      <Text style={s.nota}>
        Dica: tire um print desta tela ou fotografe o cartão para imprimir e fixar na porta da
        kitnet.
      </Text>
    </Tela>
  );
}

const s = StyleSheet.create({
  cabecalho: { fontSize: 16, fontWeight: '800', color: cores.primaria, marginBottom: espaco.md },
  qr: { padding: espaco.md, backgroundColor: '#fff' },
  codigo: { fontSize: 22, fontWeight: '800', letterSpacing: 2, marginTop: espaco.sm, color: cores.texto },
  instrucao: { textAlign: 'center', color: cores.textoSuave, marginTop: espaco.sm, lineHeight: 20 },
  link: { fontSize: 11, color: cores.textoSuave, marginTop: espaco.sm },
  nota: { color: cores.textoSuave, fontSize: 13, lineHeight: 19 },
});
