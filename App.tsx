/**
 * VIME Feedback — Projeto Integrador V-A (PUC Goiás / ADS)
 *
 * Ponto de entrada do app. Define a navegação em três fluxos:
 *  1. Sem unidade identificada  -> Boas-vindas / leitor de QR Code
 *  2. Unidade sem inquilino     -> Cadastro do inquilino
 *  3. Inquilino cadastrado      -> Painel, reclamações e perfil
 *
 * Também escuta links "vimefeedback://kitnet/<CODIGO>" abertos ao
 * escanear o QR Code fixado na kitnet com a câmera do celular.
 */
import React, { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import * as Linking from 'expo-linking';

import { SessaoProvider, useSessao } from './src/context/SessaoContext';
import { RootStackParamList } from './src/navigation/types';
import { extrairCodigoUnidade } from './src/utils/qrcode';
import { cores } from './src/theme';

import BoasVindasScreen from './src/screens/BoasVindasScreen';
import ScannerScreen from './src/screens/ScannerScreen';
import GerarQrScreen from './src/screens/GerarQrScreen';
import CadastroInquilinoScreen from './src/screens/CadastroInquilinoScreen';
import InicioScreen from './src/screens/InicioScreen';
import ReclamacoesScreen from './src/screens/ReclamacoesScreen';
import ReclamacaoFormScreen from './src/screens/ReclamacaoFormScreen';
import DetalheReclamacaoScreen from './src/screens/DetalheReclamacaoScreen';
import PerfilScreen from './src/screens/PerfilScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

function Rotas() {
  const { pronto, unidade, inquilino, definirUnidade } = useSessao();
  const url = Linking.useURL();

  // Link vindo do QR Code (app aberto ou em segundo plano).
  useEffect(() => {
    const codigo = extrairCodigoUnidade(url);
    if (pronto && codigo) definirUnidade(codigo);
  }, [url, pronto, definirUnidade]);

  if (!pronto) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator size="large" color={cores.primaria} />
      </View>
    );
  }

  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: cores.primaria },
        headerTintColor: '#fff',
        headerTitleStyle: { fontWeight: '700' },
        contentStyle: { backgroundColor: cores.fundo },
      }}
    >
      {!unidade ? (
        <>
          <Stack.Screen name="BoasVindas" component={BoasVindasScreen} options={{ headerShown: false }} />
          <Stack.Screen name="Scanner" component={ScannerScreen} options={{ title: 'Escanear QR Code' }} />
          <Stack.Screen name="GerarQr" component={GerarQrScreen} options={{ title: 'Gerar QR Code' }} />
        </>
      ) : !inquilino ? (
        <>
          <Stack.Screen name="CadastroInquilino" component={CadastroInquilinoScreen} options={{ title: 'Cadastro do inquilino' }} />
          <Stack.Screen name="Scanner" component={ScannerScreen} options={{ title: 'Escanear QR Code' }} />
        </>
      ) : (
        <>
          <Stack.Screen name="Inicio" component={InicioScreen} options={{ title: 'VIME Feedback' }} />
          <Stack.Screen name="Reclamacoes" component={ReclamacoesScreen} options={{ title: 'Minhas solicitações' }} />
          <Stack.Screen name="ReclamacaoForm" component={ReclamacaoFormScreen} options={{ title: 'Nova solicitação' }} />
          <Stack.Screen name="DetalheReclamacao" component={DetalheReclamacaoScreen} options={{ title: 'Detalhes' }} />
          <Stack.Screen name="Perfil" component={PerfilScreen} options={{ title: 'Meu cadastro' }} />
          <Stack.Screen name="CadastroInquilino" component={CadastroInquilinoScreen} options={{ title: 'Editar cadastro' }} />
          <Stack.Screen name="Scanner" component={ScannerScreen} options={{ title: 'Escanear QR Code' }} />
          <Stack.Screen name="GerarQr" component={GerarQrScreen} options={{ title: 'Gerar QR Code' }} />
        </>
      )}
    </Stack.Navigator>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <SessaoProvider>
        <NavigationContainer>
          <StatusBar style="light" />
          <Rotas />
        </NavigationContainer>
      </SessaoProvider>
    </SafeAreaProvider>
  );
}
