---
status: pending
title: "PWA e funcionamento offline"
type: infra
complexity: medium
dependencies: []
---

# Task 1: PWA e funcionamento offline

## Overview

Criar o projeto TypeScript, React e Vite como PWA instalável que abre sem internet depois do primeiro acesso. É a base de todas as tarefas do aplicativo.

<critical>
- ALWAYS READ the PRD and TechSpec before starting
- REFERENCE TECHSPEC for implementation details — do not duplicate here
- FOCUS ON "WHAT" — describe what needs to be accomplished, not how
- MINIMIZE CODE — show code only to illustrate current structure or problem areas
- TESTS REQUIRED — every task MUST include tests in deliverables
</critical>

<requirements>
1. MUST usar TypeScript em modo estrito, React e Vite, conforme TechSpec, seção "Dependências técnicas".
2. MUST ser instalável no Chrome para Android, com manifesto e ícones originais.
3. MUST armazenar em cache HTML, JavaScript, CSS, ícones e manifesto, deixando o cache preparado para Worker, WebAssembly e modelo ONNX.
4. MUST ativar uma nova versão somente quando não houver partida em andamento.
5. MUST configurar vitest, Testing Library e Playwright com relatório de cobertura.
6. SHOULD incluir um `.gitignore` que exclua dependências, builds, cobertura, imagens de treino e pesos de modelo intermediários.
</requirements>

## Subtasks

- [ ] 1.1 Criar o projeto e os scripts de build, teste e verificação de tipos
- [ ] 1.2 Configurar manifesto, ícones e service worker
- [ ] 1.3 Controlar o momento de ativação de atualizações
- [ ] 1.4 Configurar os testes unitários e de integração

## Implementation Details

Projeto novo na raiz do repositório. Ver TechSpec, seções "PWA e interface" e "Funcionamento offline". O estado "há partida em andamento" é um sinal simples nesta tarefa; a tarefa 10 o conecta ao estado real.

Os caminhos abaixo são propostos: o projeto ainda não tem código.

### Relevant Files

- `package.json` — dependências e scripts
- `vite.config.ts` — build e vite-plugin-pwa
- `src/main.tsx` — entrada da aplicação e registro do service worker
- `src/App.tsx` — casca da interface
- `src/pwa/update.ts` — controle de atualização

### Dependent Files

- `playwright.config.ts` — as tarefas seguintes adicionam cenários de integração

### Related ADRs

- [ADR-002: PWA TypeScript com inferência local](adrs/adr-002.md) — define a PWA instalável e offline

## Deliverables

- PWA instalável que abre offline
- Estrutura de testes com cobertura
- Unit tests with 80%+ coverage **(REQUIRED)**
- Integration tests **(REQUIRED)**

## Tests

- Unit tests:
  - [ ] A casca da aplicação renderiza a tela inicial
  - [ ] Uma atualização disponível durante partida em andamento não é ativada
  - [ ] A mesma atualização é ativada quando a partida termina
- Integration tests:
  - [ ] Depois do primeiro carregamento, recarregar com a rede desligada exibe a tela inicial
  - [ ] O manifesto é servido com nome, ícones de 192 e 512 px e modo standalone
- Test coverage target: >=80%
- All tests must pass

## Success Criteria

- All tests passing
- Test coverage >=80%
- O Chrome no Android oferece a instalação
- A aplicação abre em modo avião após o primeiro acesso
