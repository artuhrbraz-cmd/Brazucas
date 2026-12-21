# Guitar Hero Brazucas Mobile

Protótipo mobile-first de jogo de ritmo em cinco pistas, inspirado nas mecânicas gerais de Guitar Hero III, com identidade visual e conteúdo original Brazucas.

## Demo beta

- Abra em orientação horizontal.
- A faixa **Noite de Neon** é um instrumental de demonstração gerado pelo próprio jogo.
- Cinco pistas coloridas com julgamento de timing.
- Acordes com multitoque e janela de simultaneidade.
- Sustains com pontuação enquanto a pista permanece pressionada.
- Combo, multiplicador até 4x, Rock Meter, Modo Raiz e resultados.
- Dificuldades Easy/Medium/Hard/Expert derivadas do chart original da demo.
- Pausa e retomada preservam a posição da faixa.

## Usar suas músicas

1. Na seleção de músicas, carregue um arquivo de áudio local.
2. Carregue o chart JSON correspondente à mesma música.
3. Inicie a partida.

O chart de demonstração está em `charts/brazucas-noite-de-neon.medium.json`. Consulte `docs/CHART_FORMAT.md` para o formato.

**Importante:** um MP3 não contém automaticamente faixas separadas de guitarra, bateria, baixo e voz. Para volumes independentes, use stems separados ou processamento especializado. Não distribua músicas comerciais sem licença/autorização.

## Desenvolvimento

- `src/engine/chart.js`: validação e indexação dos charts.
- `src/engine/audio-transport.js`: transporte e relógio de áudio.
- `src/engine/timing.js`: julgamento de timing e acordes.
- `src/engine/pointer-input.js`: entrada multitoque.
- `src/engine/scoring.js`: score, combo, Rock Meter e Star Power.
- `src/render/highway3d.js`: highway 3D em Three.js.
- `docs/GH3_REFERENCE_AUDIT.md`: auditoria de referência e plano de reconstrução.
- `tests/engine.test.js`: testes unitários da engine.

Executar testes: `npm test`.

## Estado honesto

A demo já tem um fluxo jogável integrado e testes unitários do núcleo. Ainda não é uma réplica completa do Guitar Hero III: HOPO não tem todas as regras originais, sustains ainda usam pontuação simplificada, não há ferramenta visual de chart authoring, carreira, multiplayer ou stems separados. O gameplay deve ser validado em dispositivos Android reais antes de considerar a versão estável.

A branch `main`/produção deve permanecer separada; o desenvolvimento e os previews acontecem em `dev`.
