# Reconhecimento de jogadas de dominó — Especificação Técnica

## Resumo executivo

O MVP será uma PWA instalável em TypeScript para Chrome em celulares Android intermediários. A aplicação capturará uma câmera fixa acima da mesa e processará quadros selecionados no próprio aparelho, sem enviar ou armazenar imagens.

Um detector compacto será treinado em Python com PyTorch e Ultralytics, exportado para ONNX e executado pelo ONNX Runtime Web. O OpenCV.js corrigirá a perspectiva, dividirá a pedra e contará seus pontos. Um rastreador atribuirá cada nova pedra a uma das quatro zonas fixas de jogadores. A principal troca é obter portabilidade, privacidade e funcionamento offline aceitando menor controle de câmera e desempenho que um aplicativo nativo.

## Arquitetura do sistema

### Componentes

#### PWA e interface

- Instalação, funcionamento offline e ciclo da aplicação.
- Permissão da câmera e orientação de montagem.
- Preparação, tela ao vivo, avisos e histórico final.
- Recuperação de partida interrompida.
- Bibliotecas: `typescript`, `react`, `react-dom`, `vite`, `vite-plugin-pwa` e `workbox-window`.

#### Controlador da câmera

- Usar `MediaDevices.getUserMedia` para solicitar a câmera traseira.
- Exibir a prévia e selecionar quadros para processamento.
- Detectar interrupções e mudanças de visibilidade.
- Não usar `MediaRecorder` nem reter o vídeo.

#### Worker de visão

- Executar inferência fora da thread da interface.
- Redimensionar o quadro para o detector e manter a fonte de maior resolução para recortes.
- Executar `onnxruntime-web` e OpenCV.js com arquivos WebAssembly versionados.
- Transferir `ImageBitmap` e liberar tensores e matrizes em cada ciclo.

#### Leitor de pedras

- Corrigir perspectiva e rotação.
- Encontrar a divisória central.
- Separar as metades e contar de zero a seis pontos.
- Retornar valores, posições dos pontos e confiança.
- Rejeitar recortes pequenos, desfocados, obstruídos ou inconsistentes.

#### Rastreador de trajetória

- Associar caixas entre quadros por sobreposição, distância, tempo e zona.
- Identificar a zona de origem do Jogador 1 a 4.
- Esperar a pedra ficar estável na área central.
- Impedir registros duplicados.
- Emitir jogada confirmada ou evento incerto.
- Não adicionar rastreamento de mãos no MVP.

#### Estado e persistência

- Usar reducer do React para o estado ativo.
- Usar `idb` sobre IndexedDB para partidas e eventos.
- Não adicionar outro gerenciador de estado.
- Não armazenar vídeo, quadro, recorte, mão ou rosto.

### Fluxo de dados

```text
Câmera
  → ImageBitmap selecionado
  → worker de visão
  → detecção ONNX
  → leitura dos pontos com OpenCV
  → rastreamento e estabilidade
  → evento de jogada
  → interface React e IndexedDB
```

Somente o quadro mais recente será processado. Se a inferência estiver ocupada, quadros antigos serão descartados para evitar atraso acumulado.

## Projeto da implementação

### Interfaces principais

```typescript
export interface MoveEvent {
  id: string;
  matchId: string;
  player: 1 | 2 | 3 | 4;
  leftPips: PipValue;
  rightPips: PipValue;
  sequence: number;
  confidence: number;
  playedAt: number;
}

export type PipValue = 0 | 1 | 2 | 3 | 4 | 5 | 6;
```

```typescript
export interface VisionPipeline {
  initialize(modelUrl: string): Promise<void>;
  analyze(frame: ImageBitmap, capturedAt: number): Promise<FrameResult>;
  reset(): void;
  dispose(): Promise<void>;
}
```

Contrato equivalente exigido pelo modelo da TechSpec:

```go
type MoveEvent struct {
	ID         string
	MatchID    string
	Player     uint8
	LeftPips   uint8
	RightPips  uint8
	Sequence   uint32
	Confidence float32
	PlayedAt   int64
}
```

A aplicação não conterá nem compilará código Go.

### Modelos de dados

```typescript
interface Match {
  id: string;
  status: "setup" | "running" | "paused" | "finished";
  startedAt?: number;
  finishedAt?: number;
  lastSequence: number;
  schemaVersion: 1;
}
```

```typescript
interface PlayerZone {
  player: 1 | 2 | 3 | 4;
  polygon: Array<{ x: number; y: number }>;
}
```

As coordenadas serão normalizadas entre zero e um para não depender da resolução.

```typescript
interface TileDetection {
  box: [number, number, number, number];
  detectionConfidence: number;
  leftPips?: PipValue;
  rightPips?: PipValue;
  readingConfidence?: number;
}
```

```typescript
interface TileTrack {
  id: string;
  originPlayer?: 1 | 2 | 3 | 4;
  observations: TrackObservation[];
  stableFrames: number;
  status: "tracking" | "confirmed" | "uncertain" | "discarded";
}
```

Um evento incerto armazenará data, motivo, possível jogador, possíveis valores e confiança, mas nenhuma imagem.

### Confirmação de jogada

Uma jogada somente será registrada quando:

1. O novo rastro começar na zona de um jogador.
2. A pedra se mover para a área central.
3. Permanecer estável durante a quantidade configurada de observações.
4. As duas metades produzirem valores entre zero e seis.
5. A leitura permanecer consistente.
6. A pedra não corresponder a um rastro já registrado.
7. A confiança combinada atingir o limite definido.

Se as condições não forem satisfeitas, a aplicação emitirá um evento incerto e não inventará a jogada.

### Comunicação interna

O MVP não terá backend ou API HTTP. A interface e o Worker trocarão mensagens tipadas:

- `INITIALIZE`: carregar modelo e OpenCV.
- `ANALYZE_FRAME`: processar o quadro mais recente.
- `FRAME_RESULT`: devolver detecções e leituras.
- `RESET`: limpar rastros.
- `DISPOSE`: liberar recursos.

### Funcionamento offline

O service worker armazenará HTML, JavaScript, CSS, Worker, arquivos WebAssembly, modelo ONNX, ícones e manifesto. O primeiro acesso exigirá internet; depois disso, uma partida completa deverá funcionar offline.

Modelos usarão nomes versionados e uma atualização somente será ativada entre partidas.

## Desenvolvimento do modelo

### Ferramentas

- Python.
- `torch` e `torchvision`.
- `ultralytics`.
- `opencv-python`.
- `onnx` e `onnxruntime`.
- `numpy`.

### Detector

O detector terá uma única classe, `domino`, e localizará pedras completas. As imagens de treinamento serão obtidas progressivamente em situações práticas e deverão incluir rotações, perspectivas, distâncias, mãos, obstruções, sombras, reflexos, mesas vazias, objetos negativos, pedras conectadas e desfoque de movimento.

### Exportação

- Exportar para ONNX com resolução fixa definida por medição.
- Avaliar quantização de 8 bits se necessário.
- Validar as saídas exportadas em Python.
- Versionar modelo, pré-processamento e pós-processamento juntos.

## Impacto

| Componente | Tipo | Risco | Ação |
|---|---|---|---|
| PWA | Novo | Ciclo offline | Criar projeto TypeScript, React e Vite |
| Câmera | Novo | Variações entre aparelhos | Verificar permissões e capacidades |
| Worker | Novo | CPU e memória | Isolar processamento e liberar recursos |
| Detector ONNX | Novo | Latência | Medir modelo compacto no aparelho de referência |
| Leitor OpenCV | Novo | Sensibilidade à imagem | Criar sobreposição de diagnóstico |
| Rastreador | Novo | Associação incorreta | Usar estados explícitos e incerteza |
| IndexedDB | Novo | Mudanças de esquema | Versionar e migrar |
| Service worker | Novo | Modelo desatualizado | Atualizar somente entre partidas |
| Treinamento Python | Novo | Necessidade de imagens | Manter separado da aplicação |

## Estratégia de testes

### Testes unitários

Usar `vitest`, `@testing-library/react` e `fake-indexeddb` para testar normalização das pedras, zonas, estados de rastreamento, estabilidade, duplicidades, ordem, persistência, eventos incertos e reducer.

### Testes de integração

Usar `playwright` para testar permissão negada, inicialização do Worker, carregamento dos arquivos WebAssembly, uso offline, persistência, recuperação e atualização entre partidas. Câmera e resultados do Worker serão simulados quando necessário.

### Validação prática

A aceitação ocorrerá em partidas reais com quatro jogadores e o Android de referência. Ao final, os jogadores verificarão se o histórico parece correto. Essa inspeção identifica problemas práticos, mas não comprova estatisticamente as metas percentuais do PRD.

## Metas de desempenho

- Exibir uma jogada em até dois segundos depois de ficar visível e estável.
- Manter apenas um quadro em processamento.
- Preservar a fluidez da prévia.
- Evitar crescimento contínuo de memória.
- Completar uma partida sem recarregamento ou colapso térmico.
- Usar WebAssembly como caminho obrigatório.
- Usar WebGPU somente como otimização validada.
- Reduzir primeiro resolução e frequência de análise, sem degradar a prévia.

## Monitoramento e diagnóstico

Um painel local de desenvolvimento mostrará tempo de inferência e OpenCV, quadros analisados, rastros ativos, confiança, quadros descartados, eventos confirmados, incertos e suprimidos, provedor ONNX e memória disponível. Não haverá telemetria remota no MVP.

## Sequência de desenvolvimento

### Ordem de construção

1. Criar a PWA e o funcionamento offline — sem dependências.
2. Implementar câmera — depende da etapa 1.
3. Criar Worker e diagnósticos — depende das etapas 1 e 2.
4. Criar pipeline provisório — depende da etapa 3.
5. Capturar imagens e treinar detector — depende da etapa 4.
6. Exportar ONNX e integrar o runtime — depende das etapas 3 e 5.
7. Implementar leitura dos pontos — depende das etapas 4 e 6.
8. Implementar zonas e rastreamento — depende das etapas 2, 6 e 7.
9. Implementar estado, IndexedDB e recuperação — depende das etapas 1 e 8.
10. Integrar históricos e avisos — depende das etapas 8 e 9.
11. Adicionar testes e verificações — depende das etapas 1 a 10.
12. Realizar partidas completas e ajustar limites — depende da etapa 11.

### Dependências técnicas

Aplicação: `react`, `react-dom`, `onnxruntime-web`, `idb` e OpenCV.js.

Build: `typescript`, `vite`, `@vitejs/plugin-react`, `vite-plugin-pwa` e `workbox-window`.

Testes: `vitest`, `@testing-library/react`, `@testing-library/jest-dom`, `playwright` e `fake-indexeddb`.

Treinamento: Python, PyTorch, Ultralytics, OpenCV Python, ONNX, ONNX Runtime e NumPy.

## Considerações técnicas

### Decisões principais

- TypeScript em toda a aplicação de execução.
- Python somente para treinamento e exportação.
- Reconhecimento local no navegador.
- ONNX Runtime Web com WebAssembly obrigatório.
- Detector aprendido combinado com leitura determinística dos pontos.
- Atribuição por trajetória e zonas fixas.
- Eventos estruturados no IndexedDB.
- Nenhuma retenção de imagens ou vídeo.

### Riscos conhecidos

- Diferenças de câmera entre aparelhos.
- Consumo de bateria, aquecimento e limitação térmica.
- Obstrução completa por mãos.
- Pedra antiga movida parecer uma nova jogada.
- Cores diferentes afetarem a contagem dos pontos.
- Tamanho do OpenCV, ONNX Runtime e modelo.
- Impossibilidade de reconstruir rastros após recarregamento.
- Avaliação subjetiva não comprovar metas numéricas.

Cada risco deverá gerar uma limitação, evento incerto ou tarefa de medição. O sistema nunca ocultará uma incerteza com um resultado inventado.

## Registros de decisões arquiteturais

- [ADR-001: Mesa controlada com registro de jogadas ao vivo](adrs/adr-001.md) — Define câmera superior fixa e quatro posições.
- [ADR-002: PWA TypeScript com inferência local](adrs/adr-002.md) — Define execução local com WebAssembly.
- [ADR-003: Detecção híbrida de pedras e leitura dos pontos](adrs/adr-003.md) — Combina detector ONNX e OpenCV.
- [ADR-004: Estado local e atribuição por trajetória](adrs/adr-004.md) — Define zonas, rastreamento e IndexedDB.
