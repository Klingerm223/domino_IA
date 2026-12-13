---
status: completed
title: "Câmera"
type: frontend
complexity: medium
dependencies:
  - task_01
---

# Task 2: Câmera

## Overview

Solicitar a câmera traseira, exibir a prévia e selecionar quadros para processamento. Trata permissão negada e interrupções sem reter vídeo.

<critical>
- ALWAYS READ the PRD and TechSpec before starting
- REFERENCE TECHSPEC for implementation details — do not duplicate here
- FOCUS ON "WHAT" — describe what needs to be accomplished, not how
- MINIMIZE CODE — show code only to illustrate current structure or problem areas
- TESTS REQUIRED — every task MUST include tests in deliverables
</critical>

<requirements>
1. MUST informar claramente o uso da câmera antes de pedir a permissão.
2. MUST usar `getUserMedia` solicitando a câmera traseira.
3. MUST entregar quadros como `ImageBitmap` com o instante da captura, processando apenas o mais recente e descartando os antigos.
4. MUST detectar interrupção da câmera e mudança de visibilidade, e retomar quando possível.
5. MUST NOT usar `MediaRecorder`, gravar ou enviar imagens.
</requirements>

## Subtasks

- [x] 2.1 Explicar o uso da câmera e tratar a permissão
- [x] 2.2 Exibir a prévia
- [x] 2.3 Selecionar quadros com descarte dos antigos
- [x] 2.4 Tratar interrupções e retorno ao primeiro plano

## Implementation Details

Ver TechSpec, seções "Controlador da câmera" e "Fluxo de dados". O consumidor dos quadros é uma função injetável, para que a tarefa 03 conecte o Worker.

Os caminhos abaixo são propostos: o projeto ainda não tem código.

### Relevant Files

- `src/camera/controller.ts` — ciclo de vida do stream
- `src/camera/frameSampler.ts` — seleção e descarte de quadros
- `src/camera/CameraView.tsx` — prévia e permissão

### Dependent Files

- `src/App.tsx` — passa a exibir o fluxo da câmera

### Related ADRs

- [ADR-002: PWA TypeScript com inferência local](adrs/adr-002.md) — captura pelas APIs do navegador, sem armazenar vídeo

## Deliverables

- Prévia da câmera com seleção de quadros
- Telas de permissão negada e de câmera interrompida
- Unit tests with 80%+ coverage **(REQUIRED)**
- Integration tests **(REQUIRED)**

## Tests

- Unit tests:
  - [x] Com o consumidor ocupado, chegam três quadros e só o mais recente é entregue; os demais são fechados
  - [x] Permissão negada gera mensagem com instrução para liberar a câmera
  - [x] Ficar em segundo plano pausa a seleção de quadros e voltar a retoma
  - [x] Encerrar o controlador para todas as trilhas do stream
- Integration tests:
  - [x] Com câmera falsa do Chromium, conceder permissão exibe a prévia
  - [x] Com permissão negada, a tela de orientação aparece
- Test coverage target: >=80%
- All tests must pass

## Success Criteria

- All tests passing
- Test coverage >=80%
- A prévia permanece fluida no Android de referência
- Nenhum quadro é persistido ou transmitido

## Notas de execução

- Verificado: tipos, testes unitários e testes no Chromium com câmera falsa.
- Pendente: fluidez da prévia em um Android real.
