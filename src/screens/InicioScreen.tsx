/**
 * Painel inicial do inquilino: saudação, unidade atual, resumo das
 * solicitações por status e atalhos para as funcionalidades.
 */
import React, { useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Botao, Cartao, Tela } from '../components/ui';
import { useSessao } from '../context/SessaoContext';
import { resumoPorStatus, Status, STATUS } from '../database/reclamacaoRepository';
import { cores, espaco, raio } from '../theme';
import type { TelaProps } from '../navigation/types';

export default function InicioScreen({ navigation }: TelaProps<'Inicio'>) {
  const { inquilino, unidade } = useSessao();
  const [resumo, setResumo] = useState<Record<Status, number>>({ Aberta: 0, 'Em andamento': 0, Resolvida: 0 });

  // Recarrega o resumo sempre que a tela volta a ficar visível.
  useFocusEffect(
    useCallback(() => {
      if (inquilino) resumoPorStatus(inquilino.id).then(setResumo);
    }, [inquilino]),
  );

  const primeiroNome = inquilino?.nome.split(' ')[0] ?? '';

  return (
    <Tela>
      <Text style={s.ola}>Olá, {primeiroNome}! 👋</Text>
      <Text style={s.unidade}>
        Unidade <Text style={{ fontWeight: '800', color: cores.primaria }}>{unidade}</Text>
      </Text>

      <View style={s.resumo}>
        {STATUS.map((st) => (
          <Pressable key={st} style={[s.caixa, { backgroundColor: cores.status[st].fundo }]} onPress={() => navigation.navigate('Reclamacoes')}>
            <Text style={[s.numero, { color: cores.status[st].texto }]}>{resumo[st]}</Text>
            <Text style={[s.rotulo, { color: cores.status[st].texto }]}>{st}</Text>
          </Pressable>
        ))}
      </View>

      <Botao titulo="➕  Nova reclamação ou sugestão" onPress={() => navigation.navigate('ReclamacaoForm')} />
      <Botao titulo="📋  Minhas solicitações" variante="secundario" onPress={() => navigation.navigate('Reclamacoes')} />
      <Botao titulo="👤  Meu cadastro" variante="secundario" onPress={() => navigation.navigate('Perfil')} />
      <Botao titulo="📷  Escanear QR de outra unidade" variante="secundario" onPress={() => navigation.navigate('Scanner')} />

      <Cartao estilo={{ marginTop: espaco.md }}>
        <Text style={s.dicaTitulo}>Como funciona</Text>
        <Text style={s.dica}>
          1. Descreva o problema ou sugestão e anexe fotos.{'\n'}
          2. A administração VIME analisa e atualiza o status.{'\n'}
          3. Acompanhe tudo em “Minhas solicitações”.
        </Text>
      </Cartao>

      <Text style={s.admin} onPress={() => navigation.navigate('GerarQr')}>
        Administração: gerar QR Code de unidade
      </Text>
    </Tela>
  );
}

const s = StyleSheet.create({
  ola: { fontSize: 24, fontWeight: '800', color: cores.texto },
  unidade: { fontSize: 15, color: cores.textoSuave, marginTop: espaco.xs, marginBottom: espaco.md },
  resumo: { flexDirection: 'row', gap: espaco.sm, marginBottom: espaco.lg },
  caixa: { flex: 1, borderRadius: raio, paddingVertical: espaco.md, alignItems: 'center' },
  numero: { fontSize: 26, fontWeight: '800' },
  rotulo: { fontSize: 12, fontWeight: '600', marginTop: 2 },
  dicaTitulo: { fontWeight: '700', fontSize: 15, marginBottom: espaco.xs, color: cores.texto },
  dica: { color: cores.textoSuave, lineHeight: 21 },
  admin: { textAlign: 'center', color: cores.primaria, textDecorationLine: 'underline', marginTop: espaco.sm },
});
