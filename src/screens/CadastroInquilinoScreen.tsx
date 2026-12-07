/**
 * Cadastro do inquilino (CREATE) e edição do cadastro (UPDATE).
 * Na criação, a unidade vem preenchida a partir do QR Code lido.
 */
import React, { useState } from 'react';
import { Alert, StyleSheet, Text } from 'react-native';
import { Botao, Campo, Cartao, Tela } from '../components/ui';
import { useSessao } from '../context/SessaoContext';
import { atualizarInquilino, criarInquilino } from '../database/inquilinoRepository';
import { codigoValido, normalizarCodigo } from '../utils/qrcode';
import { emailValido, mascaraTelefone, telefoneValido } from '../utils/validacao';
import { cores } from '../theme';
import type { TelaProps } from '../navigation/types';

type Erros = Partial<Record<'nome' | 'telefone' | 'email' | 'unidade', string>>;

export default function CadastroInquilinoScreen({ navigation, route }: TelaProps<'CadastroInquilino'>) {
  const { unidade, inquilino, definirInquilino, definirUnidade, recarregarInquilino } = useSessao();
  const editando = !!route.params?.editar && !!inquilino;

  const [nome, setNome] = useState(editando ? inquilino!.nome : '');
  const [telefone, setTelefone] = useState(editando ? inquilino!.telefone : '');
  const [email, setEmail] = useState(editando ? inquilino!.email : '');
  const [codUnidade, setCodUnidade] = useState(editando ? inquilino!.unidade : unidade ?? '');
  const [erros, setErros] = useState<Erros>({});
  const [salvando, setSalvando] = useState(false);

  function validar(): boolean {
    const e: Erros = {};
    if (nome.trim().length < 3) e.nome = 'Informe seu nome completo.';
    if (!telefoneValido(telefone)) e.telefone = 'Telefone com DDD, ex.: (62) 99999-9999.';
    if (!emailValido(email)) e.email = 'E-mail inválido.';
    if (!codigoValido(codUnidade)) e.unidade = 'Código da unidade inválido.';
    setErros(e);
    return Object.keys(e).length === 0;
  }

  async function salvar() {
    if (!validar()) return;
    setSalvando(true);
    try {
      const dados = { nome, telefone, email, unidade: normalizarCodigo(codUnidade) };
      if (editando) {
        await atualizarInquilino(inquilino!.id, dados);
        await definirUnidade(dados.unidade);
        await recarregarInquilino();
        Alert.alert('Pronto!', 'Cadastro atualizado.');
        navigation.goBack();
      } else {
        const id = await criarInquilino(dados);
        await definirUnidade(dados.unidade);
        await definirInquilino(id); // App muda para o painel automaticamente
      }
    } catch (err) {
      Alert.alert('Erro', 'Não foi possível salvar o cadastro.');
      console.error(err);
    } finally {
      setSalvando(false);
    }
  }

  return (
    <Tela>
      {!editando && (
        <Cartao estilo={{ backgroundColor: cores.primariaClara, borderColor: cores.primariaClara }}>
          <Text style={s.aviso}>
            Unidade identificada: <Text style={{ fontWeight: '800' }}>{unidade}</Text>
            {'\n'}Faça seu cadastro uma única vez para enviar solicitações à VIME.
          </Text>
        </Cartao>
      )}

      <Campo rotulo="Nome completo" value={nome} onChangeText={setNome} erro={erros.nome} placeholder="Seu nome" />
      <Campo
        rotulo="Telefone / WhatsApp"
        value={telefone}
        onChangeText={(t) => setTelefone(mascaraTelefone(t))}
        keyboardType="phone-pad"
        erro={erros.telefone}
        placeholder="(62) 99999-9999"
      />
      <Campo
        rotulo="E-mail"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        erro={erros.email}
        placeholder="voce@email.com"
      />
      <Campo
        rotulo="Unidade (kitnet)"
        value={codUnidade}
        onChangeText={setCodUnidade}
        autoCapitalize="characters"
        erro={erros.unidade}
      />

      <Botao titulo={editando ? 'Salvar alterações' : 'Cadastrar'} onPress={salvar} carregando={salvando} />
      {!editando && (
        <Botao titulo="Ler outro QR Code" variante="secundario" onPress={() => navigation.navigate('Scanner')} />
      )}
    </Tela>
  );
}

const s = StyleSheet.create({
  aviso: { color: cores.primaria, fontSize: 15, lineHeight: 22 },
});
