---
status: completed
title: "Tela ao vivo e encerramento"
type: frontend
complexity: medium
dependencies:
  - task_10
---

# Task 11: Tela ao vivo e encerramento

## Overview

Mostrar os quatro históricos ao vivo, destacar a última jogada, exibir avisos de incerteza e apresentar o resultado final.

<critical>
- ALWAYS READ the PRD and TechSpec before starting
- REFERENCE TECHSPEC for implementation details — do not duplicate here
- FOCUS ON "WHAT" — describe what needs to be accomplished, not how
- MINIMIZE CODE — show code only to illustrate current structure or problem areas
- TESTS REQUIRED — every task MUST include tests in deliverables
</critical>

<requirements>
1. MUST mostrar os quatro históricos simultaneamente.
2. MUST destacar a jogada mais recente.
3. MUST exibir aviso claro em cada evento incerto, sem interromper a observação.
4. MUST permitir encerrar a partida e manter o resultado até nova partida ou saída.
5. MUST usar texto e símbolos além de cores, legíveis de lados diferentes da mesa.
</requirements>

## Subtasks

- [x] 11.1 Criar a tela ao vivo
- [x] 11.2 Destacar a última jogada
- [x] 11.3 Exibir avisos de incerteza
- [x] 11.4 Encerrar a partida e mostrar o resultado

## Implementation Details

Ver PRD, seções "Exibição ao vivo", "Encerramento" e "Experiência do usuário". A correção de eventos incertos é da Fase 2 e fica fora desta tarefa.

Os caminhos abaixo são propostos: o projeto ainda não tem código.

### Relevant Files

- `src/match/LiveScreen.tsx` — históricos ao vivo
- `src/match/TileView.tsx` — desenho original da pedra
- `src/match/UncertainNotice.tsx` — avisos
- `src/match/SummaryScreen.tsx` — resultado final

### Dependent Files

- `src/App.tsx` — liga preparação, partida e resultado

### Related ADRs

- [ADR-001: Mesa controlada com registro de jogadas ao vivo](adrs/adr-001.md) — registro ao vivo sem confirmação

## Deliverables

- Telas de partida e de resultado
- Unit tests with 80%+ coverage **(REQUIRED)**
- Integration tests **(REQUIRED)**

## Tests

- Unit tests:
  - [x] Uma nova jogada aparece só na lista do jogador correto e fica destacada
  - [x] Um evento incerto mostra aviso e não altera o histórico
  - [x] Encerrar exibe os quatro históricos em ordem
  - [x] Histórico vazio tem indicação textual
- Integration tests:
  - [x] Fluxo com pipeline provisório: preparar, jogar, receber um aviso e encerrar
- Test coverage target: >=80%
- All tests must pass

## Success Criteria

- All tests passing
- Test coverage >=80%
- O histórico é legível a partir de qualquer lado da mesa
- A jogada aparece na tela assim que confirmada

## Notas de execução

- A tela mostra um aviso de modo demonstração enquanto o pipeline for simulado (remover na tarefa 12).
- Pendente: conferir a leitura a partir dos quatro lados de uma mesa real.
