/**
 * Formulário de solicitação: cria (CREATE) ou edita (UPDATE) uma
 * reclamação/sugestão/elogio, com categoria, texto e até 5 fotos.
 */
import React, { useEffect, useLayoutEffect, useState } from 'react';
import { Alert, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Botao, Campo, Tela } from '../components/ui';
import { useSessao } from '../context/SessaoContext';
import {
  atualizarReclamacao,
  buscarReclamacao,
  Categoria,
  CATEGORIAS,
  criarReclamacao,
  listarFotos,
} from '../database/reclamacaoRepository';
import { escolherDaGaleria, MAX_FOTOS, tirarFoto } from '../utils/fotos';
import { cores, espaco, raio } from '../theme';
import type { TelaProps } from '../navigation/types';

export default function ReclamacaoFormScreen({ navigation, route }: TelaProps<'ReclamacaoForm'>) {
  const id = route.params?.id;
  const { inquilino, unidade } = useSessao();

  const [categoria, setCategoria] = useState<Categoria>('Manutenção');
  const [titulo, setTitulo] = useState('');
  const [descricao, setDescricao] = useState('');
  const [fotos, setFotos] = useState<string[]>([]);
  const [erros, setErros] = useState<{ titulo?: string; descricao?: string }>({});
  const [salvando, setSalvando] = useState(false);

  useLayoutEffect(() => {
    navigation.setOptions({ title: id ? 'Editar solicitação' : 'Nova solicitação' });
  }, [navigation, id]);

  // Modo edição: carrega os dados existentes.
  useEffect(() => {
    if (!id) return;
    (async () => {
      const r = await buscarReclamacao(id);
      if (!r) return;
      setCategoria(r.categoria);
      setTitulo(r.titulo);
      setDescricao(r.descricao);
      setFotos((await listarFotos(id)).map((f) => f.uri));
    })();
  }, [id]);

  async function adicionarCamera() {
    if (fotos.length >= MAX_FOTOS) return Alert.alert('Limite', `Máximo de ${MAX_FOTOS} fotos.`);
    const uri = await tirarFoto();
    if (uri) setFotos((f) => [...f, uri]);
  }

  async function adicionarGaleria() {
    const uris = await escolherDaGaleria(fotos.length);
    if (uris.length) setFotos((f) => [...f, ...uris]);
  }

  async function salvar() {
    const e: typeof erros = {};
    if (titulo.trim().length < 4) e.titulo = 'Resuma o assunto em pelo menos 4 caracteres.';
    if (descricao.trim().length < 10) e.descricao = 'Descreva com pelo menos 10 caracteres.';
    setErros(e);
    if (Object.keys(e).length || !inquilino || !unidade) return;

    setSalvando(true);
    try {
      const dados = { categoria, titulo, descricao, fotos };
      if (id) {
        await atualizarReclamacao(id, dados);
        Alert.alert('Atualizada', 'Sua solicitação foi atualizada.');
      } else {
        const novo = await criarReclamacao(inquilino.id, unidade, dados);
        Alert.alert('Enviada! ✅', `Solicitação #${novo} registrada. Acompanhe o status em “Minhas solicitações”.`);
      }
      navigation.goBack();
    } catch (err) {
      console.error(err);
      Alert.alert('Erro', 'Não foi possível salvar a solicitação.');
    } finally {
      setSalvando(false);
    }
  }

  return (
    <Tela>
      <Text style={s.rotulo}>Assunto</Text>
      <View style={s.categorias}>
        {CATEGORIAS.map((c) => (
          <Pressable key={c} onPress={() => setCategoria(c)} style={[s.chip, c === categoria && s.chipAtivo]}>
            <Text style={[s.chipTexto, c === categoria && { color: '#fff' }]}>{c}</Text>
          </Pressable>
        ))}
      </View>

      <Campo
        rotulo="Título"
        placeholder="Ex.: Chuveiro sem água quente"
        value={titulo}
        onChangeText={setTitulo}
        maxLength={80}
        erro={erros.titulo}
      />
      <Campo
        rotulo="Descrição"
        placeholder="Conte o que aconteceu, desde quando e onde fica o problema."
        value={descricao}
        onChangeText={setDescricao}
        multiline
        maxLength={1000}
        erro={erros.descricao}
      />

      <Text style={s.rotulo}>
        Fotos ({fotos.length}/{MAX_FOTOS})
      </Text>
      <View style={s.fotos}>
        {fotos.map((uri) => (
          <View key={uri}>
            <Image source={{ uri }} style={s.foto} />
            <Pressable
              style={s.remover}
              accessibilityLabel="Remover foto"
              onPress={() => setFotos((f) => f.filter((u) => u !== uri))}
            >
              <Text style={s.removerTexto}>✕</Text>
            </Pressable>
          </View>
        ))}
      </View>
      <View style={s.acoesFoto}>
        <Botao titulo="📷 Câmera" variante="secundario" onPress={adicionarCamera} estilo={{ flex: 1 }} />
        <Botao titulo="🖼️ Galeria" variante="secundario" onPress={adicionarGaleria} estilo={{ flex: 1 }} />
      </View>

      <Botao titulo={id ? 'Salvar alterações' : 'Enviar solicitação'} onPress={salvar} carregando={salvando} estilo={{ marginTop: espaco.md }} />
    </Tela>
  );
}

const s = StyleSheet.create({
  rotulo: { fontSize: 14, fontWeight: '600', color: cores.texto, marginBottom: espaco.sm },
  categorias: { flexDirection: 'row', flexWrap: 'wrap', gap: espaco.sm, marginBottom: espaco.md },
  chip: { borderWidth: 1, borderColor: cores.borda, backgroundColor: cores.cartao, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 8 },
  chipAtivo: { backgroundColor: cores.primaria, borderColor: cores.primaria },
  chipTexto: { color: cores.texto, fontSize: 14 },
  fotos: { flexDirection: 'row', flexWrap: 'wrap', gap: espaco.sm, marginBottom: espaco.sm },
  foto: { width: 96, height: 96, borderRadius: raio, backgroundColor: cores.borda },
  remover: {
    position: 'absolute',
    top: -6,
    right: -6,
    backgroundColor: cores.perigo,
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  removerTexto: { color: '#fff', fontWeight: '800' },
  acoesFoto: { flexDirection: 'row', gap: espaco.sm },
});
