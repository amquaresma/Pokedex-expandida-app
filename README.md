# Pokédex Expandida - Aplicativo Mobile 🔥

## 📱 Sobre o Projeto

Aplicativo mobile desenvolvido com **Expo + React Native** que oferece uma experiência completa de Pokédex interativa. Com funcionalidades avançadas de busca, construção de times, análise comparativa e entretenimento, este projeto demonstra habilidades sólidas em desenvolvimento mobile, arquitetura de software e UX/UI.

---

## ✨ Funcionalidades Principais

### 🔍 Busca e Navegação
- Pesquisa avançada por nome, tipo e características
- Sistema de filtros dinâmicos para refinamento de resultados
- Paginação otimizada para listas extensas
- Interface de navegação fluida e intuitiva

### 📊 Detalhes do Pokémon
- Visualização completa de atributos e habilidades
- Gráficos interativos de estatísticas (usando react-native-chart-kit)
- Análise visual de tipos e fraquezas
- Informações detalhadas de evolução e biologia

### 🏆 Coleção e Times
- Sistema de coleção pessoal com armazenamento local
- Construtor de times flexível (criar, editar, salvar)
- Persistência de dados via AsyncStorage
- Gerenciamento completo de equipes Pokémon

### ⚔️ Ferramentas de Análise
- Comparador de status lado a lado
- Simulador de batalhas básico
- Visualização de sinergias de tipos
- Mapa interativo de regiões Pokémon

### 🎮 Entretenimento e Interação
- Quiz educativo com sistema de pontuação
- Feedback imediato e progressão
- Perfil de usuário personalizável
- Upload de imagem de perfil (expo-image-picker)

---

## 🛠️ Tecnologias e Arquitetura

### Stack Principal
- **Framework:** Expo 54 + React Native 0.81
- **Linguagem:** JavaScript ES6+
- **Navegação:** React Navigation 6
- **Gerenciamento de Estado:** @tanstack/react-query
- **Armazenamento:** @react-native-async-storage/async-storage

### Bibliotecas Especializadas
- **Gráficos:** react-native-chart-kit
- **UI:** react-native-paper, react-native-svg
- **Imagens:** expo-image-picker
- **APIs:** Cliente GraphQL personalizado

### Arquitetura
- Componentes reutilizáveis e modulares
- Hooks personalizados para lógica de negócio
- Separação clara entre apresentação e lógica
- Estrutura escalável e de fácil manutenção

---

## 🚀 Instalação e Execução

### Pré-requisitos
- Node.js 18+
- npm ou yarn
- Expo CLI
- Emulador Android/iOS ou dispositivo físico

### Passo a Passo
```bash
# Clone o repositório
git clone <URL_DO_REPOSITORIO>
cd pokedex-versao-expandida

# Instale as dependências
npm install

# Execute o projeto
npm run start

# Para plataformas específicas
npm run android
npm run ios
npm run web
```

### Testando no Dispositivo
1. Instale o app **Expo Go** no seu celular
2. Escaneie o QR code gerado no terminal
3. A aplicação carregará automaticamente

---

## 📁 Estrutura do Projeto

```
pokedex-versao-expandida/
├── assets/                 # Recursos estáticos
├── components/            # Componentes reutilizáveis
│   ├── ui/               # Elementos de interface
│   ├── cards/            # Cards especializados
│   └── charts/           # Componentes gráficos
├── screens/              # Telas da aplicação
│   ├── HomeScreen/
│   ├── PokemonDetailScreen/
│   ├── TeamBuilderScreen/
│   └── BattleScreen/
├── hooks/                # Custom hooks
│   ├── useCollection.js
│   └── useTeamBuilder.js
├── utils/                # Utilitários e helpers
│   ├── teamBuilder.js
│   └── battleLogic.js
├── graphqlClient/        # Integração GraphQL
│   ├── client.js
│   └── queries.js
├── navigation/           # Configuração de navegação
└── constants/            # Constantes e configurações
```

---

## 🎯 Destaques Técnicos

### Performance
- Otimização de listas grandes com virtualização
- Cache inteligente com React Query
- Carregamento lazy de imagens
- Memoização de componentes críticos

### UX/UI
- Design responsivo para diferentes tamanhos de tela
- Feedback visual imediato para ações do usuário
- Animações suaves e transições fluidas
- Acessibilidade considerada em componentes chave

### Código
- Padrões consistentes de nomenclatura
- Documentação inline para funções complexas
- Tratamento robusto de erros
- Separação clara de responsabilidades

---

## 🔍 Casos de Uso Demonstrados

1. **Gerenciamento de Estado Complexo**
   - Sincronização entre coleção local e dados da API
   - Persistência de times e preferências do usuário
   - Cache inteligente de consultas frequentes

2. **Integração com APIs Externas**
   - Comunicação eficiente via GraphQL
   - Tratamento de offline e reconexão
   - Transformação de dados para o frontend

3. **Componentização Avançada**
   - Biblioteca interna de componentes reutilizáveis
   - Props drilling minimizado com Context API
   - Composição sobre herança

---

## 📝 Para o Portfólio

### Descrição do Projeto
> "Aplicativo mobile desenvolvido com Expo e React Native que simula uma Pokédex completa com funcionalidades avançadas. Implementa sistema de busca com filtros dinâmicos, páginas de detalhe com visualizações gráficas interativas, construtor de times com persistência local e módulos educativos como quiz e comparador de status. Arquitetura modular com componentes reutilizáveis, gerenciamento de estado via React Query e integração eficiente com API GraphQL."

### Pontos de Destaque
- ✅ Arquitetura escalável e de fácil manutenção
- ✅ Performance otimizada para dispositivos móveis
- ✅ UX cuidadosamente planejada
- ✅ Código limpo e bem documentado
- ✅ Integração com múltiplas tecnologias

### Sugestões de Apresentação
1. Adicione 2-3 screenshots das telas principais
2. Grave um GIF demonstrando o fluxo de construção de times
3. Destaque métricas de performance (tempo de carregamento, FPS)
4. Inclua trechos de código que demonstrem soluções técnicas interessantes

---

## 🧪 Fluxos de Teste Recomendados

### Fluxo Básico (2 minutos)
1. Busque por "Pikachu" na tela inicial
2. Explore a página de detalhes (gráficos, habilidades)
3. Adicione à coleção e verifique na tela de perfil

### Fluxo Intermediário (5 minutos)
1. Crie um novo time no Team Builder
2. Adicione 3 Pokémons de tipos diferentes
3. Use o comparador para analisar estatísticas
4. Simule uma batalha rápida

### Fluxo Avançado (8 minutos)
1. Complete um quiz de 5 perguntas
2. Explore o mapa de regiões
3. Personalize o perfil com uma nova foto
4. Teste os filtros avançados de busca

---



---

*Projeto desenvolvido para demonstrar habilidades em desenvolvimento mobile moderno com React Native e Expo. Ideal para portfólios de desenvolvedores focados em aplicações nativas multiplataforma.*
