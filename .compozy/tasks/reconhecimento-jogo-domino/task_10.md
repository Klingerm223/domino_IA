---
status: completed
title: "Estado e persistência"
type: frontend
complexity: medium
dependencies:
  - task_09
---

# Task 10: Estado e persistência

## Overview

Manter o estado da partida e gravar metadados e eventos ordenados no IndexedDB. Permite recuperar uma partida depois de um recarregamento.

<critical>
- ALWAYS READ the PRD and TechSpec before starting
- REFERENCE TECHSPEC for implementation details — do not duplicate here
- FOCUS ON "WHAT" — describe what needs to be accomplished, not how
- MINIMIZE CODE — show code only to illustrate current structure or problem areas
- TESTS REQUIRED — every task MUST include tests in deliverables
</critical>

<requirements>
1. MUST usar reducer do React e `idb`, sem outro gerenciador de estado.
2. MUST persistir `Match` e eventos ordenados com `schemaVersion` e caminho de migração.
3. MUST preservar a ordem das jogadas de cada jogador.
4. MUST NOT armazenar vídeo, quadro, recorte, mão ou rosto.
5. MUST exigir uma breve ressincronização visual após recarregar, sem registrar de novo as pedras já na mesa.
</requirements>

## Subtasks

- [x] 10.1 Modelar os estados e transições da partida
- [x] 10.2 Persistir partida e eventos
- [x] 10.3 Recuperar partida interrompida
- [x] 10.4 Ressincronizar o rastreador com o histórico
- [x] 10.5 Informar à PWA quando há partida em andamento

## Implementation Details

Ver TechSpec, seções "Estado e persistência" e "Modelos de dados". O PRD deixa em aberto por quanto tempo manter o histórico final: até nova partida ou saída é o mínimo exigido.

Os caminhos abaixo são propostos: o projeto ainda não tem código.

### Relevant Files

- `src/state/matchReducer.ts` — transições
- `src/state/db.ts` — IndexedDB e migrações
- `src/state/recovery.ts` — recuperação

### Dependent Files

- `src/pwa/update.ts` — usa o estado real da partida
- `src/tracking/tracker.ts` — recebe as pedras já registradas

### Related ADRs

- [ADR-004: Estado local e atribuição por trajetória](adrs/adr-004.md) — IndexedDB sem imagens e ressincronização

## Deliverables

- Estado persistido e recuperável
- Unit tests with 80%+ coverage **(REQUIRED)**
- Integration tests **(REQUIRED)**

## Tests

- Unit tests:
  - [x] Duas jogadas do mesmo jogador mantêm a ordem após ler do banco
  - [x] Evento repetido com o mesmo `id` não duplica o histórico
  - [x] Jogada em partida pausada ou encerrada é ignorada
  - [x] Os registros gravados não contêm campos binários
- Integration tests:
  - [x] Recarregar no meio da partida recupera o histórico e não duplica as pedras na mesa
- Test coverage target: >=80%
- All tests must pass

## Success Criteria

- All tests passing
- Test coverage >=80%
- Nenhuma jogada confirmada se perde em um recarregamento

## Notas de execução

- Só a partida atual é guardada; histórico de várias partidas é da Fase 2.
- Depois de recarregar, a partida volta pausada até a câmera ser reativada e a mesa é conferida por alguns quadros.
