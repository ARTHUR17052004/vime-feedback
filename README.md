# VIME Feedback

Aplicativo móvel de **reclamações, sugestões e elogios** para os inquilinos das kitnets da **VIME**.
Projeto Integrador V-A — Análise e Desenvolvimento de Sistemas — PUC Goiás (CEAD), 2026.
Autor: **Arthur Mendes Bezerra**.

## Como funciona

1. Cada kitnet recebe um **QR Code** fixado na porta, que contém o link `vimefeedback://kitnet/<CODIGO>`.
2. O inquilino escaneia o QR (pela câmera do celular ou pelo leitor do app). O app abre já identificando a unidade.
3. No primeiro acesso, o inquilino faz o **cadastro** (nome, telefone, e-mail, unidade).
4. Ele registra **solicitações** com categoria, título, descrição e até **5 fotos** (câmera ou galeria).
5. Ele acompanha o **status** de cada uma (Aberta → Em andamento → Resolvida).

## CRUD

| Entidade | Create | Read | Update | Delete |
|---|---|---|---|---|
| Inquilino | Cadastro inicial | Tela “Meu cadastro” | Editar cadastro | Excluir cadastro (em cascata) |
| Solicitação | Nova solicitação | Lista com filtro + detalhes | Editar texto, categoria e fotos; mudar status | Excluir com confirmação |
| Foto | Anexar (câmera/galeria) | Miniaturas + ampliação | Adicionar/remover na edição | Removida com a solicitação |

## Tecnologias

- **React Native + Expo** (TypeScript), multiplataforma (Android/iOS)
- **expo-sqlite**: banco de dados local SQLite
- **expo-camera**: leitura de QR Code
- **expo-image-picker / expo-file-system**: fotos
- **react-native-qrcode-svg**: geração do QR Code das unidades
- **React Navigation** (native stack)

## Estrutura

```
App.tsx                       # navegação + tratamento do link do QR Code
src/
  database/
    db.ts                     # conexão e criação das tabelas (SQLite)
    inquilinoRepository.ts    # CRUD de inquilinos
    reclamacaoRepository.ts   # CRUD de solicitações e fotos
  context/SessaoContext.tsx   # unidade atual e inquilino logado
  screens/                    # telas do app
  components/ui.tsx           # botões, campos, cartões, selo de status
  utils/                      # QR Code, fotos, validações
  theme.ts                    # cores e espaçamentos
```

### Modelo de dados

```
inquilinos (id PK, nome, telefone, email, unidade, criado_em)
reclamacoes (id PK, inquilino_id FK -> inquilinos ON DELETE CASCADE, unidade, categoria,
             titulo, descricao, status, criado_em, atualizado_em)
fotos (id PK, reclamacao_id FK -> reclamacoes ON DELETE CASCADE, uri)
config (chave PK, valor)        -- sessão: unidade atual e inquilino logado
```

## Como executar

Pré-requisitos: Node.js 20+ e o app **Expo Go** no celular (ou um emulador Android).

```bash
npm install
npx expo start
```

Escaneie o QR Code do terminal com o Expo Go (Android) ou com a câmera (iOS).

- **Testar o fluxo do QR:** em outro aparelho, abra *Administração → Gerar QR Code* e escaneie com o leitor interno do app.
- **Link direto (build nativo):** `npx expo run:android` instala o app com o esquema `vimefeedback://`, assim a câmera do sistema abre o app direto.
- Para testar o link no Expo Go: `npx uri-scheme open "exp://<IP>:8081/--/kitnet/VIME-101" --android`.

## Limitações e próximos passos

- Os dados ficam **no aparelho** (SQLite local), como pede o requisito da disciplina. Para a administração receber as solicitações em tempo real, o próximo passo é sincronizar com uma API ou nuvem (ex.: Supabase/Firebase).
- Hoje a mudança de status é simulada no próprio app. Numa versão futura, ela ficaria num painel web da administração com notificações push.
