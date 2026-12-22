# FIAP.Hackaton.ONG.FrontEnd — App mobile Conexão Solidária

App **React Native + Expo (SDK 58) + TypeScript** da plataforma Conexão Solidária, da ONG Esperança Solidária. Roda no celular (Expo Go, Android ou iOS) e no navegador. Toda chamada passa pelo **API Gateway (Kong)**.

## Telas

| Perfil | Telas |
|---|---|
| Visitante | Painel de transparência (KPIs, campanhas ativas, últimas doações), detalhe da campanha, login, cadastro de doador |
| **Doador** | Campanhas (com botão Doar), **Doar** (valores rápidos ou outro valor, com acompanhamento ao vivo do crédito feito pelo worker), Minhas doações (status *Em processamento → Confirmada/Rejeitada*), Perfil |
| **GestorONG** | Painel da ONG (indicadores, arrecadação diária, ranking, campanhas encerrando), Campanhas (filtro por status), criar/editar campanha, encerrar/cancelar/reativar |

A navegação usa **Expo Router** com `Stack.Protected`. As telas de cada perfil só existem para a role correspondente (`GestorONG` ou `Doador`), lida do token JWT.

## Como rodar

Pré-requisitos: Node 22+ e a plataforma no ar (veja o [Orchestration](https://github.com/Projeto-Pos-Tech-FIAP/FIAP.Hackaton.ONG.Orchestration)).

```bash
npm install
cp .env.example .env        # EXPO_PUBLIC_API_URL=http://localhost:8000 (Kong)
npm run web                 # navegador
npm start                   # QR code para o Expo Go
```

| Onde o app roda | `EXPO_PUBLIC_API_URL` |
|---|---|
| Navegador / iOS Simulator | `http://localhost:8000` (Compose) ou `http://localhost:30080` (Kubernetes no Docker Desktop) |
| Emulador Android | `http://10.0.2.2:8000` |
| Celular físico (Expo Go) | `http://<IP-da-sua-máquina>:8000` |

Para entrar como gestor, use `gestor@esperancasolidaria.org` com a senha definida em `KEYCLOAK_GESTOR_PASSWORD` no `.env` do Orchestration. Os doadores se cadastram pelo próprio app.

### Versão web servida pela plataforma

O `Dockerfile` gera o bundle web (`expo export`) e o serve com **nginx**, que também faz **proxy de `/api/` para o Kong**. O app chama a API na mesma origem, sem CORS e sem configurar URL. O destino do proxy vem da variável `API_GATEWAY_URL` (padrão `http://kong:8000`).

| Ambiente | Endereço do app web |
|---|---|
| Docker Compose (Orchestration) | http://localhost:8082 |
| Kubernetes (Docker Desktop) | http://localhost:30081 |

## Estrutura

```
src/
├── app/            Rotas (Expo Router): index, login, cadastro, campanha/[id], doar/[id], campanha-form, (doador)/*, (gestor)/*
├── auth/           AuthContext (sessão, renovação de token, logout em 401) e armazenamento (SecureStore no celular, localStorage no web)
├── components/     UI (Tela, Cartao, Botao, CampoTexto, Indicador, BarraProgresso...) e domínio (CartaoCampanha, LinhaDoacao, GraficoBarras)
├── hooks/          useCarregamento (recarrega ao focar a tela, puxar para atualizar)
├── screens/        Blocos reutilizados por mais de uma rota
├── services/       Cliente HTTP (ProblemDetails → mensagem) e endpoints tipados
├── types/          Contratos das APIs
└── utils/          CPF, datas, moeda, validações
```

## Qualidade

```bash
npm run typecheck   # tsc --noEmit
npx eslint .        # eslint-config-expo
npm test            # Jest (jest-expo) + Testing Library
```

São 37 testes: validação e máscara de CPF, formatação de moeda e datas, validações de cadastro e campanha, cliente HTTP (token, ProblemDetails, falha de rede) e componentes.

## CI

`.github/workflows/ci.yml` roda a cada push na `main`: typecheck, lint, testes com cobertura, `expo export --platform web` (artefato) e a **imagem Docker da versão web** (nginx + proxy para o Kong) publicada em `ghcr.io/projeto-pos-tech-fiap/conexao-mobile-web`. Os workflows e2e do Orchestration sobem essa imagem e validam o bundle e o proxy `/api`.
