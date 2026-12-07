/**
 * Detalhes da solicitação (READ), com fotos ampliáveis, atualização de
 * status pela administração (UPDATE), edição e exclusão com confirmação
 * (DELETE).
 */
import React, { useCallback, useState } from 'react';
import { Alert, Image, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Botao, Cartao, SeloStatus, Tela } from '../components/ui';
import {
  atualizarStatus,
  buscarReclamacao,
  excluirReclamacao,
  Foto,
  listarFotos,
  Reclamacao,
  Status,
  STATUS,
} from '../database/reclamacaoRepository';
import { formatarDataHora } from '../utils/validacao';
import { cores, espaco, raio } from '../theme';
import type { TelaProps } from '../navigation/types';

export default function DetalheReclamacaoScreen({ navigation, route }: TelaProps<'DetalheReclamacao'>) {
  const { id } = route.params;
  const [rec, setRec] = useState<Reclamacao | null>(null);
  const [fotos, setFotos] = useState<Foto[]>([]);
  const [ampliada, setAmpliada] = useState<string | null>(null);

  const carregar = useCallback(async () => {
    setRec(await buscarReclamacao(id));
    setFotos(await listarFotos(id));
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [carregar]),
  );

  if (!rec) return null;

  async function mudarStatus(st: Status) {
    await atualizarStatus(id, st);
    await carregar();
  }

  function confirmarExclusao() {
    Alert.alert('Excluir solicitação?', `A solicitação #${id} e suas fotos serão apagadas.`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: async () => {
          await excluirReclamacao(id);
          navigation.goBack();
        },
      },
    ]);
  }

  return (
    <Tela>
      <Cartao>
        <View style={s.topo}>
          <Text style={s.categoria}>{rec.categoria}</Text>
          <SeloStatus status={rec.status} />
        </View>
        <Text style={s.titulo}>{rec.titulo}</Text>
        <Text style={s.descricao}>{rec.descricao}</Text>
        <Text style={s.meta}>Solicitação #{rec.id} • Unidade {rec.unidade}</Text>
        <Text style={s.meta}>Aberta em {formatarDataHora(rec.criado_em)}</Text>
        {rec.atualizado_em !== rec.criado_em && (
          <Text style={s.meta}>Atualizada em {formatarDataHora(rec.atualizado_em)}</Text>
        )}
      </Cartao>

      {fotos.length > 0 && (
        <>
          <Text style={s.secao}>Fotos</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: espaco.md }}>
            {fotos.map((f) => (
              <Pressable key={f.id} onPress={() => setAmpliada(f.uri)}>
                <Image source={{ uri: f.uri }} style={s.foto} />
              </Pressable>
            ))}
          </ScrollView>
        </>
      )}

      <Text style={s.secao}>Status (uso da administração VIME)</Text>
      <View style={s.status}>
        {STATUS.map((st) => (
          <Pressable
            key={st}
            onPress={() => mudarStatus(st)}
            style={[s.chip, rec.status === st && { backgroundColor: cores.status[st].fundo, borderColor: cores.status[st].texto }]}
          >
            <Text style={[s.chipTexto, rec.status === st && { color: cores.status[st].texto, fontWeight: '800' }]}>{st}</Text>
          </Pressable>
        ))}
      </View>

      <Botao titulo="Editar" onPress={() => navigation.navigate('ReclamacaoForm', { id })} />
      <Botao titulo="Excluir" variante="perigo" onPress={confirmarExclusao} />

      <Modal visible={!!ampliada} transparent animationType="fade" onRequestClose={() => setAmpliada(null)}>
        <Pressable style={s.modal} onPress={() => setAmpliada(null)}>
          {ampliada && <Image source={{ uri: ampliada }} style={s.fotoGrande} resizeMode="contain" />}
          <Text style={s.fechar}>Toque para fechar</Text>
        </Pressable>
      </Modal>
    </Tela>
  );
}

const s = StyleSheet.create({
  topo: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  categoria: { fontSize: 12, fontWeight: '700', color: cores.primaria, textTransform: 'uppercase' },
  titulo: { fontSize: 20, fontWeight: '800', color: cores.texto, marginTop: espaco.sm },
  descricao: { fontSize: 16, color: cores.texto, lineHeight: 23, marginTop: espaco.sm },
  meta: { fontSize: 13, color: cores.textoSuave, marginTop: espaco.xs },
  secao: { fontSize: 14, fontWeight: '700', color: cores.texto, marginBottom: espaco.sm },
  foto: { width: 120, height: 120, borderRadius: raio, marginRight: espaco.sm, backgroundColor: cores.borda },
  status: { flexDirection: 'row', gap: espaco.sm, marginBottom: espaco.lg, flexWrap: 'wrap' },
  chip: { borderWidth: 1, borderColor: cores.borda, backgroundColor: cores.cartao, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8 },
  chipTexto: { color: cores.textoSuave },
  modal: { flex: 1, backgroundColor: 'rgba(0,0,0,0.92)', justifyContent: 'center', alignItems: 'center' },
  fotoGrande: { width: '100%', height: '80%' },
  fechar: { color: '#fff', marginTop: espaco.md },
});
