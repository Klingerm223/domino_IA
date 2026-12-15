---
status: pending
title: "Detector no navegador"
type: frontend
complexity: high
dependencies:
  - task_03
  - task_06
---

# Task 7: Detector no navegador

## Overview

Executar o modelo ONNX com ONNX Runtime Web dentro do Worker e medir a latência no celular de referência. Substitui a detecção provisória.

<critical>
- ALWAYS READ the PRD and TechSpec before starting
- REFERENCE TECHSPEC for implementation details — do not duplicate here
- FOCUS ON "WHAT" — describe what needs to be accomplished, not how
- MINIMIZE CODE — show code only to illustrate current structure or problem areas
- TESTS REQUIRED — every task MUST include tests in deliverables
</critical>

<requirements>
1. MUST usar WebAssembly como caminho obrigatório; WebGPU é opcional e só após validação.
2. MUST aplicar o pré e pós-processamento descritos nos metadados do modelo.
3. MUST manter o quadro de maior resolução disponível para os recortes do leitor.
4. MUST liberar os tensores em cada ciclo.
5. MUST armazenar modelo e arquivos WebAssembly no cache offline.
</requirements>

## Subtasks

- [ ] 7.1 Integrar o ONNX Runtime Web ao Worker
- [ ] 7.2 Implementar pré e pós-processamento
- [ ] 7.3 Incluir os arquivos no cache offline
- [ ] 7.4 Medir latência e memória no aparelho de referência

## Implementation Details

Ver TechSpec, seções "Worker de visão", "Exportação" e "Metas de desempenho". Se a latência passar da meta, reduzir primeiro a resolução e a frequência de análise. Android de referência: Motorola Edge 60 Pro (definido em 2026-12-15). Ele é provavelmente mais rápido que o "intermediário" da ADR-002, então as medições tendem a ser otimistas; testar também em um aparelho mais simples, se houver.

Os caminhos abaixo são propostos: o projeto ainda não tem código.

### Relevant Files

- `src/vision/detector.ts` — sessão ONNX
- `src/vision/preprocess.ts` — redimensionamento
- `src/vision/postprocess.ts` — caixas e supressão
- `src/vision/worker.ts` — integração

### Dependent Files

- `vite.config.ts` — cópia e cache dos arquivos WebAssembly
- `src/diagnostics/Panel.tsx` — provedor ONNX e tempo de inferência

### Related ADRs

- [ADR-002: PWA TypeScript com inferência local](adrs/adr-002.md) — WebAssembly obrigatório
- [ADR-003: Detecção híbrida de pedras e leitura dos pontos](adrs/adr-003.md) — detector ONNX

## Deliverables

- Detecção real no Worker
- Registro das medições no aparelho de referência
- Unit tests with 80%+ coverage **(REQUIRED)**
- Integration tests **(REQUIRED)**

## Tests

- Unit tests:
  - [ ] As coordenadas de saída voltam corretamente para o quadro original após o redimensionamento
  - [ ] Detecções abaixo do limite são descartadas
  - [ ] Todos os tensores são liberados mesmo quando a inferência falha
- Integration tests:
  - [ ] Uma imagem fixa com pedras gera as caixas esperadas no Chromium
  - [ ] Modelo e WebAssembly carregam com a rede desligada
- Test coverage target: >=80%
- All tests must pass

## Success Criteria

- All tests passing
- Test coverage >=80%
- Latência compatível com exibir a jogada em até dois segundos
- Memória estável durante 30 minutos de análise
