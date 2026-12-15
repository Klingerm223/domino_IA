---
status: in_progress
title: "Imagens de treino"
type: chore
complexity: high
dependencies: []
---

# Task 5: Imagens de treino

## Overview

Capturar e anotar fotos para treinar o detector de pedras. A captura é presencial e pode começar imediatamente, com a câmera comum do celular.

<critical>
- ALWAYS READ the PRD and TechSpec before starting
- REFERENCE TECHSPEC for implementation details — do not duplicate here
- FOCUS ON "WHAT" — describe what needs to be accomplished, not how
- MINIMIZE CODE — show code only to illustrate current structure or problem areas
- TESTS REQUIRED — every task MUST include tests in deliverables
</critical>

<requirements>
1. MUST usar uma única classe, `domino`, marcando a pedra completa.
2. MUST cobrir as variações da TechSpec, seção "Detector": rotações, perspectivas, distâncias, mãos, obstruções, sombras, reflexos, mesas vazias, objetos negativos, pedras conectadas e desfoque.
3. MUST incluir as 28 pedras e anotar os dois valores de um subconjunto para avaliar o leitor da tarefa 08.
4. MUST separar treino, validação e teste por sessão de captura, sem fotos quase iguais em conjuntos diferentes.
5. MUST NOT enviar as imagens ao repositório, que é público.
6. SHOULD evitar rostos e outros dados pessoais nas fotos.
</requirements>

## Subtasks

- [x] 5.1 Preparar o ambiente virtual Python de `training/`
- [x] 5.2 Escrever o roteiro de captura
- [ ] 5.3 Capturar as fotos (presencial)
- [ ] 5.4 Anotar caixas e valores
- [ ] 5.5 Validar e dividir o conjunto de dados

## Implementation Details

A máquina de desenvolvimento tem o Python 3.12 instalado para o usuário. A quantidade de imagens não está definida na TechSpec: comece com um lote pequeno, treine na tarefa 06 e amplie onde o modelo errar. Guardar as imagens fora do git, com cópia de segurança.

Os caminhos abaixo são propostos: o projeto ainda não tem código.

### Relevant Files

- `training/README.md` — roteiro de captura e anotação
- `training/requirements.txt` — dependências Python
- `training/validate_dataset.py` — verificação das anotações
- `training/split_dataset.py` — divisão por sessão

### Dependent Files

- `.gitignore` — deve excluir `training/data/`

### Related ADRs

- [ADR-003: Detecção híbrida de pedras e leitura dos pontos](adrs/adr-003.md) — o detector tem só a classe `domino`

## Deliverables

- Conjunto de dados anotado e dividido, fora do git
- Scripts de validação e divisão
- Unit tests with 80%+ coverage **(REQUIRED)**
- Integration tests **(REQUIRED)**

## Tests

- Unit tests:
  - [x] Uma caixa fora dos limites da imagem é reportada
  - [x] Uma classe diferente de `domino` é reportada
  - [x] Fotos da mesma sessão ficam no mesmo conjunto
  - [x] Um valor de pedra fora de 0 a 6 é reportado
- Integration tests:
  - [x] Validação e divisão rodam sobre um conjunto de exemplo pequeno e produzem a estrutura que o Ultralytics lê
- Test coverage target: >=80%
- All tests must pass

## Success Criteria

- All tests passing
- Test coverage >=80%
- As 28 pedras e todas as condições listadas estão representadas
- O validador termina sem erros no conjunto completo

## Notas de execução

- Prontos: ambiente em `training/`, roteiro (`training/README.md`) e scripts de validação e divisão, com 12 testes.
- Falta: capturar (5.3), anotar (5.4) e rodar a validação e a divisão no conjunto real (5.5).
- Dataset público `ml-ai5fj/domino-ai6tp` (v2, CC BY 4.0) importado em `training/data/external/`: 516 fotos de pedras de madeira, só treino. Créditos em `training/ATTRIBUTION.md`.
- Ele não substitui as fotos próprias: tem pedras isoladas, sem mãos, sem pedras encostadas e com imagens esticadas para 640×640. Os valores das metades não vêm anotados (só a soma).
