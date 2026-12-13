---
status: pending
title: "Leitor de pontos"
type: frontend
complexity: high
dependencies:
  - task_03
  - task_05
---

# Task 8: Leitor de pontos

## Overview

Ler os dois valores de cada pedra detectada com OpenCV.js. Recortes duvidosos são rejeitados em vez de adivinhados.

<critical>
- ALWAYS READ the PRD and TechSpec before starting
- REFERENCE TECHSPEC for implementation details — do not duplicate here
- FOCUS ON "WHAT" — describe what needs to be accomplished, not how
- MINIMIZE CODE — show code only to illustrate current structure or problem areas
- TESTS REQUIRED — every task MUST include tests in deliverables
</critical>

<requirements>
1. MUST corrigir perspectiva e rotação, achar a divisória e contar de zero a seis pontos em cada metade.
2. MUST retornar valores, posições dos pontos e confiança.
3. MUST rejeitar recortes pequenos, desfocados, obstruídos ou inconsistentes, informando o motivo.
4. MUST tratar `2/4` e `4/2` como a mesma pedra.
5. MUST liberar as matrizes do OpenCV em cada ciclo.
6. SHOULD validar o padrão dos pontos contra as posições possíveis de cada valor.
</requirements>

## Subtasks

- [ ] 8.1 Carregar o OpenCV.js no Worker e no cache offline
- [ ] 8.2 Normalizar o recorte da pedra
- [ ] 8.3 Separar as metades e contar os pontos
- [ ] 8.4 Calcular confiança e motivos de rejeição
- [ ] 8.5 Criar sobreposição de diagnóstico
- [ ] 8.6 Medir o acerto nas fotos anotadas

## Implementation Details

Ver TechSpec, seção "Leitor de pedras". Pode ser desenvolvido com recortes anotados da tarefa 05, sem esperar o detector. Cores de pedra suportadas ainda são uma questão em aberto no PRD: registrar quais foram testadas.

Os caminhos abaixo são propostos: o projeto ainda não tem código.

### Relevant Files

- `src/vision/reader/rectify.ts` — perspectiva e rotação
- `src/vision/reader/pips.ts` — divisória e contagem
- `src/domain/tile.ts` — normalização das pedras
- `src/vision/worker.ts` — integração

### Dependent Files

- `src/diagnostics/Panel.tsx` — sobreposição e tempo do OpenCV

### Related ADRs

- [ADR-003: Detecção híbrida de pedras e leitura dos pontos](adrs/adr-003.md) — leitura determinística com OpenCV.js

## Deliverables

- Leitor integrado ao Worker
- Relatório de acerto por valor nas fotos anotadas
- Unit tests with 80%+ coverage **(REQUIRED)**
- Integration tests **(REQUIRED)**

## Tests

- Unit tests:
  - [ ] Cada valor de 0 a 6 é lido em recortes de exemplo
  - [ ] Uma pedra girada 45, 90 e 180 graus produz o mesmo par
  - [ ] Recorte abaixo do tamanho mínimo é rejeitado com o motivo
  - [ ] Meia pedra coberta não produz valor
  - [ ] `2/4` e `4/2` normalizam para a mesma identidade
- Integration tests:
  - [ ] No navegador, uma imagem fixa passa pelo recorte e pela leitura e devolve o par esperado
  - [ ] O OpenCV.js carrega com a rede desligada
- Test coverage target: >=80%
- All tests must pass

## Success Criteria

- All tests passing
- Test coverage >=80%
- Pelo menos 95% de acerto nas pedras claramente visíveis
- Recortes ilegíveis são rejeitados em vez de lidos errado
