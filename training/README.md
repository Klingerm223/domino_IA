# Imagens de treino

As fotos ficam em `training/data/`, que o git ignora. **O repositório é público: nunca envie as fotos.** Faça uma cópia de segurança fora do computador.

## Preparar o ambiente (PowerShell)

```powershell
cd training
python -m venv .venv
.venv\Scripts\python -m pip install -r requirements.txt
```

## Capturar

Fotografe com o celular acima da mesa, na altura em que ele vai ficar nas partidas. Cada **sessão** é uma montagem: ao mudar de mesa, luz, altura ou conjunto de pedras, comece outra pasta.

```text
data/raw/
  2026-12-14-mesa-madeira-dia/
    IMG_001.jpg
    IMG_001.txt      rótulo da foto
    values.csv       valores das pedras anotadas
```

Quantidade sugerida para o primeiro treino (a TechSpec não define): pelo menos 6 sessões e cerca de 300 fotos. Depois do treino, fotografe mais as situações em que o modelo errar.

Mude a posição das pedras entre uma foto e outra. Cubra em várias sessões:

- [ ] as 28 pedras, incluindo lados vazios
- [ ] pedras giradas em vários ângulos
- [ ] perspectivas e distâncias diferentes
- [ ] mãos sobre a mesa e pedras parcialmente cobertas
- [ ] sombras e reflexos
- [ ] mesa vazia
- [ ] objetos que não são pedras (chaves, moedas, copos)
- [ ] pedras encostadas umas nas outras, como na partida
- [ ] desfoque de movimento

Evite rostos e outros dados pessoais no enquadramento.

## Fotos a partir de vídeo

Uma partida filmada rende muitas imagens realistas (mãos, sombras, pedras encostadas).

1. Fixe o celular onde ele ficará no uso (em cima ou de lado), grave em 1080p a 30 quadros por segundo e, se o aparelho deixar, trave foco e exposição. Evite mostrar rostos.
2. Grave **vários vídeos curtos**, em mesas e luzes diferentes. Cada vídeo é uma sessão, e a divisão entre treino, validação e teste é por sessão: com menos de 3 vídeos, não há como separá-los.
3. Extraia os quadros, um vídeo por pasta:

```powershell
.venv\Scripts\python extract_frames.py C:\caminho\partida1.mp4 data/raw/2026-12-20-partida-1
```

O script guarda um quadro a cada 1,5 s, pula os borrados e os quase idênticos ao anterior, e escreve `frames.csv` com o instante de cada foto. O resumo mostra quantos foram descartados; ajuste `--every`, `--min-diff` e `--min-sharpness` se sobrarem fotos repetidas ou se faltarem muitas.

4. **Anote a ordem das jogadas** de cada partida em `jogadas.csv`, na mesma pasta do vídeo (o script ainda não lê esse arquivo; ele servirá de gabarito para o modo de reprodução na tarefa 12):

```csv
tempo_s,jogador,esquerda,direita
12.4,1,6,6
15.8,2,6,3
```

5. Os vídeos e as fotos ficam só no seu computador. O repositório é público.

## Anotar

1. Use uma ferramenta que exporte no formato YOLO (por exemplo, CVAT ou Label Studio), de preferência instalada no próprio computador.
2. Há uma única classe, `domino` (número 0). Marque a pedra inteira, inclusive a parte visível de uma pedra coberta.
3. Toda foto precisa do seu `.txt`. Sem pedra nenhuma, o arquivo fica vazio.
4. Para um subconjunto que inclua as 28 pedras, preencha `values.csv`. `box` é a linha do rótulo, contando a partir de 0:

```csv
image,box,left,right
IMG_001.jpg,0,6,6
IMG_001.jpg,1,2,4
```

## Dados de terceiros (opcional)

Um dataset público pode reforçar o **treino**, nunca a validação nem o teste. O de Roboflow já usado aqui tem os créditos em [ATTRIBUTION.md](ATTRIBUTION.md): confira a licença de qualquer outro e acrescente o crédito antes de usar.

```powershell
# descompacte o zip YOLOv8 em data/roboflow-v2 e importe:
.venv\Scripts\python import_roboflow.py data/roboflow-v2 data/external/roboflow-domino-v2
.venv\Scripts\python validate_dataset.py data/external/roboflow-domino-v2
```

## Validar e dividir

```powershell
.venv\Scripts\python validate_dataset.py data/raw
.venv\Scripts\python split_dataset.py data/raw data/dataset data/external
```

O terceiro argumento (dados de terceiros) é opcional; essas fotos vão sempre para o treino. A divisão das nossas é por sessão (cerca de 70% treino, 15% validação e 15% teste), para que fotos quase iguais não fiquem em conjuntos diferentes.

## Testes dos scripts

```powershell
.venv\Scripts\python -m pytest --cov=. --cov-report=term
```
