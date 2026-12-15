# Reconhecimento de jogadas de dominó ao vivo

## Visão geral

O produto é uma aplicação web móvel que observa uma partida casual de dominó com quatro jogadores por meio de um celular montado acima da mesa. Durante o jogo, identifica cada pedra colocada, atribui a jogada ao Jogador 1, 2, 3 ou 4 e acrescenta a pedra ao histórico ordenado desse jogador.

```text
Jogador 1: [6/6, 2/4, 5/5]
Jogador 2: [6/3, 5/2, 4/4]
Jogador 3: [2/2, 2/5]
Jogador 4: [...]
```

O primeiro lançamento atende partidas casuais com conjunto duplo-seis, iluminação controlada e câmera fixa. Seu valor é eliminar o registro manual e tornar o andamento da partida visível.

## Objetivos

- Identificar automaticamente os dois valores de cada pedra.
- Atribuir cada jogada ao jogador numerado correto.
- Preservar a ordem exata das jogadas de cada jogador.
- Atualizar o histórico logo após a pedra chegar à mesa.
- Completar a partida sem confirmação a cada jogada.
- Validar o reconhecimento automático com câmera superior em ambiente controlado.

## Histórias de usuário

- Como participante, quero que minhas pedras sejam registradas automaticamente para me concentrar no jogo.
- Como participante, quero ver a sequência de cada jogador para acompanhar o histórico.
- Como participante, quero ver rapidamente a nova pedra reconhecida.
- Como responsável pela preparação, quero orientação simples para posicionar o celular.
- Como responsável pela preparação, quero saber se a visão da câmera está adequada.
- Como participante, quero ser avisado quando uma jogada não puder ser reconhecida com confiança.

## Funcionalidades principais

### Preparação da partida

- Iniciar uma partida com Jogador 1 a Jogador 4.
- Associar cada número a uma posição fixa.
- Confirmar que toda a área de jogo está visível.
- Avisar quando as condições de captura estiverem inadequadas.
- Iniciar os quatro históricos vazios.

### Observação contínua

- Observar a mesa durante toda a partida.
- Diferenciar uma nova pedra das já presentes.
- Evitar registrar a mesma pedra mais de uma vez.
- Tolerar movimentos normais das mãos.

### Reconhecimento das pedras

- Reconhecer as 28 pedras do conjunto duplo-seis.
- Interpretar lados vazios como zero.
- Tratar `2/4` e `4/2` como a mesma pedra.
- Exibir os valores de forma consistente.

### Atribuição ao jogador

- Determinar de qual posição numerada veio a pedra.
- Acrescentar a pedra apenas ao histórico desse jogador.
- Preservar a ordem individual das jogadas.
- Manter as posições fixas até o fim.

### Exibição ao vivo

- Mostrar simultaneamente os quatro históricos.
- Destacar a jogada registrada mais recentemente.
- Atualizar a tela logo após a jogada.
- Mostrar aviso claro quando não houver confiança suficiente.
- Nunca inventar silenciosamente um resultado.

### Encerramento

- Permitir encerrar a partida.
- Exibir o histórico final ordenado dos quatro jogadores.
- Manter o resultado até começar uma nova partida ou sair.

## Experiência do usuário

1. O usuário abre a aplicação no celular.
2. A aplicação orienta a montagem acima da mesa.
3. Mesa e jogadores são posicionados nas áreas indicadas.
4. A aplicação verifica as condições de captura.
5. O usuário inicia a partida.
6. A aplicação observa o jogo continuamente.
7. Cada jogada válida atualiza a lista correspondente.
8. A pedra mais recente fica destacada.
9. Condições não confiáveis geram aviso visível.
10. Ao final, o histórico completo é apresentado.

A interface deve ser legível de diferentes lados da mesa. Estados devem usar texto e símbolos, além de cores.

## Restrições técnicas de alto nível

- Executar em celular compatível com câmera.
- Usar um único celular fixo acima da mesa.
- Exigir iluminação estável e superfície visualmente adequada.
- Manter jogadores em suas posições.
- Suportar somente quatro jogadores e duplo-seis no MVP.
- Refletir uma jogada normal em até dois segundos depois que a pedra ficar visível e estável.
- Não guardar vídeo por padrão.
- Informar claramente antes de ativar a câmera.
- Continuar reconhecendo sem internet após carregar os recursos necessários.

## Fora do escopo

- Reconhecimento facial ou de identidade.
- Nomes, contas ou perfis no MVP.
- Modos para duas ou três pessoas, equipes ou torneios.
- Conjuntos duplo-nove, duplo-doze ou personalizados.
- Validação de regras, pontuação ou vencedor.
- Reconhecimento de pedras nas mãos.
- Câmera móvel ou segurada por uma pessoa.
- Troca de posição entre jogadores.
- Retenção de vídeo ou evidências.
- Garantia sob qualquer iluminação, obstrução ou ângulo.

## Plano de evolução

### MVP — Protótipo controlado

- Quatro jogadores numerados e fixos.
- Reconhecimento duplo-seis.
- Câmera superior e verificação de condições.
- Atribuição automática e históricos ordenados.
- Avisos de incerteza.
- Testes em partidas reais controladas.

### Fase 2 — Confiabilidade e recuperação

- Melhor tolerância a mesas, iluminação, mãos e obstruções.
- Correção leve de eventos incertos sem confirmar cada jogada.
- Histórico local de partidas.
- Diagnóstico de preparação mais preciso.

### Fase 3 — Expansão

- Nomes opcionais.
- Outras quantidades de jogadores e modos.
- Pontuação e vencedor.
- Outros conjuntos.
- Estatísticas e compartilhamento opcionais.

## Métricas de sucesso

- Pelo menos 95% das pedras claramente visíveis identificadas corretamente.
- Pelo menos 95% das jogadas atribuídas ao jogador correto.
- Pelo menos 90% das partidas controladas sem jogada incorreta ou ausente.
- Pelo menos 95% das jogadas exibidas em até dois segundos.
- Menos de 1% de registros duplicados.
- Avisar em vez de inventar quando a observação for insuficiente.
- Pelo menos 80% dos novos usuários conseguem preparar sem ajuda.

## Riscos e mitigações

- **Expectativa de automação perfeita:** comunicar as condições suportadas e validar partidas completas.
- **Mãos ocultam a pedra:** esperar até que fique visível e estável.
- **Pedras parecidas geram dúvida:** destacar a pedra e o valor detectado.
- **Preparação inadequada:** verificar a montagem antes de começar.
- **Avisos interrompem o jogo:** reservar avisos para eventos realmente incertos.
- **Privacidade:** explicar o uso da câmera e não guardar vídeo.
- **Montagem inconveniente:** medir o tempo e simplificar as orientações.

## Registros de decisões arquiteturais

- [ADR-001: Mesa controlada com registro de jogadas ao vivo](adrs/adr-001.md) — Define câmera superior fixa e quatro posições.

## Questões em aberto

- Como tratar uma jogada que não puder ser reconhecida?
- Por quanto tempo manter o histórico final?
- Quais superfícies, cores de pedra e condições de iluminação serão oficialmente suportadas?
- Qual configuração mínima de celular será aceita além do aparelho de referência? (Aparelho de referência definido em 2026-12-15: Motorola Edge 60 Pro, testado até agora no Firefox para Android; o alvo da TechSpec é o Chrome.)
- Quando a validação deixará de ser subjetiva e passará a medir objetivamente as metas percentuais?
- Posição da câmera (a avaliar depois; anotado em 2026-12-13): no início o celular pode ficar bem em cima da mesa, mas no uso real geralmente ficará de lado, ainda enquadrando a mesa inteira. Hoje o ADR-001 e a TechSpec consideram a câmera acima da mesa.
