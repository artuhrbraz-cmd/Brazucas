# Guitar Hero Brazucas Mobile — reconstrução baseada em GH III

## Objetivo
Reconstruir a experiência de jogo de ritmo de cinco pistas inspirada nas mecânicas de Guitar Hero III: Legends of Rock, com identidade visual, arte, interface, músicas e charts originais do Brazucas. Não reutilizar código, logotipos, modelos, texturas, músicas ou outros assets proprietários do jogo de referência.

## Auditoria do protótipo atual (branch dev)
- Renderização atual em Canvas 2D, sem highway 3D.
- Notas geradas com Math.random(), portanto não correspondem à música.
- Relógio de jogo baseado em performance.now() e não no relógio de áudio.
- Acerto considera apenas uma nota de uma pista; não há acordes reais, sustains, HOPO ou estados completos de nota.
- Multiplicador, Star Power e Rock Meter são aproximações simplificadas.
- A seleção de músicas ainda é demonstrativa e não carrega charts reais.
- A interface é um protótipo visual, não uma implementação equivalente ao jogo de referência.

## Mecânicas de referência a implementar
1. Cinco lanes: verde, vermelho, amarelo, azul e laranja.
2. Notas simples e acordes simultâneos.
3. Sustains com acompanhamento de hold até o fim da nota.
4. HOPO com janela de timing e indicação visual própria.
5. Janela de timing configurável e calibração de latência.
6. Sequência de acertos e multiplicador 1x–4x, reiniciado em erro.
7. Rock Meter com estados verde, amarelo, vermelho e falha.
8. Star Power ganho em frases especiais e ativável a partir de 50% de carga; efeito de pontuação x2.
9. Dificuldades Easy, Medium, Hard e Expert com charts distintos.
10. Resultados com pontuação, precisão, streak máximo e estrelas.

## Arquitetura proposta
- Renderização: Three.js/WebGL, com highway em perspectiva, câmera fixa, lanes, gem notes, tails de sustains, hit line e feedback de acerto.
- Áudio: Web Audio API. O tempo musical deve derivar de AudioContext.currentTime / fonte de áudio agendada, nunca de um timer independente como relógio principal.
- Chart: JSON versionado com BPM/tempo map, offset, eventos, duração, lanes simultâneas, HOPO e frases de Star Power.
- Gameplay: máquina de estados independente da renderização; avaliação de input por timestamp, pista e estado de hold.
- Input mobile: Pointer Events com multitouch; cada pista responde a toque simultâneo; controles de pausa e Star Power fora das pistas.
- Dados: catálogo de músicas separado da engine; nenhum chart será inventado aleatoriamente.
- Performance: geometria reutilizada, objetos instanciados quando apropriado, DPR limitado em celulares e pausa do loop quando a tela não está ativa.

## Formato inicial de chart
Cada evento contém time em segundos da linha de áudio, lanes como array de índices 0–4, duration em segundos (0 para nota curta), type (tap ou hopo) e starPower booleano. O formato será expandido para tempo musical e mudanças de BPM quando necessário.

## Critérios de aceitação
- Nenhuma nota aleatória em gameplay normal.
- Notas chegam à linha de acerto no instante calculado pelo relógio de áudio.
- Acordes exigem as pistas correspondentes dentro da janela de simultaneidade.
- Sustains pontuam apenas enquanto o toque permanece pressionado até o término, com tolerância definida.
- HOPO pode ser executado sem novo strum/toque de confirmação quando a regra de sequência permitir.
- Pausar/retomar preserva posição do áudio e do chart.
- Rotação horizontal e multitouch funcionam em Android.
- Testes automatizados para pontuação, combo, timing, sustains, HOPO e falha.

## Limite importante
A referência pública e o manual permitem estudar regras e organização. Para fidelidade visual mais específica, usar capturas ou gravações fornecidas pelo usuário como referência de análise; recriar assets originais próprios, sem copiar materiais protegidos. O protótipo só será considerado pronto após testes reais em celular e validação de sincronização com músicas licenciadas ou arquivos locais do usuário.