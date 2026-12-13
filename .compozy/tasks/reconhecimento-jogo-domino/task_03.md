---
status: completed
title: "Worker de visão e diagnóstico"
type: frontend
complexity: high
dependencies:
  - task_02
---

# Task 3: Worker de visão e diagnóstico

## Overview

Criar o Worker que processa os quadros fora da thread da interface, com mensagens tipadas, um pipeline provisório e um painel local de diagnóstico. Fixa os contratos usados pelo detector, pelo leitor e pelo rastreador.

<critical>
- ALWAYS READ the PRD and TechSpec before starting
- REFERENCE TECHSPEC for implementation details — do not duplicate here
- FOCUS ON "WHAT" — describe what needs to be accomplished, not how
- MINIMIZE CODE — show code only to illustrate current structure or problem areas
- TESTS REQUIRED — every task MUST include tests in deliverables
</critical>

<requirements>
1. MUST implementar o contrato `VisionPipeline` da TechSpec, seção "Interfaces principais".
2. MUST implementar as mensagens `INITIALIZE`, `ANALYZE_FRAME`, `FRAME_RESULT`, `RESET` e `DISPOSE`.
3. MUST manter no máximo um quadro em processamento e fechar cada `ImageBitmap` recebido.
4. MUST fornecer um pipeline provisório com detecções roteirizadas, substituível sem alterar a interface.
5. MUST exibir no painel de desenvolvimento o tempo de processamento, os quadros analisados e descartados e os erros.
6. SHOULD permitir que as próximas tarefas acrescentem métricas ao painel.
</requirements>

## Subtasks

- [x] 3.1 Definir os tipos de domínio e de mensagens
- [x] 3.2 Criar o Worker e seu cliente
- [x] 3.3 Implementar o pipeline provisório
- [x] 3.4 Criar o painel de diagnóstico
- [x] 3.5 Tratar falha de inicialização e queda do Worker

## Implementation Details

Ver TechSpec, seções "Worker de visão", "Modelos de dados", "Comunicação interna" e "Monitoramento e diagnóstico".

Os caminhos abaixo são propostos: o projeto ainda não tem código.

### Relevant Files

- `src/domain/types.ts` — PipValue, MoveEvent, TileDetection e demais tipos
- `src/vision/messages.ts` — protocolo entre interface e Worker
- `src/vision/worker.ts` — execução fora da thread principal
- `src/vision/client.ts` — cliente usado pela interface
- `src/vision/fakePipeline.ts` — detecções roteirizadas
- `src/diagnostics/Panel.tsx` — painel de desenvolvimento

### Dependent Files

- `src/camera/frameSampler.ts` — passa a entregar quadros ao cliente do Worker

### Related ADRs

- [ADR-002: PWA TypeScript com inferência local](adrs/adr-002.md) — inferência local fora da interface
- [ADR-003: Detecção híbrida de pedras e leitura dos pontos](adrs/adr-003.md) — o contrato cobre detecção e leitura

## Deliverables

- Worker com protocolo tipado
- Pipeline provisório e painel de diagnóstico
- Unit tests with 80%+ coverage **(REQUIRED)**
- Integration tests **(REQUIRED)**

## Tests

- Unit tests:
  - [x] `ANALYZE_FRAME` antes de `INITIALIZE` devolve erro tipado
  - [x] Um segundo quadro enviado durante o processamento não é enfileirado
  - [x] `RESET` faz o roteiro provisório recomeçar
  - [x] Exceção no pipeline fecha o `ImageBitmap` e devolve erro
- Integration tests:
  - [x] No navegador, um quadro da câmera falsa gera um `FRAME_RESULT` exibido no painel
  - [x] O Worker carrega com a rede desligada
- Test coverage target: >=80%
- All tests must pass

## Success Criteria

- All tests passing
- Test coverage >=80%
- A interface não trava durante o processamento
- Trocar o pipeline provisório não exige mudança na interface

## Notas de execução

- O pipeline em uso é provisório (roteiro simulado) até a tarefa 07.
- O painel aparece em desenvolvimento ou com `?diag` na URL.
- Pendente: medir a fluidez em um Android real.
