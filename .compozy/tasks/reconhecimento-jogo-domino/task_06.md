---
status: pending
title: "Treino e exportação do detector"
type: backend
complexity: high
dependencies:
  - task_05
---

# Task 6: Treino e exportação do detector

## Overview

Treinar um detector compacto com Ultralytics e exportá-lo para ONNX. O resultado é o modelo versionado que o aplicativo distribui.

<critical>
- ALWAYS READ the PRD and TechSpec before starting
- REFERENCE TECHSPEC for implementation details — do not duplicate here
- FOCUS ON "WHAT" — describe what needs to be accomplished, not how
- MINIMIZE CODE — show code only to illustrate current structure or problem areas
- TESTS REQUIRED — every task MUST include tests in deliverables
</critical>

<requirements>
1. MUST treinar um detector compacto de uma classe com PyTorch e Ultralytics.
2. MUST exportar para ONNX com resolução fixa escolhida por medição.
3. MUST validar em Python que as saídas do ONNX concordam com as do modelo original.
4. MUST versionar modelo, pré-processamento e pós-processamento juntos.
5. SHOULD avaliar quantização de 8 bits se o tamanho ou a latência exigirem.
6. SHOULD verificar a licença do Ultralytics (AGPL-3.0 ou comercial) antes de distribuir o modelo.
</requirements>

## Subtasks

- [ ] 6.1 Escrever o treino reprodutível
- [ ] 6.2 Avaliar no conjunto de teste
- [ ] 6.3 Comparar resoluções e exportar para ONNX
- [ ] 6.4 Validar a paridade das saídas
- [ ] 6.5 Publicar modelo e metadados versionados

## Implementation Details

Ver TechSpec, seções "Detector" e "Exportação". Os metadados descrevem resolução, normalização, limites de confiança e supressão de sobreposições, para a tarefa 07 ler em vez de fixar no código.

Os caminhos abaixo são propostos: o projeto ainda não tem código.

### Relevant Files

- `training/train.py` — treino
- `training/export.py` — exportação
- `training/verify_export.py` — paridade
- `public/models/` — modelo ONNX versionado e metadados

### Dependent Files

- `vite.config.ts` — o modelo entra no cache offline

### Related ADRs

- [ADR-003: Detecção híbrida de pedras e leitura dos pontos](adrs/adr-003.md) — detector ONNX treinado em Python

## Deliverables

- Modelo ONNX versionado com metadados
- Relatório de avaliação no conjunto de teste
- Unit tests with 80%+ coverage **(REQUIRED)**
- Integration tests **(REQUIRED)**

## Tests

- Unit tests:
  - [ ] O pré-processamento de uma imagem não quadrada preserva a proporção
  - [ ] O pós-processamento remove duas caixas sobrepostas da mesma pedra
  - [ ] Os metadados contêm versão, resolução e limites
- Integration tests:
  - [ ] Para imagens de teste fixas, ONNX e PyTorch produzem as mesmas caixas dentro da tolerância definida
- Test coverage target: >=80%
- All tests must pass

## Success Criteria

- All tests passing
- Test coverage >=80%
- Recall de pelo menos 95% nas pedras claramente visíveis do conjunto de teste
- Tamanho e resolução registrados para a medição no celular
