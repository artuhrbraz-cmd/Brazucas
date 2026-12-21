# Auditoria de referência — Guitar Hero III → Brazucas Mobile

**Objetivo:** reconstruir para celular a experiência central de Guitar Hero III: Legends of Rock, usando documentação pública e observação de gameplay como referência funcional. O projeto terá código, identidade visual, interface, áudio e charts próprios. Não copiar código-fonte, músicas, personagens, logos, modelos, texturas, telas ou outros assets protegidos.

## 1. Fontes de referência consultadas

- Manual de instruções de Guitar Hero III (Xbox 360): controles, notas, sustains, acordes, Whammy Bar, Rock Meter, score, Star Power e Battle.
- Manual de instruções de Guitar Hero III (PS2): esquema alternativo de controle.
- Guias públicos de gameplay e descrições de modos para complementar a leitura do manual.

O manual descreve execução com fret + strum; notas repetidas podem manter o fret pressionado; sustains exigem segurar até o fim; acordes são duas ou mais notas simultâneas. Frases com notas especiais alimentam Star Power; a ativação requer pelo menos metade da barra. O Rock Meter reage a acertos/erros e pode levar à falha. O multiplicador sobe com sequências de acertos e é perdido quando o jogador erra.

## 2. DNA de gameplay a preservar

### 2.1 Highway e leitura
- Highway central em perspectiva, com cinco lanes ordenadas: verde, vermelho, amarelo, azul e laranja.
- Notas avançam continuamente em direção a uma linha de acerto fixa.
- O deslocamento visual deve ser função do tempo musical e da velocidade configurada, não de incrementos por frame.
- Cada evento deve ter identidade estável para que renderização, input, score e efeitos se refiram ao mesmo objeto.
- A leitura deve distinguir nota simples, acorde, sustain, HOPO e frase de Star Power sem depender apenas da cor.

### 2.2 Execução
- Nota simples: pista correta dentro da janela de timing e comando de execução válido.
- Acorde: todas as pistas exigidas devem ser pressionadas dentro de uma tolerância pequena de simultaneidade. Não converter acorde em notas independentes que possam ser pontuadas parcialmente.
- Sustains: acerto inicial + hold contínuo até o fim, com tolerância a pequenas interrupções de toque do sistema operacional. O tail deve refletir progresso real.
- HOPO: nota elegível pode ser executada sem novo strum/toque de confirmação quando a cadeia e o estado de frets forem válidos. Não inferir HOPO apenas por proximidade temporal.
- Repetição da mesma pista: permitir manter a pista pressionada conforme regra do chart, sem exigir levantar e tocar de novo em cada repetição.
- Mobile: oferecer dois esquemas configuráveis: (A) toque direto na gema/pista com execução automática; (B) cinco frets + botão Strum, para sensação mais próxima do controle original. A opção padrão deve ser escolhida após teste de usabilidade.

### 2.3 Timing e áudio
- O relógio mestre deve ser o relógio de áudio (AudioContext / fonte agendada), não requestAnimationFrame nem performance.now isoladamente.
- Cada evento do chart possui instante absoluto, duração, lanes, tipo e flags de frases especiais.
- O offset global e a calibração audiovisual do dispositivo devem ser aplicados uma única vez na avaliação de input e no posicionamento.
- Pausa/retomada deve preservar exatamente a posição da música e do chart.
- Latência de áudio, Bluetooth e touchscreen precisa ser calibrável; mostrar calibração em ms.
- Detecção de batidas (onsets) pode auxiliar a criação inicial de chart, mas não é transcrição musical confiável: chart final exige revisão rítmica/manual ou fonte autorizada.

### 2.4 Progressão e feedback
- Combo/streak cresce por eventos completos acertados.
- Multiplicador de score progride até 4x e zera em erro.
- Rock Meter sobe com acertos, desce com erros e possui estados visuais legíveis; zerar encerra a música.
- Star Power é acumulado por frases marcadas e pode ser ativado ao atingir o limiar; durante a ativação modifica pontuação e comportamento do medidor.
- Resultados: score, precisão por gem, maior combo, notas acertadas/perdidas, Star Power, dificuldade e estrelas.
- Feedback de acerto, erro, acorde, sustain, HOPO e Star Power precisa ser audiovisual e não encobrir a leitura da highway.

## 3. Conteúdo e modos a mapear

### Núcleo obrigatório da primeira versão completa
1. Quick Play / seleção de música.
2. Quatro dificuldades: Easy, Medium, Hard, Expert.
3. Gameplay solo completo.
4. Pausa, retomada, falha, conclusão e tela de resultados.
5. Configurações de controles, áudio, velocidade, calibração e lado canhoto.
6. Recordes locais por música e dificuldade.

### Expansões após o núcleo estável
- Carreira/campanha com progressão por conjuntos de músicas e desbloqueios originais.
- Treino/prática por seção e velocidade reduzida.
- Multiplayer Face-Off / Pro Face-Off.
- Battle Mode com poderes e Sudden Death.
- Perfis, placares online e conteúdo sazonal.

Não implementar multiplayer antes de timing, charts, input, pausa e score passarem nos testes do modo solo.

## 4. Dificuldades

- Easy: conjunto reduzido de lanes e densidade baixa.
- Medium: mais lanes e maior densidade.
- Hard: cinco lanes e padrões mais exigentes.
- Expert: cinco lanes, alta densidade e padrões complexos.
- As dificuldades devem ter charts distintos, não apenas velocidade global diferente.
- Velocidade/Hyperspeed é uma configuração de leitura separada da dificuldade musical.

## 5. Tradução mobile

- Landscape como orientação principal; layout deve adaptar-se a diferentes proporções de tela.
- Pointer Events com identificador de ponteiro para multitouch real.
- Não usar um único listener que bloqueie dois dedos no mesmo frame.
- Botões de pausa e Modo Raiz fora das cinco lanes.
- Controles devem respeitar safe areas e não ficar sob barras do sistema.
- DPR limitado e geometria reutilizada para manter FPS em aparelhos intermediários.
- Pausar quando app perde foco e retomar com sincronização correta.
- PWA instalável; cache dos arquivos do jogo e dos charts, respeitando armazenamento do dispositivo.
- Importação de áudio local; biblioteca e charts devem permanecer separados.
- Não prometer separação de instrumentos de um MP3 estéreo comum. Para volumes independentes são necessários stems ou processamento de separação com limitações.

## 6. Auditoria do código atual em dev (commit b4463fbb1e479e2dcbd4bb33210c3ed7c6134ce4)

### Estado observado
- `index.html` já tem menu, seleção ilustrativa, configuração, tela de jogo e resultado.
- `src/render/highway3d.js` usa Three.js via CDN e desenha highway de cinco lanes em WebGL.
- `src/engine/chart.js` valida um formato inicial de chart.
- `src/engine/scoring.js` contém uma primeira aproximação de score.
- A partida atual cria uma sequência fixa de 24 notas; não carrega chart musical real.
- A variável `audio` nunca recebe um arquivo/elemento de áudio; a música não está ligada ao gameplay.
- O seletor de dificuldade altera apenas o rótulo; não muda chart.
- O slider de velocidade atualiza uma variável, mas essa variável não é aplicada ao renderer ou ao relógio.
- O slider de calibração altera o timing de input, mas não é sincronizado com o áudio.
- Os pads atuais tratam um toque individual por vez; não há avaliação de acordes simultâneos.
- Não há hold real de sustains, HOPO ou frases especiais funcionais.
- O estado visual de hit não é comunicado ao renderer: a nota interna no renderer mantém `hit=false`.
- O medidor de Star Power pode ser carregado, mas o botão apenas consome carga; não há duração/estado ativo e efeito completo.
- A tela de resultados mostra estimativa baseada na sequência de teste, não estatística validada.
- O loop termina por tempo fixo, não pela duração real de uma música.

### Defeitos concretos a corrigir
1. **Pausa/retomada:** `elapsed` é tratado em segundos, mas a duração de pausa é somada em milissegundos. Isso desloca o relógio por um fator de 1000.
2. **Relógio:** jogo usa `performance.now()`; migrar para áudio mestre.
3. **Renderer:** o estado de acerto não é refletido nas meshes; criar API de eventos por ID e remover/animar gemas acertadas.
4. **Chart:** a estrutura do index atual não é usada pela partida; integrar validação, índice e estado.
5. **Input:** substituir `onclick` simples por Pointer Events multi-touch e estados de pressionado/solto.
6. **Score:** usar uma única implementação de scoring, evitar duplicação da lógica em `index.html`.
7. **Dificuldade/velocidade:** aplicar escolhas de fato, sem controles cosméticos.
8. **Música:** implementar carregamento de áudio local e sincronização; não declarar música disponível quando não estiver carregada.
9. **Acessibilidade mobile:** revisar rotação, safe areas, bloqueio de seleção/zoom e pausa em visibilitychange.
10. **Fim de música:** finalizar com base na duração do asset e no fim dos eventos, não com timeout fixo.

## 7. Arquitetura alvo

- `AudioTransport`: carregar, iniciar, pausar, retomar, seek e expor songTime com relógio de áudio.
- `ChartLoader`: parse, validação, tempo map, offset, frases e índice por tempo.
- `InputManager`: pointerdown/up/cancel, multitouch, strum mode, lefty mode e timestamps.
- `TimingJudge`: janelas de hit/perfect/good/miss e simultaneidade de acordes.
- `SustainTracker`: holds, tolerância, tick scoring e conclusão.
- `HopoJudge`: elegibilidade e transições entre eventos.
- `ScoreEngine`: score, combo, multiplicador, rock meter, star power, precisão e falha.
- `HighwayRenderer`: Three.js, lanes, gems, tails, efeitos e pooling.
- `GameSession`: máquina de estados (menu, loading, countdown, playing, paused, failed, results).
- `SettingsStore`: volume, calibração, velocidade, controles e canhoto.
- `SongLibrary`: catálogo, arquivos locais, metadados e charts por dificuldade.

## 8. Plano de execução e gates de qualidade

### Fase A — Base jogável correta
- Corrigir falhas atuais de estado, pausa e renderização.
- Chart JSON real e fixture de teste determinística.
- Relógio de áudio sincronizado.
- Notas simples, acordes e input multi-touch.
- Testes automatizados de timing, score e falha.

**Gate:** nenhuma nota aleatória; chart toca do início ao fim com relógio estável; acordes e multitouch passam em testes.

### Fase B — Mecânicas completas
- Sustains, HOPO, frases Star Power, multiplicadores e Rock Meter.
- Dificuldades com charts separados.
- Resultados e recordes.

**Gate:** cada mecânica tem testes automatizados e validação manual no Android.

### Fase C — Experiência e apresentação
- Highway e HUD refinados; efeitos de hit, palco, público, iluminação e transições.
- Menus e seleção de música com conteúdo verdadeiro.
- Ajustes de performance e responsividade.

**Gate:** teste em aparelho Android de entrada/intermediário sem travamentos ou perda de input.

### Fase D — Conteúdo e expansão
- Importação de música e charts.
- Ferramentas de autoria/validação de charts.
- Campanha e modos competitivos.

**Gate:** compatibilidade de conteúdo, estabilidade e política de direitos autorais.

## 9. Critérios de aceitação globais
- O jogo não cria notas aleatórias durante uma música.
- Todas as notas derivam de um chart versionado associado à faixa.
- Diferença entre relógio de áudio e linha de acerto fica dentro da tolerância definida em teste.
- Acordes não pontuam parcialmente.
- Sustains exigem hold até o fim, com tolerância documentada.
- HOPO não é concedido fora das regras do chart.
- Pausa/retomada não altera o ponto musical.
- Multitouch funciona com dois, três, quatro e cinco dedos.
- Dificuldade, velocidade e calibração afetam a execução real.
- A versão beta é testada separadamente; branch main/produção não é modificada até aprovação explícita.

## 10. Limites e direitos
O objetivo é uma adaptação funcional inspirada no gênero e nas regras públicas do jogo de referência, não uma cópia de assets ou código proprietário. Músicas comerciais só podem ser distribuídas com autorização/licença. O usuário pode testar com arquivos locais próprios, mas isso não concede direito de redistribuição.
