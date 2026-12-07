/**
 * Listagem (READ) das solicitações do inquilino, com filtro por status.
 * Tocar em um item abre os detalhes (onde é possível editar/excluir).
 */
import React, { useCallback, useLayoutEffect, useState } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Botao, SeloStatus } from '../components/ui';
import { useSessao } from '../context/SessaoContext';
import { listarReclamacoes, Reclamacao, Status, STATUS } from '../database/reclamacaoRepository';
import { formatarDataHora } from '../utils/validacao';
import { cores, espaco, raio } from '../theme';
import type { TelaProps } from '../navigation/types';

export default function ReclamacoesScreen({ navigation }: TelaProps<'Reclamacoes'>) {
  const { inquilino } = useSessao();
  const [filtro, setFiltro] = useState<Status | undefined>();
  const [itens, setItens] = useState<Reclamacao[]>([]);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerRight: () => (
        <Text style={s.novo} onPress={() => navigation.navigate('ReclamacaoForm')}>
          + Nova
        </Text>
      ),
    });
  }, [navigation]);

  useFocusEffect(
    useCallback(() => {
      if (inquilino) listarReclamacoes(inquilino.id, filtro).then(setItens);
    }, [inquilino, filtro]),
  );

  const opcoes: (Status | undefined)[] = [undefined, ...STATUS];

  return (
    <View style={{ flex: 1 }}>
      <View style={s.filtros}>
        {opcoes.map((op) => {
          const ativo = op === filtro;
          return (
            <Pressable key={op ?? 'todas'} onPress={() => setFiltro(op)} style={[s.chip, ativo && s.chipAtivo]}>
              <Text style={[s.chipTexto, ativo && { color: '#fff' }]}>{op ?? 'Todas'}</Text>
            </Pressable>
          );
        })}
      </View>

      <FlatList
        data={itens}
        keyExtractor={(i) => String(i.id)}
        contentContainerStyle={{ padding: espaco.md, flexGrow: 1 }}
        ListEmptyComponent={
          <View style={s.vazio}>
            <Text style={s.vazioTexto}>Nenhuma solicitação {filtro ? `com status “${filtro}”` : 'ainda'}.</Text>
            <Botao titulo="Registrar a primeira" onPress={() => navigation.navigate('ReclamacaoForm')} />
          </View>
        }
        renderItem={({ item }) => (
          <Pressable style={s.item} onPress={() => navigation.navigate('DetalheReclamacao', { id: item.id })}>
            <View style={s.itemTopo}>
              <Text style={s.categoria}>{item.categoria}</Text>
              <SeloStatus status={item.status} />
            </View>
            <Text style={s.titulo} numberOfLines={1}>{item.titulo}</Text>
            <Text style={s.descricao} numberOfLines={2}>{item.descricao}</Text>
            <Text style={s.meta}>
              #{item.id} • {formatarDataHora(item.criado_em)}
              {item.total_fotos ? ` • 📷 ${item.total_fotos}` : ''}
            </Text>
          </Pressable>
        )}
      />
    </View>
  );
}

const s = StyleSheet.create({
  novo: { color: '#fff', fontWeight: '700', fontSize: 16 },
  filtros: { flexDirection: 'row', flexWrap: 'wrap', gap: espaco.sm, paddingHorizontal: espaco.md, paddingTop: espaco.md },
  chip: { borderWidth: 1, borderColor: cores.primaria, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6 },
  chipAtivo: { backgroundColor: cores.primaria },
  chipTexto: { color: cores.primaria, fontWeight: '600', fontSize: 13 },
  item: {
    backgroundColor: cores.cartao,
    borderRadius: raio,
    borderWidth: 1,
    borderColor: cores.borda,
    padding: espaco.md,
    marginBottom: espaco.sm,
  },
  itemTopo: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  categoria: { fontSize: 12, fontWeight: '700', color: cores.primaria, textTransform: 'uppercase' },
  titulo: { fontSize: 17, fontWeight: '700', color: cores.texto, marginTop: espaco.xs },
  descricao: { color: cores.textoSuave, marginTop: 2, lineHeight: 20 },
  meta: { fontSize: 12, color: cores.textoSuave, marginTop: espaco.sm },
  vazio: { flex: 1, justifyContent: 'center' },
  vazioTexto: { textAlign: 'center', color: cores.textoSuave, fontSize: 16, marginBottom: espaco.md },
});
