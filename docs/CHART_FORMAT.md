# Formato de chart JSON — Brazucas

Um chart define os eventos musicais que o jogador deve executar. Os eventos são armazenados em segundos relativos ao início do áudio.

## Exemplo

```json
{
  "title": "Nome da música",
  "artist": "Artista",
  "bpm": 120,
  "offset": 0,
  "duration": 180,
  "events": [
    { "time": 1.25, "lanes": [0], "type": "tap" },
    { "time": 1.75, "lanes": [1, 3], "type": "tap" },
    { "time": 2.25, "lanes": [2], "type": "hopo" },
    { "time": 3.0, "lanes": [4], "type": "tap", "duration": 0.75 },
    { "time": 4.0, "lanes": [0, 2], "type": "tap", "starPower": true }
  ]
}
```

## Campos

| Campo | Tipo | Regra |
|---|---|---|
| title | string | Obrigatório |
| artist | string | Opcional |
| bpm | number | Obrigatório, maior que zero |
| offset | number | Opcional, padrão 0; deslocamento global em segundos |
| duration | number | Opcional; duração do áudio/chart |
| events | array | Obrigatório; eventos ordenados por time |
| time | number | Obrigatório; instante em segundos |
| lanes | number[] | Obrigatório; uma ou mais pistas de 0 a 4 |
| duration | number | Duração do sustain em segundos, padrão 0 |
| type | string | `tap` ou `hopo`, padrão `tap` |
| starPower | boolean | Marca nota/frase que alimenta o Modo Raiz |

## Índices das pistas

- 0: verde
- 1: vermelho
- 2: amarelo
- 3: azul
- 4: laranja

## Regras

- Eventos precisam estar ordenados cronologicamente.
- Um acorde é representado por mais de um índice em `lanes`, no mesmo evento.
- Não duplique um índice dentro do mesmo acorde.
- `duration: 0` representa uma nota curta.
- `duration > 0` representa uma nota longa.
- O chart e o áudio precisam ter o mesmo ponto de início. Use `offset` para corrigir uma diferença constante.
- Não gere charts aleatórios para músicas reais. A detecção automática de batidas é apenas um rascunho; revise a transcrição musical.

## Limitações atuais

O parser valida o campo `type: "hopo"`, mas o sistema mobile atual ainda não implementa todas as regras de elegibilidade/encadeamento HOPO do jogo de referência. Sustains usam uma verificação inicial de hold e pontuação periódica simplificada. A estrutura do formato permite evoluir esses sistemas sem quebrar charts já criados.
