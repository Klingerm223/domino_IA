---
status: pending
title: "Preparação da partida"
type: frontend
complexity: medium
dependencies:
  - task_02
---

# Task 4: Preparação da partida

## Overview

Orientar a montagem do celular, definir as zonas dos quatro jogadores e avisar quando a captura estiver inadequada. O PRD exige essa etapa antes de iniciar a partida.

<critical>
- ALWAYS READ the PRD and TechSpec before starting
- REFERENCE TECHSPEC for implementation details — do not duplicate here
- FOCUS ON "WHAT" — describe what needs to be accomplished, not how
- MINIMIZE CODE — show code only to illustrate current structure or problem areas
- TESTS REQUIRED — every task MUST include tests in deliverables
</critical>

<requirements>
1. MUST orientar a montagem acima da mesa e associar Jogador 1 a 4 a posições fixas.
2. MUST representar as zonas com `PlayerZone`, em coordenadas normalizadas entre zero e um.
3. MUST pedir a confirmação de que toda a área de jogo está visível antes de liberar o início.
4. MUST avisar quando a imagem estiver escura, saturada ou desfocada.
5. MUST usar texto e símbolos além de cores, legíveis de lados diferentes da mesa.
6. SHOULD permitir ajustar as zonas sobre a prévia.
</requirements>

## Subtasks

- [ ] 4.1 Criar as telas de orientação de montagem
- [ ] 4.2 Definir e ajustar as quatro zonas e a área central
- [ ] 4.3 Avaliar a qualidade da captura
- [ ] 4.4 Liberar o início somente com a preparação completa

## Implementation Details

Ver PRD, seções "Preparação da partida" e "Experiência do usuário", e TechSpec, seção "Modelos de dados". A TechSpec não detalha como medir a qualidade da captura: comece com brilho médio e nitidez, com limites configuráveis.

Os caminhos abaixo são propostos: o projeto ainda não tem código.

### Relevant Files

- `src/setup/SetupScreen.tsx` — fluxo de preparação
- `src/setup/ZoneEditor.tsx` — ajuste das zonas
- `src/domain/zones.ts` — geometria das zonas
- `src/setup/captureQuality.ts` — avaliação de brilho e nitidez

### Dependent Files

- `src/App.tsx` — ganha a etapa de preparação
- `src/domain/types.ts` — inclui PlayerZone, se a tarefa 03 já o criou

### Related ADRs

- [ADR-001: Mesa controlada com registro de jogadas ao vivo](adrs/adr-001.md) — quatro posições fixas e verificação antes da partida
- [ADR-004: Estado local e atribuição por trajetória](adrs/adr-004.md) — as zonas definem a atribuição

## Deliverables

- Fluxo de preparação com zonas e verificação de captura
- Unit tests with 80%+ coverage **(REQUIRED)**
- Integration tests **(REQUIRED)**

## Tests

- Unit tests:
  - [ ] Um ponto dentro, fora e na borda de um polígono é classificado corretamente
  - [ ] Zonas sobrepostas são rejeitadas
  - [ ] Imagem quase preta, saturada e desfocada geram avisos distintos
  - [ ] O início fica bloqueado sem a confirmação de visibilidade
- Integration tests:
  - [ ] Preparar as quatro zonas e iniciar a partida com câmera simulada
  - [ ] A preparação funciona offline
- Test coverage target: >=80%
- All tests must pass

## Success Criteria

- All tests passing
- Test coverage >=80%
- Uma pessoa nova consegue preparar a partida sem ajuda
- As zonas continuam corretas em resoluções diferentes
