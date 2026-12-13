---
status: pending
title: "Integração e partidas reais"
type: chore
complexity: high
dependencies:
  - task_07
  - task_08
  - task_11
---

# Task 12: Integração e partidas reais

## Overview

Ligar detector, leitor, rastreador e interface no celular de referência, jogar partidas reais e ajustar os limites. É a aceitação do MVP.

<critical>
- ALWAYS READ the PRD and TechSpec before starting
- REFERENCE TECHSPEC for implementation details — do not duplicate here
- FOCUS ON "WHAT" — describe what needs to be accomplished, not how
- MINIMIZE CODE — show code only to illustrate current structure or problem areas
- TESTS REQUIRED — every task MUST include tests in deliverables
</critical>

<requirements>
1. MUST executar o fluxo completo offline no Android de referência.
2. MUST realizar partidas reais com quatro jogadores e registrar erros, omissões, duplicatas, avisos e atraso.
3. MUST comparar os resultados com as métricas do PRD, deixando claro que a amostra não as comprova estatisticamente.
4. MUST ajustar os limites com base nas medições.
5. SHOULD documentar superfícies, cores de pedra e iluminação testadas.
</requirements>

## Subtasks

- [ ] 12.1 Ligar os componentes reais e remover o pipeline provisório da produção
- [ ] 12.2 Preparar o protocolo de anotação das partidas
- [ ] 12.3 Jogar as partidas reais (presencial)
- [ ] 12.4 Ajustar os limites e repetir
- [ ] 12.5 Registrar resultados e limitações

## Implementation Details

Ver TechSpec, seções "Validação prática" e "Metas de desempenho".

Os caminhos abaixo são propostos: o projeto ainda não tem código.

### Relevant Files

- `src/vision/worker.ts` — pipeline real
- `src/tracking/config.ts` — limites
- `tests/e2e/match.spec.ts` — fluxo completo
- `docs/validacao.md` — resultados e condições suportadas

### Dependent Files

- `public/models/` — pode exigir novo treino pela tarefa 06

### Related ADRs

- [ADR-001: Mesa controlada com registro de jogadas ao vivo](adrs/adr-001.md) — mesa controlada
- [ADR-004: Estado local e atribuição por trajetória](adrs/adr-004.md) — validação inicial em partidas reais

## Deliverables

- MVP funcionando no celular
- Relatório das partidas reais
- Unit tests with 80%+ coverage **(REQUIRED)**
- Integration tests **(REQUIRED)**

## Tests

- Unit tests:
  - [ ] A build de produção usa o pipeline real
  - [ ] Os limites ajustados mantêm os roteiros ambíguos como incertos
- Integration tests:
  - [ ] Partida completa com quadros gravados de teste, offline, do preparo ao resultado
  - [ ] Atualização disponível durante a partida só é ativada depois do encerramento
- Test coverage target: >=80%
- All tests must pass

## Success Criteria

- All tests passing
- Test coverage >=80%
- Pelo menos 90% das partidas controladas sem jogada incorreta ou ausente
- Pelo menos 95% das jogadas exibidas em até dois segundos
- Menos de 1% de registros duplicados
