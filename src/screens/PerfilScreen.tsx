/**
 * Perfil do inquilino: visualizar (READ), editar (UPDATE) e excluir
 * (DELETE) o cadastro — a exclusão remove também todas as solicitações.
 */
import React from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { Botao, Cartao, Tela } from '../components/ui';
import { useSessao } from '../context/SessaoContext';
import { excluirInquilino } from '../database/inquilinoRepository';
import { formatarDataHora } from '../utils/validacao';
import { cores, espaco } from '../theme';
import type { TelaProps } from '../navigation/types';

function Linha({ rotulo, valor }: { rotulo: string; valor: string }) {
  return (
    <View style={s.linha}>
      <Text style={s.rotulo}>{rotulo}</Text>
      <Text style={s.valor}>{valor}</Text>
    </View>
  );
}

export default function PerfilScreen({ navigation }: TelaProps<'Perfil'>) {
  const { inquilino, definirInquilino, definirUnidade } = useSessao();
  if (!inquilino) return null;

  function confirmarExclusao() {
    Alert.alert(
      'Excluir cadastro?',
      'Seu cadastro e TODAS as suas solicitações (com fotos) serão apagados deste aparelho. Esta ação não pode ser desfeita.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            await excluirInquilino(inquilino!.id);
            await definirInquilino(null);
            await definirUnidade(null);
          },
        },
      ],
    );
  }

  return (
    <Tela>
      <Cartao>
        <Linha rotulo="Nome" valor={inquilino.nome} />
        <Linha rotulo="Telefone" valor={inquilino.telefone} />
        <Linha rotulo="E-mail" valor={inquilino.email} />
        <Linha rotulo="Unidade" valor={inquilino.unidade} />
        <Linha rotulo="Cadastrado em" valor={formatarDataHora(inquilino.criado_em)} />
      </Cartao>

      <Botao titulo="Editar cadastro" onPress={() => navigation.navigate('CadastroInquilino', { editar: true })} />
      <Botao titulo="Excluir cadastro" variante="perigo" onPress={confirmarExclusao} />
    </Tela>
  );
}

const s = StyleSheet.create({
  linha: { paddingVertical: espaco.sm, borderBottomWidth: 1, borderBottomColor: cores.borda },
  rotulo: { fontSize: 12, color: cores.textoSuave, fontWeight: '600', textTransform: 'uppercase' },
  valor: { fontSize: 16, color: cores.texto, marginTop: 2 },
});
