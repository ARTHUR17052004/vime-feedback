/**
 * Componentes visuais reutilizáveis: Botão, Campo de texto, Selo de
 * status, Cartão e Tela com rolagem.
 */
import React from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from 'react-native';
import { cores, espaco, raio } from '../theme';
import type { Status } from '../database/reclamacaoRepository';

type Variante = 'primario' | 'secundario' | 'perigo';

export function Botao({
  titulo,
  onPress,
  variante = 'primario',
  carregando,
  desabilitado,
  estilo,
}: {
  titulo: string;
  onPress: () => void;
  variante?: Variante;
  carregando?: boolean;
  desabilitado?: boolean;
  estilo?: ViewStyle;
}) {
  const v = estilosBotao[variante];
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      disabled={desabilitado || carregando}
      style={({ pressed }) => [
        s.botao,
        v.caixa,
        (desabilitado || carregando) && { opacity: 0.5 },
        pressed && { opacity: 0.8 },
        estilo,
      ]}
    >
      {carregando ? (
        <ActivityIndicator color={v.texto.color} />
      ) : (
        <Text style={[s.botaoTexto, v.texto]}>{titulo}</Text>
      )}
    </Pressable>
  );
}

export function Campo({
  rotulo,
  erro,
  ...props
}: TextInputProps & { rotulo: string; erro?: string }) {
  return (
    <View style={{ marginBottom: espaco.md }}>
      <Text style={s.rotulo}>{rotulo}</Text>
      <TextInput
        placeholderTextColor={cores.textoSuave}
        {...props}
        style={[s.input, props.multiline && s.inputMulti, erro ? s.inputErro : null, props.style]}
      />
      {erro ? <Text style={s.erro}>{erro}</Text> : null}
    </View>
  );
}

export function SeloStatus({ status }: { status: Status }) {
  const c = cores.status[status];
  return (
    <View style={[s.selo, { backgroundColor: c.fundo }]}>
      <Text style={[s.seloTexto, { color: c.texto }]}>{status}</Text>
    </View>
  );
}

export function Cartao({ children, estilo }: { children: React.ReactNode; estilo?: ViewStyle }) {
  return <View style={[s.cartao, estilo]}>{children}</View>;
}

export function Tela({ children }: { children: React.ReactNode }) {
  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: cores.fundo }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={s.tela} keyboardShouldPersistTaps="handled">
        {children}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const estilosBotao = {
  primario: StyleSheet.create({
    caixa: { backgroundColor: cores.primaria },
    texto: { color: '#fff' },
  }),
  secundario: StyleSheet.create({
    caixa: { backgroundColor: cores.cartao, borderWidth: 1.5, borderColor: cores.primaria },
    texto: { color: cores.primaria },
  }),
  perigo: StyleSheet.create({
    caixa: { backgroundColor: cores.perigoClaro, borderWidth: 1.5, borderColor: cores.perigo },
    texto: { color: cores.perigo },
  }),
};

const s = StyleSheet.create({
  tela: { padding: espaco.md, paddingBottom: espaco.xl * 2 },
  botao: {
    minHeight: 52,
    borderRadius: raio,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: espaco.md,
    marginBottom: espaco.sm,
  },
  botaoTexto: { fontSize: 16, fontWeight: '700' },
  rotulo: { fontSize: 14, fontWeight: '600', color: cores.texto, marginBottom: espaco.xs },
  input: {
    backgroundColor: cores.cartao,
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: raio,
    paddingHorizontal: espaco.md,
    paddingVertical: 12,
    fontSize: 16,
    color: cores.texto,
  },
  inputMulti: { minHeight: 120, textAlignVertical: 'top' },
  inputErro: { borderColor: cores.perigo },
  erro: { color: cores.perigo, fontSize: 13, marginTop: espaco.xs },
  selo: { alignSelf: 'flex-start', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 3 },
  seloTexto: { fontSize: 12, fontWeight: '700' },
  cartao: {
    backgroundColor: cores.cartao,
    borderRadius: raio,
    padding: espaco.md,
    marginBottom: espaco.md,
    borderWidth: 1,
    borderColor: cores.borda,
  },
});
