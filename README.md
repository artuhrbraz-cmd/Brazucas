# Guitar Hero Brazuca Mobile

Protótipo inicial de jogo de ritmo para Android/iOS, executado em navegador mobile.

## Executar
Abra `index.html` em um servidor estático ou publique a branch `dev` no Vercel. Jogue em modo paisagem.

## Controles
- Toque nos cinco botões coloridos para acertar as notas.
- Botão ⚡ para ativação experimental do Modo Raiz.
- Botão Ⅱ para pausar.
- Importar música seleciona um áudio local no navegador.

## Estado desta versão
Este commit é uma prova de conceito visual e de interação, não uma versão completa dos requisitos. A chart ainda é gerada proceduralmente e não é analisada a partir do áudio. O áudio importado toca como faixa única. Ainda não existem stems, HOPO funcional, sustains com detecção contínua de dedo, setlist persistente, calibração real de latência, Rock Meter com UI completa, seletor de dificuldade funcional ou sistema de resultados persistente.

## Próximos módulos
1. Chart JSON/arquivo .chart com eventos absolutos em segundos ou ticks.
2. Audio clock baseado no relógio de reprodução, com offset calibrável.
3. Input multi-touch e sustains/HOPO robustos.
4. Stems opcionais (guitarra, bateria, baixo, voz) com controle de ganho.
5. Persistência de setlist, recordes e configurações.
6. VFX, palco, acessibilidade e otimização mobile.

## Formato inicial de chart JSON
```json
{
  "title": "Nome da música",
  "artist": "Artista",
  "bpm": 120,
  "duration": 180,
  "notes": [
    { "time": 1.25, "lane": 0, "length": 0.5, "hopo": false },
    { "time": 1.75, "lane": 2, "length": 0, "hopo": true }
  ]
}
```

Índices de pista: 0 verde, 1 vermelho, 2 amarelo, 3 azul, 4 laranja.

## Áudio e direitos
Use músicas próprias, licenciadas ou autorizadas para distribuição. A separação de instrumentos requer stems fornecidos separadamente ou processamento especializado; não é obtida automaticamente de um MP3 comum.
