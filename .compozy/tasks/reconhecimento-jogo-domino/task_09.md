---
status: completed
title: "Rastreador e confirmação de jogada"
type: frontend
complexity: high
dependencies:
  - task_03
  - task_04
---

# Task 9: Rastreador e confirmação de jogada

## Overview

Acompanhar as detecções entre quadros, atribuir cada pedra nova à zona de origem e confirmar a jogada. Evita duplicatas e emite evento incerto quando não há segurança.

<critical>
- ALWAYS READ the PRD and TechSpec before starting
- REFERENCE TECHSPEC for implementation details — do not duplicate here
- FOCUS ON "WHAT" — describe what needs to be accomplished, not how
- MINIMIZE CODE — show code only to illustrate current structure or problem areas
- TESTS REQUIRED — every task MUST include tests in deliverables
</critical>

<requirements>
1. MUST implementar os sete critérios da TechSpec, seção "Confirmação de jogada".
2. MUST associar caixas por sobreposição, distância, tempo e zona, usando `TileTrack`.
3. MUST impedir o registro da mesma pedra duas vezes, inclusive quando uma pedra antiga for movida.
4. MUST emitir evento incerto com data, motivo, jogador e valores possíveis, sem imagem.
5. MUST expor o número de observações estáveis e o limite de confiança como configuração.
6. MUST NOT rastrear mãos.
</requirements>

## Subtasks

- [x] 9.1 Associar detecções entre quadros
- [x] 9.2 Determinar a zona de origem
- [x] 9.3 Verificar estabilidade e consistência da leitura
- [x] 9.4 Suprimir duplicatas
- [x] 9.5 Emitir jogadas confirmadas e eventos incertos

## Implementation Details

Lógica pura, testável com detecções sintéticas do pipeline provisório. Ver TechSpec, seções "Rastreador de trajetória" e "Modelos de dados".

Os caminhos abaixo são propostos: o projeto ainda não tem código.

### Relevant Files

- `src/tracking/tracker.ts` — associação e estados
- `src/tracking/confirm.ts` — critérios de confirmação
- `src/tracking/config.ts` — limites ajustáveis

### Dependent Files

- `src/domain/types.ts` — evento incerto e TileTrack
- `src/vision/fakePipeline.ts` — novos roteiros de partida
- `src/diagnostics/Panel.tsx` — rastros e eventos

### Related ADRs

- [ADR-004: Estado local e atribuição por trajetória](adrs/adr-004.md) — atribuição por trajetória
- [ADR-001: Mesa controlada com registro de jogadas ao vivo](adrs/adr-001.md) — zonas fixas sem confirmação por jogada

## Deliverables

- Rastreador com confirmação e eventos incertos
- Unit tests with 80%+ coverage **(REQUIRED)**
- Integration tests **(REQUIRED)**

## Tests

- Unit tests:
  - [x] Pedra que sai da zona 3 e estabiliza no centro é atribuída ao Jogador 3
  - [x] Pedra que aparece direto no centro gera evento incerto
  - [x] Pedra já registrada e movida não gera nova jogada
  - [x] Leitura que alterna entre 5 e 6 não é confirmada
  - [x] Oclusão breve pela mão mantém o mesmo rastro
  - [x] Duas pedras novas simultâneas não trocam de jogador
- Integration tests:
  - [x] Um roteiro de 28 jogadas pelo Worker produz os quatro históricos esperados, sem duplicatas
- Test coverage target: >=80%
- All tests must pass

## Success Criteria

- All tests passing
- Test coverage >=80%
- Nenhuma jogada é inventada nos roteiros ambíguos
- A jogada é confirmada em até dois segundos após a pedra estabilizar

## Notas de execução

- Associação por sobreposição, distância e leitura dos pontos (cada pedra é única no jogo).
- Testado só com detecções sintéticas; os limites de `src/tracking/config.ts` precisam de ajuste em partidas reais (tarefa 12).
- A ligação com a interface é feita na tarefa 10.
